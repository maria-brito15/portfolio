import { useEffect } from 'react';
import { ScrollTrigger } from './scroll';

/**
 * Section heights feed every trigger below them: measure again when one changes (list view, late
 * fonts), but never in the middle of a resize.
 */
export function useRefreshOnResize() {
  useEffect(() => {
    let last = document.body.offsetHeight;
    let timer = 0;
    const resize = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const height = document.body.offsetHeight;
        if (Math.abs(height - last) < 2) return;
        ScrollTrigger.refresh();
        last = document.body.offsetHeight;
      }, 150);
    });
    resize.observe(document.body);
    return () => {
      window.clearTimeout(timer);
      resize.disconnect();
    };
  }, []);
}
