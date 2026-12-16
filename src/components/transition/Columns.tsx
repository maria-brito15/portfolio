import { useEffect, useLayoutEffect, useRef } from 'react';
import { useBlocker, useLocation, useNavigationType } from 'react-router';
import { isHandheld, prefersReducedMotion } from '../../lib/renderMode';
import { cover, coverNow, isCovered, lift, menuOpen } from './columns';
import { isFlying } from './openCase';

/** If a page never arrives, the visitor gets the old one back. */
const PATIENCE = 6000;

/** The default page change. Covers that fly into a case study, and the menu, do their own. */
export function Columns() {
  const { pathname } = useLocation();
  const type = useNavigationType();
  const last = useRef(pathname);
  const blocker = useBlocker(
    ({ currentLocation, nextLocation, historyAction }) =>
      historyAction !== 'POP' &&
      currentLocation.pathname !== nextLocation.pathname &&
      !prefersReducedMotion() &&
      !isFlying() &&
      !isCovered() &&
      !menuOpen.get() &&
      !(nextLocation.state as { seamless?: boolean } | null)?.seamless,
  );

  const busy = useRef(false);
  useEffect(() => {
    if (blocker.state !== 'blocked' || busy.current) return;
    busy.current = true;
    void cover().then(() => {
      busy.current = false;
      blocker.proceed();
      window.setTimeout(() => {
        if (isCovered()) lift();
      }, PATIENCE);
    });
  }, [blocker]);

  useLayoutEffect(() => {
    if (last.current === pathname) return;
    last.current = pathname;
    if (isCovered()) lift();
    else if (type === 'POP' && !prefersReducedMotion() && !isHandheld() && !isFlying()) {
      coverNow();
      lift();
    }
  }, [pathname, type]);

  return (
    <div className="columns" aria-hidden="true">
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} />
      ))}
    </div>
  );
}
