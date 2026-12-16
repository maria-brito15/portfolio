import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { bezier } from './bezier';

gsap.registerPlugin(useGSAP);

gsap.registerEase('assemble', bezier(0.76, 0, 0.24, 1)); // things locking into place
gsap.registerEase('reveal', bezier(0.625, 0.05, 0, 1)); // text / mask reveals
gsap.registerEase('snap', bezier(0.34, 1.56, 0.64, 1)); // micro-interactions, slight overshoot

export { gsap, useGSAP };
