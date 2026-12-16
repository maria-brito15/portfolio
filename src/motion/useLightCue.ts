import { useEffect, type RefObject } from 'react';
import { act } from '../canvas/acts';

export interface LightCue {
  left: string;
  right: string;
  follow: string;
  /** 0 → 1 brightness. Reading sections stay low. */
  level: number;
  /** 0 → 1 visibility of the floorboards */
  boards: number;
}

/** Changes the stage lighting while the section is the one being looked at. */
export function useLightCue(
  section: RefObject<HTMLElement | null>,
  { left, right, follow, level, boards }: LightCue,
) {
  useEffect(() => {
    if (!section.current) return;
    // A single line across the window, a little below the middle: one section is on it at a time.
    const watch = new IntersectionObserver(
      (entries) => {
        if (entries.at(-1)?.isIntersecting)
          Object.assign(act, { left, right, follow, level, boards });
      },
      { rootMargin: '-55% 0px -45% 0px' },
    );
    watch.observe(section.current);
    return () => {
      watch.disconnect();
    };
  }, [section, left, right, follow, level, boards]);
}
