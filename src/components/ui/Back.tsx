import { useEffect, useLayoutEffect, useRef, type MouseEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { back as copy } from '../../content/back';
import { routes, t } from '../../lib/i18n';
import { prefersReducedMotion } from '../../lib/renderMode';
import { scroller } from '../../lib/scroller';
import { remember, restart, wayBack } from '../../lib/trail';
import { cover } from '../transition/columns';
import { glideTo } from './glideTo';

interface Way {
  to: string;
  steps: number;
  jumped: boolean;
}

/** Where the visitor came from, or null at the start of the show. */
export function useWayBack(): Way | null {
  const { pathname, key, state } = useLocation();
  const navigate = useNavigate();
  const first = useRef(true);
  const jumped = pathname === '/' && (state as { jump?: boolean } | null)?.jump === true;

  useLayoutEffect(() => {
    if (first.current && key === 'default') restart();
    first.current = false;
    remember(pathname);
  }, [pathname, key]);

  // Links within the page glide there and become a step you can come back from.
  useEffect(() => {
    const onClick = (e: globalThis.MouseEvent) => {
      const plain = e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
      const link = (e.target as Element).closest<HTMLAnchorElement>('main a[href^="#"]');
      const id = link?.getAttribute('href')?.slice(1);
      if (!plain || !id || !glideTo(id, navigate)) return;
      e.preventDefault();
      e.stopPropagation();
    };
    document.addEventListener('click', onClick, true);
    return () => {
      document.removeEventListener('click', onClick, true);
    };
  }, [navigate]);

  if (pathname === '/' && !jumped) return null;
  return jumped ? { to: '/', steps: -1, jumped } : { ...wayBack(pathname), jumped };
}

/** One button, one corner: back to the exact place the visitor came from. */
export function Back({ way: { to, steps, jumped } }: { way: Way }) {
  const navigate = useNavigate();
  const onBack = (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const go = () => void (steps ? navigate(steps) : navigate(to));
    scroller.lenis?.scrollTo(window.scrollY, { immediate: true, force: true });
    // Within the page there is nothing to hide; between pages the columns do it.
    if (jumped || prefersReducedMotion()) go();
    else void cover().then(go);
  };
  const label = jumped
    ? copy.place
    : to === '/'
      ? copy.home
      : to === routes.about
        ? copy.about
        : copy.projects;
  const [verb, ...rest] = t(label).split(' ');
  return (
    <nav aria-label={t(copy.label)}>
      <Link to={to} className="back" onClick={onBack}>
        <svg
          viewBox="0 0 18 14"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M17 7H2M8 1L2 7l6 6" />
        </svg>
        <span>
          {verb} <span className={jumped ? 'back__rest' : undefined}>{rest.join(' ')}</span>
        </span>
      </Link>
    </nav>
  );
}
