import { createStore } from '../lib/store';

/**
 * Shared by the DOM timeline (writes) and the particle scene (reads, every frame).
 * Deliberately a plain mutable object: none of this may cause a React render.
 */
export const hero = {
  /** 0 → 1 cloud drifts in */
  intro: 0,
  /** 0 → 1 cloud locks into the name, left to right */
  assemble: 0,
  /** 0 → 1 DOM text takes over, particles become the halo */
  solid: 0,
  /** 0 → 1 scroll progress: name → blueprint grid */
  scroll: 0,
  /** Hole in the solid text that follows the pointer (viewport px) */
  lens: { x: 0, y: 0, r: 0 },
  tilt: { x: 0, y: 0 },
  /** Formation the dancers leave, the one they move to, and how far along they are */
  from: 0,
  to: 0,
  morph: 1,
  /** Beats since the number began; drives the kicks and the pulse */
  beats: 0,
  dancing: 0,
  /** Stage light level, and 0 → 1 as the beams leave their sweep and settle on the name */
  lights: 0,
  settle: 0,
  /** Seconds since the confetti cannons fired; negative = not fired */
  confetti: -1,
  /** Height of the soloist in the ascent */
  rise: 0,
  /** 1 closed, 0 gone; in between, the drapes frame the stage */
  curtain: 0,
};

/** Ids match `formation()` in goal.glsl. */
export const formation = {
  cloud: 0,
  revolve: 1,
  company: 2,
  clockwork: 3,
  ascent: 4,
  // From 5 on, pictures: see gpgpu/tableaux.ts
  heathers: 5,
  epic: 6,
  showman: 7,
  mamma: 8,
  lalaland: 9,
  woods: 10,
  blonde: 11,
} as const;

export function resetHero() {
  Object.assign(hero, { intro: 0, assemble: 0, solid: 0, scroll: 0 });
  Object.assign(hero, { from: 0, to: 0, morph: 1, beats: 0, dancing: 0 });
  Object.assign(hero, { lights: 0, settle: 0, confetti: -1, rise: 0, curtain: 0 });
  hero.lens.r = 0;
}

/** The real <h1>; the particle targets are sampled from its laid-out glyphs. */
export const heroTitle = createStore<HTMLElement | null>(null);

/** Repulsion radius of the pointer, in CSS px. */
export const POINTER_RADIUS = 120;
