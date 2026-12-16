import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import { AdditiveBlending, ShaderMaterial, Vector2 } from 'three';
import { smoothstep } from '../../lib/math';
import { hero } from '../heroState';
import { palette } from '../looks';
import fragmentShader from '../shaders/bulbs.frag.glsl';
import vertexShader from '../shaders/screen.vert.glsl';

export function Marquee() {
  const size = useThree((s) => s.size);
  const uniforms = useMemo(
    () => ({
      uView: { value: new Vector2(1, 1) },
      uTime: { value: 0 },
      uLevel: { value: 0 },
      uShow: { value: 0 },
      uGold: { value: palette[0] },
    }),
    [],
  );
  const material = useMemo(
    () =>
      new ShaderMaterial({
        uniforms,
        vertexShader,
        fragmentShader,
        blending: AdditiveBlending,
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
  useFrame((_, delta) => {
    uniforms.uView.value.set(size.width, size.height);
    uniforms.uTime.value += Math.min(delta, 1 / 30);
    uniforms.uLevel.value = hero.intro * (1 - smoothstep(0.02, 0.3, hero.scroll));
    uniforms.uShow.value = Math.max(hero.dancing, hero.curtain > 0.5 ? 1 : 0);
  }, -1);
  return (
    <mesh material={material} frustumCulled={false} renderOrder={4}>
      <planeGeometry args={[1, 1]} />
    </mesh>
  );
}
