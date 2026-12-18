import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DataTexture,
  FloatType,
  HalfFloatType,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
  Vector2,
  Vector3,
  type IUniform,
  type Points,
  type WebGLRenderer,
} from 'three';
import { GPUComputationRenderer } from 'three/addons/misc/GPUComputationRenderer.js';
import { clamp, smoothstep } from '../../lib/math';
import { loadProgress } from '../../lib/loadProgress';
import { isHandheld } from '../../lib/renderMode';
import { gridTargets, inkTargets } from '../gpgpu/targets';
import { sampleTitle } from '../gpgpu/sampleTitle';
import { act, outroTitle } from '../acts';
import { formation, hero, heroTitle, POINTER_RADIUS } from '../heroState';
import { heroReady } from '../../sections/hero/heroReady';
import { offstage } from '../warm';
import { pictureTargets, tableaux } from '../gpgpu/tableaux';
import { live, palette } from '../looks';
import offsetShader from '../shaders/offset.frag.glsl';
import fragmentShader from '../shaders/particles.frag.glsl';
import vertexShader from '../shaders/particles.vert.glsl';
import velocityShader from '../shaders/velocity.frag.glsl';

const FOV = 35;

function dataTexture(side: number, data = new Float32Array(side * side * 4)) {
  const texture = new DataTexture(data, side, side, undefined, FloatType);
  texture.needsUpdate = true;
  return texture;
}

function createSystem(gl: WebGLRenderer, side: number) {
  const tName = dataTexture(side);
  const tGrid = dataTexture(side);
  const tOutro = dataTexture(side);
  // One uniform object feeds both the simulation and the render, so they can never disagree.
  const shared = {
    tName: { value: tName },
    tGrid: { value: tGrid },
    uTime: { value: 0 },
    uIntro: { value: 0 },
    uAssemble: { value: 0 },
    uSolid: { value: 0 },
    uScroll: { value: 0 },
    uView: { value: new Vector2(1, 1) },
    uTilt: { value: new Vector2() },
    uFrom: { value: 0 },
    uTo: { value: 0 },
    uMorph: { value: 1 },
    uBeats: { value: 0 },
    uPulse: { value: 0 },
    uRise: { value: 0 },
    tOutro: { value: tOutro },
    uOutro: { value: 0 },
    uLift: { value: 0 },
    tPictureFrom: { value: tOutro },
    tPictureTo: { value: tOutro },
  } satisfies Record<string, IUniform>;
  const sim = {
    uDelta: { value: 0 },
    uPointer: { value: new Vector2() },
    uPointerPrev: { value: new Vector2() },
    uPointerVelocity: { value: new Vector2() },
    uPointerOn: { value: 0 },
    uRadius: { value: POINTER_RADIUS },
  };

  const gpu = new GPUComputationRenderer(side, side, gl);
  gpu.setDataType(HalfFloatType);
  const velocity = gpu.addVariable('tVelocity', velocityShader, gpu.createTexture());
  const offset = gpu.addVariable('tOffset', offsetShader, gpu.createTexture());
  gpu.setVariableDependencies(velocity, [velocity, offset]);
  gpu.setVariableDependencies(offset, [velocity, offset]);
  Object.assign(velocity.material.uniforms, shared, sim);
  Object.assign(offset.material.uniforms, { uDelta: sim.uDelta });
  const error = gpu.init();
  if (error) throw new Error(error);

  const count = side * side;
  const refs = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    refs[i * 2] = ((i % side) + 0.5) / side;
    refs[i * 2 + 1] = (Math.floor(i / side) + 0.5) / side;
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(count * 3), 3));
  geometry.setAttribute('ref', new BufferAttribute(refs, 2));

  const render = {
    ...shared,
    tOffset: { value: gpu.getCurrentRenderTarget(offset).texture },
    tVelocity: { value: gpu.getCurrentRenderTarget(velocity).texture },
    uSize: { value: 2 },
    uGridAlpha: { value: 0.06 },
    uOutroSolid: { value: 0 },
    uDistance: { value: 1 },
    uLens: { value: new Vector3() },
    uBone: { value: new Color('#EDE8DF') },
    uSignal: { value: new Color('#FF4B1F') },
    uKey: { value: live.key },
    uPalette: { value: palette },
  };
  const material = new ShaderMaterial({
    uniforms: render,
    vertexShader,
    fragmentShader,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });

  return {
    count,
    geometry,
    material,
    /** The simulation's two programs, only to have them compiled ahead of time. */
    programs: [velocity, offset].map(
      ({ material: each }) => new Mesh(new PlaneGeometry(2, 2), each),
    ),
    shared,
    sim,
    render,
    tName,
    tGrid,
    tOutro,
    /** Drawn tableaux by formation id. Only alive during the opening. */
    pictures: new Map<number, DataTexture>(),
    gridAlpha: 0.06,
    step() {
      gpu.compute();
      render.tOffset.value = gpu.getCurrentRenderTarget(offset).texture;
      render.tVelocity.value = gpu.getCurrentRenderTarget(velocity).texture;
    },
    dropPictures() {
      shared.tPictureFrom.value = shared.tPictureTo.value = tOutro;
      this.pictures.forEach((texture) => {
        texture.dispose();
      });
      this.pictures.clear();
    },
    dispose() {
      this.dropPictures();
      gpu.dispose();
      geometry.dispose();
      material.dispose();
      tName.dispose();
      tGrid.dispose();
      tOutro.dispose();
    },
  };
}

