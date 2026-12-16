import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { loadedScrollTrigger } from '../motion/loadedScrollTrigger';

/** Dev only: after a route change, no ScrollTrigger may point at an element that left the page. */
export function useScrollTriggerLeakCheck() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const id = window.setTimeout(() => {
      const leaked = (loadedScrollTrigger()?.getAll() ?? []).filter(
        (t) => t.trigger && !t.trigger.isConnected,
      );
      if (leaked.length) console.warn(`[motion] ${leaked.length} leaked ScrollTrigger(s)`, leaked);
    }, 500);
    return () => {
      window.clearTimeout(id);
    };
  }, [pathname]);
}
