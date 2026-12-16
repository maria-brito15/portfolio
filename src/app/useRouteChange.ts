import { toHref } from '../lib/i18n';
import { useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router';
import { scroller } from '../lib/scroller';

/** After a page change: keyboard focus lands on the new page and the smooth scroller catches up. */
export function useRouteChange() {
  const { pathname, key, state } = useLocation();
  const type = useNavigationType();
  const last = useRef(pathname);
  useLayoutEffect(() => {
    const from = last.current;
    last.current = pathname;
    // Links within the page glide by themselves (see `Back`). Coming back from one does not.
    const gliding = type !== 'POP' && (state as { jump?: boolean } | null)?.jump;
    const { lenis } = scroller;
    if (lenis && !gliding) {
      // It still holds the size of the page before this one.
      lenis.resize();
      lenis.scrollTo(window.scrollY, { immediate: true, force: true });
    }
    if (from === pathname) return;
    // Going back returns to the link that was followed, otherwise the new heading is read out.
    // The same project can be linked more than once: take the link that is on screen.
    const link =
      type === 'POP' &&
      [
        ...document.querySelectorAll<HTMLElement>(
          `main a[href="${toHref(from)}"]:not([aria-hidden])`,
        ),
      ].find((el) => {
        const { top, bottom } = el.getBoundingClientRect();
        return bottom > 0 && top < window.innerHeight;
      });
    (link || document.querySelector<HTMLElement>('main h1'))?.focus({ preventScroll: true });
  }, [pathname, key, state, type]);
}
