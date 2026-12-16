import { gsap } from '../../motion/gsap';
import { createStore } from '../../lib/store';

/** Five columns that sweep over the page, hide the change of route, and leave upwards. */
const HALF = 0.36;
const STEP = 0.05;
const bars = () => [...document.querySelectorAll<HTMLElement>('.columns span')];
/** True from the moment they start rising until the new page asks them to leave. */
let covering = false;
export const isCovered = () => covering;
/** The full-screen menu hides the change by itself. */
export const menuOpen = createStore(false);

export async function cover() {
  covering = true;
  await gsap
    .timeline()
    .set(bars(), { transformOrigin: '50% 100%', scaleY: 0, visibility: 'visible' })
    .to(bars(), { scaleY: 1, duration: HALF, ease: 'assemble', stagger: STEP });
}

/** Covers at once: for the browser's own back and forward, where the page is already new. */
export function coverNow() {
  covering = true;
  gsap.killTweensOf(bars());
  gsap.set(bars(), { scaleY: 1, visibility: 'visible' });
}

export function lift() {
  covering = false;
  gsap.killTweensOf(bars());
  gsap.set(bars(), { transformOrigin: '50% 0%' });
  gsap.to(bars(), {
    scaleY: 0,
    duration: HALF,
    ease: 'assemble',
    stagger: STEP,
    delay: 0.06,
    onComplete: () => {
      gsap.set(bars(), { visibility: 'hidden' });
    },
  });
}
