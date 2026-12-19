import { useEffect, type ReactNode } from 'react';
import { useReducedMotion } from '../../lib/renderMode';
import { scroller } from '../../lib/scroller';
import { loadedScrollTrigger } from '../../motion/loadedScrollTrigger';
import { gsap } from '../../motion/gsap';

/**
 * Smooth wheel scrolling on the GSAP clock. Touch and reduced motion keep the native scroll.
 * Loaded after first paint: until it arrives, the page simply scrolls natively.
 */
export function LenisProvider({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) return;
    let stop: (() => void) | undefined;
    let cancelled = false;
    void import('lenis').then(({ default: Lenis }) => {
      if (cancelled) return;
      const lenis = new Lenis({ lerp: 0.1, smoothWheel: true, syncTouch: false, anchors: true });
      scroller.lenis = lenis;
      const raf = (time: number) => {
        lenis.raf(time * 1000);
      };
      lenis.on('scroll', () => loadedScrollTrigger()?.update());
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
      stop = () => {
        gsap.ticker.remove(raf);
        scroller.lenis = null;
        lenis.destroy();
      };
    });
    return () => {
      cancelled = true;
      stop?.();
    };
  }, [reduced]);
  return children;
}
