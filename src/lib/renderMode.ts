import { useSyncExternalStore } from 'react';
import { createStore } from './store';

/**
 * full   → 65k particles + bloom (16k on phones)
 * lite   → 16k particles, no bloom, DPR 1
 * static → no canvas and no three.js download: pre-rendered art instead
 */
export type RenderMode = 'full' | 'lite' | 'static';

export interface Signals {
  reducedMotion: boolean;
  webgl: boolean;
  saveData: boolean;
  cores: number;
}

export function pickMode({ reducedMotion, webgl, saveData, cores }: Signals): RenderMode {
  if (reducedMotion || !webgl || saveData) return 'static';
  return cores <= 4 ? 'lite' : 'full';
}

const matches = (query: string) => window.matchMedia(query).matches;
export const REDUCED = '(prefers-reduced-motion: reduce)';
export const prefersReducedMotion = () => matches(REDUCED);
/** Runs `fn` each time the visitor turns the system setting on or off. */
export const onReducedMotion = (fn: () => void) => {
  const list = window.matchMedia(REDUCED);
  list.addEventListener('change', fn);
  return () => {
    list.removeEventListener('change', fn);
  };
};
/** For effects that listen for as long as they are mounted: they end when the setting is on. */
export const useReducedMotion = () =>
  useSyncExternalStore(onReducedMotion, prefersReducedMotion, () => false);
export const hasFinePointer = () => matches('(hover: hover) and (pointer: fine)');
export const isHandheld = () => matches('(pointer: coarse), (max-width: 767px)');

function supportsSimulation() {
  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl) return false;
  // The particle state lives in float textures, so rendering to them is a hard requirement.
  const ok =
    gl.getExtension('EXT_color_buffer_float') ?? gl.getExtension('EXT_color_buffer_half_float');
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return Boolean(ok);
}

export function detectMode(): RenderMode {
  const connection = (navigator as { connection?: { saveData?: boolean } }).connection;
  const reducedMotion = prefersReducedMotion();
  return pickMode({
    reducedMotion,
    webgl: !reducedMotion && supportsSimulation(),
    saveData: connection?.saveData ?? false,
    cores: navigator.hardwareConcurrency || 8,
  });
}

export const renderMode = createStore<RenderMode>('static');
