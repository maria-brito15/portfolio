import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { ShaderMaterial, Vector2, type Mesh } from 'three';
import { hero } from '../heroState';
import { palette } from '../looks';
import fragmentShader from '../shaders/curtain.frag.glsl';
import vertexShader from '../shaders/screen.vert.glsl';

/** In front of everything. Closed while loading; its edges frame the stage during the number. */
export function Curtain() {
  const size = useThree((s) => s.size);
  const mesh = useRef<Mesh>(null);
  const uniforms = useMemo(
    () => ({
      uView: { value: new Vector2(1, 1) },
      uClosed: { value: 0 },
      uTime: { value: 0 },
      uAlpha: { value: 0 },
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
    if (mesh.current) mesh.current.visible = hero.curtain > 0.001;
    uniforms.uView.value.set(size.width, size.height);
    uniforms.uClosed.value = hero.curtain;
    uniforms.uAlpha.value = hero.intro;
    uniforms.uTime.value += Math.min(delta, 1 / 30);
  }, -1);
  return (
    <mesh ref={mesh} material={material} frustumCulled={false} renderOrder={2}>
      <planeGeometry args={[1, 1]} />
    </mesh>
  );
}
