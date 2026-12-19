/** GSAP plugins only the acts below the hero need. Kept out of the first download. */
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import { SplitText } from 'gsap/SplitText';
import { gsap } from './gsap';

gsap.registerPlugin(DrawSVGPlugin, MorphSVGPlugin, ScrambleTextPlugin, SplitText);

/** Must match the media queries in sections/acts/styles (checked by media.test.ts). */
export const media = {
  motion: '(prefers-reduced-motion: no-preference)',
  wide: '(min-width: 1024px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)',
  /** Phones held upright: the pocket edition, laid out for the thumb (see pocket.css). */
  pocket: '(max-width: 699.98px) and (prefers-reduced-motion: no-preference)',
  narrow:
    '(max-width: 1023.98px) and (prefers-reduced-motion: no-preference), (max-height: 619.98px) and (prefers-reduced-motion: no-preference)',
} as const;

export { SplitText };
