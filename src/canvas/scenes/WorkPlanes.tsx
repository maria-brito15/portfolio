import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  LinearFilter,
  ShaderMaterial,
  SRGBColorSpace,
  TextureLoader,
  Vector2,
  type Mesh,
  type Texture,
} from 'three';
import { clamp, damp } from '../../lib/math';
import { flight, planes, planesReady, type Plane } from '../acts';
import fragmentShader from '../shaders/plane.frag.glsl';
import vertexShader from '../shaders/plane.vert.glsl';

async function load(url: string): Promise<Texture> {
  const texture = await new TextureLoader().loadAsync(url);
  await (texture.image as HTMLImageElement).decode();
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearFilter;
  texture.generateMipmaps = false;
  return texture;
}

interface CoverProps {
  plane: Plane;
  index: number;
  set: Texture;
  blueprint: Texture;
}

function Cover({ plane, index, set, blueprint }: CoverProps) {
  const size = useThree((s) => s.size);
  const mesh = useRef<Mesh>(null);
  const last = useRef({ x: 0, hover: 0, bend: 0 });
  const uniforms = useMemo(
    () => ({
      tSet: { value: set },
      tBlueprint: { value: blueprint },
      uHover: { value: 0 },
      uBend: { value: 0 },
      uTime: { value: 0 },
      uRadius: { value: 10 },
      uMouse: { value: new Vector2(0.5, 0.5) },
      uSize: { value: new Vector2(1, 1) },
    }),
    [set, blueprint],
  );
  const material = useMemo(
    () =>
      new ShaderMaterial({
        uniforms,
        vertexShader,
        fragmentShader,
        transparent: true,
        depthTest: false,
        depthWrite: false,
      }),
    [uniforms],
  );
  useEffect(
    () => () => {
      material.dispose();
    },
    [material],
  );

  useFrame((_, rawDelta) => {
    const m = mesh.current;
    if (!m) return;
    const dt = Math.min(rawDelta, 1 / 30);
    const flying = flight.img === plane.img ? flight.box : null;
    const { left, top, width, height } = flying ?? plane.img.getBoundingClientRect();
    m.renderOrder = flying ? 2 : 1;
    m.visible =
      width > 0 &&
      top + height > 0 &&
      top < size.height &&
      left + width > -200 &&
      left < size.width + 200;
    const s = last.current;
    const speed = (left - s.x) / Math.max(dt, 1 / 240) / size.width;
    s.x = left;
    if (!m.visible) return;
    m.position.set(left + width / 2 - size.width / 2, size.height / 2 - top - height / 2, 0);
    m.rotation.z = 0;
    if (flight.img && !flying) {
      const drop = clamp(flight.fall * 1.5 - (index % 3) * 0.12, 0, 1) ** 2;
      m.position.y -= size.height * 1.4 * drop;
      m.rotation.z = (index % 2 ? 0.3 : -0.3) * drop;
    }
    uniforms.uRadius.value = flying ? 10 * (1 - flight.grow) : 10;
    m.scale.set(width, height, 1);
    s.bend += ((flying ? 0 : clamp(speed * 0.45, -1, 1)) - s.bend) * damp(0.1, dt);
    s.hover += (plane.hover - s.hover) * damp(0.07, dt);
    uniforms.uBend.value = s.bend;
    uniforms.uHover.value = s.hover < 0.002 ? 0 : s.hover;
    uniforms.uMouse.value.set(plane.x, plane.y);
    uniforms.uSize.value.set(width, height);
    uniforms.uTime.value += dt;
  }, -1);

  return (
    <mesh ref={mesh} material={material} renderOrder={1} frustumCulled={false}>
      <planeGeometry args={[1, 1, 32, 12]} />
    </mesh>
  );
}

/** Project covers: one mesh per DOM <img>, glued to its box every frame. */
export function WorkPlanes() {
  const list = planes.use();
  const gl = useThree((s) => s.gl);
  const [loaded, setLoaded] = useState<{ plane: Plane; set: Texture; blueprint: Texture }[]>([]);

  useEffect(() => {
    if (!list.length) return;
    let cancelled = false;
    let textures: Texture[] = [];
    const run = async () => {
      const covers = await Promise.all(
        list.map(async (plane) => {
          const [set, blueprint] = await Promise.all([load(plane.img.src), load(plane.blueprint)]);
          return { plane, set, blueprint };
        }),
      );
      textures = covers.flatMap(({ set, blueprint }) => [set, blueprint]);
      if (cancelled) {
        textures.forEach((texture) => {
          texture.dispose();
        });
        return;
      }
      // One upload per frame, long before the section is on screen, so none of them is ever felt.
      for (const texture of textures) {
        await new Promise(requestAnimationFrame);
        if (cancelled) return;
        gl.initTexture(texture);
      }
      setLoaded(covers);
      planesReady.set(true);
    };
    // On failure the DOM images simply stay visible.
    run().catch(() => undefined);
    return () => {
      cancelled = true;
      planesReady.set(false);
      setLoaded([]);
      textures.forEach((texture) => {
        texture.dispose();
      });
    };
  }, [list, gl]);

  return loaded.map((cover, i) => <Cover key={cover.plane.img.src} index={i} {...cover} />);
}
