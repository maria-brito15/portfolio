import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import { AdditiveBlending, ShaderMaterial, Vector2 } from 'three';
import { damp, smoothstep } from '../../lib/math';
import { act } from '../acts';
import { hero } from '../heroState';
import { cueLights, live } from '../looks';
import fragmentShader from '../shaders/lights.frag.glsl';
import vertexShader from '../shaders/screen.vert.glsl';

/** Three spotlights: they sweep during the number, land on the name, then one follows the pointer. */
export function StageLights() {
  const size = useThree((s) => s.size);
  const material = useMemo(
    () =>
      new ShaderMaterial({
        uniforms: {
          uView: { value: new Vector2(1, 1) },
          uAim: { value: [new Vector2(), new Vector2(), new Vector2()] },
          uLevel: { value: 0 },
          uBoards: { value: 1 },
          uBackLight: { value: 0 },
          uTime: { value: 0 },
          uLeft: { value: live.left },
          uRight: { value: live.right },
          uFollow: { value: live.follow },
          uKey: { value: live.key },
          uRise: { value: 0 },
        },
        vertexShader,
        fragmentShader,
        blending: AdditiveBlending,
        transparent: true,
        depthTest: false,
        depthWrite: false,
      }),
    [],
  );
  useEffect(
    () => () => {
      material.dispose();
    },
    [material],
  );

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 1 / 30);
    const u = material.uniforms as {
      uView: { value: Vector2 };
      uAim: { value: [Vector2, Vector2, Vector2] };
      uLevel: { value: number };
      uBoards: { value: number };
      uBackLight: { value: number };
      uRise: { value: number };
      uTime: { value: number };
    };
    const time = (u.uTime.value += dt);
    const { width: w, height: h } = size;
    u.uView.value.set(w, h);
    const opening = hero.lights * (1 - smoothstep(0.02, 0.45, hero.scroll));
    if (hero.scroll < 0.6) {
      u.uLevel.value = opening;
      u.uBoards.value = 1;
    } else {
      // Between acts the light fades, it never cuts.
      u.uLevel.value += (act.level - u.uLevel.value) * damp(0.05, dt);
      u.uBoards.value += (act.boards - u.uBoards.value) * damp(0.05, dt);
    }
    u.uBackLight.value = hero.dancing;
    u.uRise.value = hero.rise;
    cueLights(dt);

    const { settle, lens } = hero;
    const sweep = 1 - settle;
    const swing = (phase: number) => Math.sin(time * 1.5 + phase) * w * 0.34 * sweep;
    const ease = damp(0.14, dt);
    const [left, right, follow] = u.uAim.value;
    const aim = (v: Vector2, x: number, y: number, k: number) => {
      v.x += (x - v.x) * k;
      v.y += (y - v.y) * k;
    };
    aim(left, -w * 0.2 * settle + swing(0), h * 0.02 - sweep * h * 0.2, ease);
    aim(right, w * 0.2 * settle - swing(0.6), -h * 0.08 - sweep * h * 0.12, ease);
    // Follow-spot: centre stage, or wherever the pointer is.
    const led = settle === 1 && lens.r > 1;
    aim(
      follow,
      led ? lens.x - w / 2 : swing(2.2) * 0.5,
      led ? h / 2 - lens.y : -h * 0.04,
      damp(0.06, dt),
    );
  }, -1);

  return (
    <mesh material={material} frustumCulled={false} renderOrder={-1}>
      <planeGeometry args={[1, 1]} />
    </mesh>
  );
}
