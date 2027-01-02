import type { NavigateFunction } from 'react-router';
import { scroller } from '../../lib/scroller';

/** Glides to a part of this page. It becomes a step of the history, so there is a way back. */
export function glideTo(id: string, navigate: NavigateFunction) {
  const target = document.getElementById(id);
  if (!target) return false;
  void navigate({ hash: id }, { state: { jump: true }, preventScrollReset: true });
  target.tabIndex = -1;
  target.focus({ preventScroll: true });
  const { lenis } = scroller;
  if (lenis) {
    // It may still hold the height from before the page finished building, and would stop there.
    lenis.resize();
    lenis.scrollTo(target, {
      force: true,
      // Scenes that woke up on the way may have moved it a little.
      onComplete: () => {
        lenis.scrollTo(target, { immediate: true });
      },
    });
  } else target.scrollIntoView();
  return true;
}
