import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { gsap, useGSAP } from './gsap';

/**
 * For everything below the first screen. Kept apart from `gsap` so the opening does not have to
 * wait for it: anything that uses `scrollTrigger` imports from here.
 */
gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger, useGSAP };
