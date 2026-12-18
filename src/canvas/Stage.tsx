import { PerformanceMonitor } from '@react-three/drei/core/PerformanceMonitor';
import { Canvas, useThree } from '@react-three/fiber';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import { useCallback, useEffect, useState } from 'react';
import { setConsoleFunction } from 'three';
import { compileAhead } from './warm';
import { flight, planes } from './acts';
import { hero } from './heroState';
import { createStore } from '../lib/store';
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
function Warm({ composed, onReady }: { composed: boolean; onReady: () => void }) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);
  useEffect(() => {
    let here = true;
    const ready = () => {
      if (here) onReady();
    };
    void compileAhead(gl, scene, camera, composed).then(ready, ready);
    return () => {
      here = false;
    };
  }, [gl, scene, camera, composed, onReady]);
  return null;
}

/** Pages where only the slow stage lights move: no particles, covers, curtain or confetti. */
const INNER = /^(\/en)?\/(sobre|about|projetos|projects)(\/|$)/;
const CALM_FRAME_MS = 1000 / 30;
const calm = createStore(false);

/**
 * Where only the lights drift, the canvas waits to be asked and gets half the frames: the haze
 * moves too slowly for the difference to show. Everywhere else it runs its own loop, untouched
 * (asking for every frame from here made the speed check read a slow device and drop the stage).
 */
function Pace() {
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    let frame = 0;
    let last = 0;
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const quiet =
        INNER.test(window.location.pathname) &&
        hero.curtain < 0.001 &&
        !flight.img &&
        planes.get().length === 0;
      calm.set(quiet);
      if (quiet && now - last >= CALM_FRAME_MS - 2) {
        last = now;
        invalidate();
      }
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
    };
  }, [invalidate]);
  return null;
}

/** A lost GPU context (a driver reset, a phone reclaiming memory) leaves the still page, not a black one. */
function Guard() {
  const canvas = useThree((state) => state.gl.domElement);
  useEffect(() => {
    const lost = () => {
      renderMode.set('static');
    };
    canvas.addEventListener('webglcontextlost', lost);
    return () => {
      canvas.removeEventListener('webglcontextlost', lost);
    };
  }, [canvas]);
  return null;
}

/** The one persistent canvas. Scenes swap inside it; it is never unmounted by a route change. */
export default function Stage({ mode }: { mode: Exclude<RenderMode, 'static'> }) {
  const lite = mode === 'lite';
  const [side] = useState(() => particleSide(lite));
  const [handheld] = useState(isHandheld);
  // 0 all · 1 half the particles · 2 no bloom · then the static fallback
  const [step, setStep] = useState(0);
  const composed = !lite && !handheld && step < 2;
  const introDone = heroReady.use();
  // Half the frames on purpose is not a slow device: the monitor only judges full-speed pages.
  const quiet = calm.use();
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
        frameloop={!warm ? 'never' : quiet ? 'demand' : 'always'}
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
        {composed && (
          <EffectComposer multisampling={0} enableNormalPass={false} depthBuffer={false}>
            <Bloom mipmapBlur intensity={0.32} luminanceThreshold={0.35} radius={0.6} />
          </EffectComposer>
        )}
        <Warm composed={composed} onReady={onReady} />
        {warm && <Pace />}
        <Guard />
        {introDone && !quiet && <PerformanceMonitor onDecline={decline} bounds={() => [45, 58]} />}
      </Canvas>
    </div>
  );
}
