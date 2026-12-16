import { createStore } from '../lib/store';

/** What the acts below the hero ask of the canvas. Mutable on purpose, like `hero`. */
export const act = {
  /** Light level requested by the act in view, and whether the floorboards show */
  level: 0,
  boards: 0,
  // Plain strings: the page reads this file too, and must not pull in three.js.
  left: '#FF4F9E',
  right: '#1FE08A',
  follow: '#FFC045',
  /** 0 → 1: grid → loose dust → "Let's build" */
  outro: 0,
};

/** Heading the particles spell at the end. `text` changes re-sample it. */
export const outroTitle = createStore<{ el: HTMLElement; text: string } | null>(null);

export interface Plane {
  img: HTMLImageElement;
  blueprint: string;
  hover: number;
  /** Pointer in UV space */
  x: number;
  y: number;
}
/** The cover on its way to a case study. It is a plain box here; WorkPlanes draws it. */
export const flight = {
  img: null as HTMLImageElement | null,
  box: null as { left: number; top: number; width: number; height: number } | null,
  /** 0 → 1: the other covers drop out of sight */
  fall: 0,
  /** 0 → 1: corners straighten as it fills the screen */
  grow: 0,
};

export const planes = createStore<readonly Plane[]>([]);
/** True once the covers are drawn by WebGL, so the DOM images can step aside. */
export const planesReady = createStore(false);