/** Last known pointer, in centred px. Touch keeps reporting while the page scrolls natively. */
function usePointer() {
  const pointer = useRef({ x: 0, y: 0, on: false, fresh: true });
  useEffect(() => {
    const to = (x: number, y: number) => {
      const p = pointer.current;
      if (!p.on) p.fresh = true;
      p.x = x - window.innerWidth / 2;
      p.y = window.innerHeight / 2 - y;
      p.on = true;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') to(e.clientX, e.clientY);
    };
    const touch = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) to(t.clientX, t.clientY);
    };
    const off = () => {
      pointer.current.on = false;
    };
    const opts = { passive: true };
    window.addEventListener('pointermove', move, opts);
    window.addEventListener('touchstart', touch, opts);
    window.addEventListener('touchmove', touch, opts);
    window.addEventListener('touchend', off, opts);
    document.documentElement.addEventListener('pointerleave', off);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('touchstart', touch);
      window.removeEventListener('touchmove', touch);
      window.removeEventListener('touchend', off);
      document.documentElement.removeEventListener('pointerleave', off);
    };
  }, []);
  return pointer;
}

export function HeroParticles({ side, thin }: { side: number; thin: boolean }) {
  const gl = useThree((s) => s.gl);
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const title = heroTitle.use();
  const finale = outroTitle.use();
  const pointer = usePointer();
  const ready = useRef(false);
  const frames = useRef(0);
  const points = useRef<Points>(null);
  // `?still` (dev only) leaves the empty stage, for rendering the static hero art.
  const still = import.meta.env.DEV && window.location.search.includes('still');

  const system = useMemo(() => createSystem(gl, side), [gl, side]);
  useEffect(() => {
    offstage.add(...system.programs);
    return () => {
      offstage.remove(...system.programs);
      system.dispose();
    };
  }, [system]);

  useEffect(() => {
    system.geometry.setDrawRange(0, thin ? system.count / 2 : system.count);
  }, [system, thin]);

  // 1 world unit = 1 CSS px at z = 0. The canvas can be taller than the viewport (mobile URL bar),
  // so the origin is the centre of the canvas and targets are measured against the same box.
  useEffect(() => {
    const distance = size.height / 2 / Math.tan((FOV * Math.PI) / 360);
    camera.position.set(0, 0, distance);
    camera.updateProjectionMatrix();
    system.render.uDistance.value = distance;
    system.render.uSize.value = (size.width < 768 ? 1.5 : 1.9) * gl.getPixelRatio();
    system.shared.uView.value.set(size.width, size.height);
  }, [camera, gl, size, system]);

  useEffect(() => {
    if (!title) return;
    let cancelled = false;
    const sample = async () => {
      await document.fonts.load('600 100px "Clash Display"');
      await document.fonts.ready;
      if (cancelled) return;
      loadProgress.mark('fonts');
      const frame = title.closest('.hero__stage')?.getBoundingClientRect();
      if (!frame) return;
      const ink = sampleTitle(title, new DOMRect(frame.x, frame.y, size.width, size.height));
      if (!ink) return;
      system.tName.image.data = inkTargets(ink, system.count);
      system.tName.needsUpdate = true;
      const cell = size.width < 768 ? 48 : 72;
      system.tGrid.image.data = gridTargets(size.width, size.height, cell, system.count);
      system.tGrid.needsUpdate = true;
      // Fewer points per px of line need more alpha for the same hairline.
      const lineLength = (2.6 * size.width * size.height) / cell;
      system.gridAlpha = clamp((0.065 * lineLength) / system.count, 0.04, 0.16);
      // The curtain is down only when the number is about to play: draw its pictures behind it.
      if (!ready.current && hero.curtain > 0.5) {
        for (const [name, draw] of Object.entries(tableaux)) {
          await new Promise(requestAnimationFrame);
          if (cancelled) return;
          const texture = dataTexture(side, pictureTargets(draw, system.count));
          gl.initTexture(texture);
          system.pictures.set(formation[name as keyof typeof tableaux], texture);
        }
      }
      ready.current = true;
      loadProgress.mark('targets');
    };
    // First pass right away, later ones once a resize settles.
    const id = window.setTimeout(() => void sample(), ready.current ? 150 : 0);
    return () => {
      cancelled = true;
      window.clearTimeout(id);
    };
  }, [title, size, system, side, gl]);

  useEffect(
    () =>
      heroReady.subscribe(() => {
        if (heroReady.get()) system.dropPictures();
      }),
    [system],
  );

  useEffect(() => {
    if (!finale) return;
    const id = window.setTimeout(() => {
      const frame = finale.el.closest('.finale__stage')?.getBoundingClientRect();
      if (!frame) return;
      const ink = sampleTitle(finale.el, new DOMRect(frame.x, frame.y, size.width, size.height));
      if (!ink) return;
      system.tOutro.image.data = inkTargets(ink, system.count);
      system.tOutro.needsUpdate = true;
    }, 200);
    return () => {
      window.clearTimeout(id);
    };
  }, [finale, size, system]);

  useFrame((_, rawDelta) => {
    // Other pages have no hero: the company waits in the wings.
    if (points.current) points.current.visible = !still && hero.intro > 0;
    if (!ready.current || hero.intro === 0) return;
    const dt = Math.min(rawDelta, 1 / 30);
    const { shared, sim, render } = system;
    shared.uTime.value += dt;
    shared.uIntro.value = hero.intro;
    shared.uAssemble.value = hero.assemble;
    shared.uSolid.value = hero.solid;
    shared.uScroll.value = hero.scroll;
    shared.uTilt.value.set(hero.tilt.x, hero.tilt.y);
    shared.uFrom.value = hero.from;
    shared.uTo.value = hero.to;
    shared.tPictureFrom.value = system.pictures.get(hero.from) ?? system.tOutro;
    shared.tPictureTo.value = system.pictures.get(hero.to) ?? system.tOutro;
    shared.uMorph.value = hero.morph;
    shared.uBeats.value = hero.beats;
    shared.uRise.value = hero.rise;
    shared.uOutro.value = act.outro;
    // A hint of blueprint behind the reading sections, never a strike through the text.
    render.uGridAlpha.value = system.gridAlpha * (1 - 0.75 * smoothstep(0.9, 1, hero.scroll));
    if (act.outro > 0) {
      hero.beats += dt * 2;
      render.uOutroSolid.value = smoothstep(0.93, 1, act.outro);
      const top = finale?.el.closest('.finale__stage')?.getBoundingClientRect().top ?? 0;
      shared.uLift.value = Math.max(0, -top);
    }
    shared.uPulse.value = hero.dancing * Math.exp(-4 * (hero.beats % 1));

    const p = pointer.current;
    // Window → canvas centre (they differ by half the URL bar on phones).
    const y = p.y + (size.height - window.innerHeight) / 2;
    sim.uDelta.value = dt;
    sim.uPointerPrev.value.copy(sim.uPointer.value);
    sim.uPointer.value.set(p.x, y);
    if (p.fresh) {
      sim.uPointerPrev.value.copy(sim.uPointer.value);
      p.fresh = false;
    }
    sim.uPointerVelocity.value
      .copy(sim.uPointer.value)
      .sub(sim.uPointerPrev.value)
      .divideScalar(Math.max(dt, 1 / 120));
    sim.uPointerOn.value = p.on && hero.assemble >= 1 ? 1 : 0;
    render.uLens.value.set(
      hero.lens.x - size.width / 2,
      size.height / 2 - hero.lens.y,
      hero.lens.r,
    );
    system.step();

    // Two rendered frames = shaders compiled and the cloud really is on screen.
    if (++frames.current === 2) loadProgress.mark('frame');
  });

  return (
    <points
      ref={points}
      geometry={system.geometry}
      material={system.material}
      frustumCulled={false}
    />
  );
}

export const particleSide = (lite: boolean) => (lite || isHandheld() ? 128 : 256);
