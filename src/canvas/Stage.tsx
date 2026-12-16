import { PerformanceMonitor } from '@react-three/drei/core/PerformanceMonitor';
import { Canvas, useThree } from '@react-three/fiber';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import { useCallback, useEffect, useState } from 'react';
import { setConsoleFunction } from 'three';
import { loadProgress } from '../lib/loadProgress';
import { isHandheld, renderMode, type RenderMode } from '../lib/renderMode';
import { heroReady } from '../sections/hero/heroReady';
import { Confetti } from './scenes/Confetti';
import { Marquee } from './scenes/Marquee';
import { Curtain } from './scenes/Curtain';
import { WorkPlanes } from './scenes/WorkPlanes';
import { StageLights } from './scenes/StageLights';
import { HeroParticles, particleSide } from './scenes/HeroParticles';

// R3F still builds its state on THREE.Clock, which three now flags as deprecated on every load.
// Nothing to fix on our side, so drop that one message and pass everything else through.
setConsoleFunction((type, message, ...params) => {
  if (message.includes('THREE.Clock')) return;
  console[type as 'log' | 'warn' | 'error'](message, ...params);
});

/** Compiles the shaders off the main thread, so the first frame does not stop the page to wait. */
function Warm({ onReady }: { onReady: () => void }) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);
  useEffect(() => {
    let here = true;
    const ready = () => {
      if (here) onReady();
    };
    // Without this extension there is no background to compile in, and three would warn about it.
    const able = gl.getContext().getExtension('KHR_parallel_shader_compile');
    (able ? gl.compileAsync(scene, camera) : Promise.resolve()).then(ready, ready);
    return () => {
      here = false;
    };
  }, [gl, scene, camera, onReady]);
  return null;
}

/** The one persistent canvas. Scenes swap inside it; it is never unmounted by a route change. */
export default function Stage({ mode }: { mode: Exclude<RenderMode, 'static'> }) {
  const lite = mode === 'lite';
  const [side] = useState(() => particleSide(lite));
  const [handheld] = useState(isHandheld);
  // 0 all · 1 half the particles · 2 no bloom · then the static fallback
  const [step, setStep] = useState(0);
  const introDone = heroReady.use();
  const [warm, setWarm] = useState(false);
  const onReady = useCallback(() => {
    setWarm(true);
  }, []);

  useEffect(() => {
    loadProgress.mark('scene');
  }, []);

  const decline = () => {
    if (step < 2) setStep(step + 1);
    else renderMode.set('static');
  };

  return (
    <div className="stage" aria-hidden="true">
      <Canvas
        flat
        frameloop={warm ? 'always' : 'never'}
        dpr={lite ? 1 : [1, handheld ? 1.5 : 2]}
        camera={{ fov: 35, near: 10, far: 6000 }}
        gl={{ antialias: false, powerPreference: 'high-performance', stencil: false, depth: false }}
        style={{ pointerEvents: 'none' }}
      >
        <color attach="background" args={['#0A0A0C']} />
        <StageLights />
        <HeroParticles side={side} thin={step > 0} />
        {!lite && !handheld && <WorkPlanes />}
        <Curtain />
        <Confetti count={lite || handheld ? 220 : 520} />
        <Marquee />
        {!lite && !handheld && step < 2 && (
          <EffectComposer multisampling={0} enableNormalPass={false} depthBuffer={false}>
            <Bloom mipmapBlur intensity={0.32} luminanceThreshold={0.35} radius={0.6} />
          </EffectComposer>
        )}
        <Warm onReady={onReady} />
        {introDone && <PerformanceMonitor onDecline={decline} bounds={() => [45, 58]} />}
      </Canvas>
    </div>
  );
}
