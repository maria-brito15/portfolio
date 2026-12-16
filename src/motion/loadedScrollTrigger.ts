import type { ScrollTrigger } from 'gsap/ScrollTrigger';
import { gsap } from './gsap';

// GSAP keeps its registered plugins here; its types leave the function out.
const core = gsap.core as unknown as {
  globals: () => { ScrollTrigger?: typeof ScrollTrigger };
};

/** The scroll plugin if some section has brought it in already. Asking does not download it. */
export const loadedScrollTrigger = () => core.globals().ScrollTrigger;
