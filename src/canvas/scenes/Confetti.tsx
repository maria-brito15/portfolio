import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { BufferAttribute, BufferGeometry, ShaderMaterial, Vector2, type Points } from 'three';
import { smoothstep } from '../../lib/math';
import { act } from '../acts';
import { hero } from '../heroState';
import { palette } from '../looks';
import fragmentShader from '../shaders/confetti.frag.glsl';
import vertexShader from '../shaders/confetti.vert.glsl';

const LIFE = 4.6;

/** Fires when the last letter locks in. `hero.confetti` counts the seconds since. */
export function Confetti({ count }: { count: number }) {
  const size = useThree((s) => s.size);
  const gl = useThree((s) => s.gl);
  const points = useRef<Points>(null);
  const uniforms = useMemo(
    () => ({
      uView: { value: new Vector2(1, 1) },
      uAge: { value: 0 },
      uDpr: { value: 1 },
      uPalette: { value: palette },
    }),
    [],
  );
  const { geometry, material } = useMemo(() => {
    // Golden-ratio sequences: evenly spread, and the same on every render.
    const seeds = new Float32Array(count * 4);
    for (let i = 0; i < count; i++)
      [0.618034, 0.754878, 0.56984, 0.819173].forEach((ratio, c) => {
        seeds[i * 4 + c] = ((i + 1) * ratio) % 1;
      });
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(count * 3), 3));
    geometry.setAttribute('seed', new BufferAttribute(seeds, 4));
    const material = new ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
    return { geometry, material };
  }, [count, uniforms]);
  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );
  useFrame((_, delta) => {
    const flying =
      hero.confetti >= 0 && hero.confetti < LIFE && (hero.scroll < 0.5 || act.outro > 0);
    if (points.current) points.current.visible = flying;
    if (!flying) return;
    // Scrolling away hurries it off the stage.
    hero.confetti +=
      Math.min(delta, 1 / 30) * (act.outro > 0 ? 1 : 1 + 6 * smoothstep(0, 0.2, hero.scroll));
    uniforms.uAge.value = hero.confetti;
    uniforms.uDpr.value = gl.getPixelRatio();
    uniforms.uView.value.set(size.width, size.height);
  }, -1);
  return (
    <points
      ref={points}
      geometry={geometry}
      material={material}
      frustumCulled={false}
      renderOrder={3}
    />
  );
}
