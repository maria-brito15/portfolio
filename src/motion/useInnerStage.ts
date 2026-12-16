import { useLayoutEffect } from 'react';
import { act } from '../canvas/acts';
import { hero } from '../canvas/heroState';
import type { LightCue } from './useLightCue';

/** Lights for the pages without a hero. The canvas stays; only what it is asked to show changes. */
export function useInnerStage({ left, right, follow, level, boards }: LightCue) {
  useLayoutEffect(() => {
    Object.assign(act, { left, right, follow, level, boards, outro: 0 });
    hero.scroll = 1; // past the hero: the acts are in charge of the lights
    return () => {
      hero.scroll = 0;
      act.level = 0;
    };
  }, [left, right, follow, level, boards]);
}
