import { useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import { nav as copy } from '../../content/nav';
import { t } from '../../lib/i18n';
import { prefersReducedMotion } from '../../lib/renderMode';
import { scroller } from '../../lib/scroller';

/** Back to the top of this page. Only offered once the top is far away. */
export function Top() {
  const { pathname } = useLocation();
  // At home the first scene stays on screen for a while: the top is not far yet.
  const screens = pathname === '/' ? 3.5 : 1.5;
  const [far, setFar] = useState(false);
  useEffect(() => {
    const look = () => {
      setFar(window.scrollY > window.innerHeight * screens);
    };
    look();
    window.addEventListener('scroll', look, { passive: true });
    return () => {
      window.removeEventListener('scroll', look);
    };
  }, [screens]);

  const rise = () => {
    const { lenis } = scroller;
    if (lenis) lenis.scrollTo(0, { duration: 1.6, force: true });
    else window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    const heading = document.querySelector<HTMLElement>('main h1');
    if (!heading) return;
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  };
  return (
    <button
      type="button"
      className="top"
      data-on={far ? '' : undefined}
      inert={!far}
      aria-label={t(copy.top)}
      title={t(copy.top)}
      onClick={rise}
    >
      <svg viewBox="0 0 14 18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M7 17V2M1 8l6-6 6 6" />
      </svg>
    </button>
  );
}
