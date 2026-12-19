import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { acts, actsLabel } from '../../content/acts';
import { nav as copy } from '../../content/nav';
import { profile } from '../../content/profile';
import { t } from '../../lib/i18n';
import { hasFinePointer, prefersReducedMotion, useReducedMotion } from '../../lib/renderMode';
import { scroller } from '../../lib/scroller';
import { gsap } from '../../motion/gsap';
import { dur, stagger } from '../../motion/tokens';
import { menuOpen } from '../transition/columns';
import { Language } from '../ui/Language';
import { glideTo } from '../ui/glideTo';

const SHUT = 'inset(0% 0% 100% 0%)';
const OPEN = 'inset(0% 0% 0% 0%)';

/**
 * A native modal dialog: the browser keeps the focus inside, closes it on Esc and gives the focus
 * back to the button. A link opens its page underneath, then the panel lifts to show it.
 */
export function Menu() {
  const dialog = useRef<HTMLDialogElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const [over, setOver] = useState<number | null>(null);
  const open = menuOpen.use();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const seen = useRef(pathname);
  /** The preview stays to the right of the words of the link under the pointer. */
  const edge = useRef(0);
  const reduced = useReducedMotion();

  const show = () => {
    const el = dialog.current;
    if (!el || el.open) return;
    el.showModal();
    menuOpen.set(true);
    scroller.lenis?.stop();
    if (prefersReducedMotion()) return;
    gsap.fromTo(el, { clipPath: SHUT }, { clipPath: OPEN, duration: 0.8, ease: 'assemble' });
    gsap.fromTo(
      el.querySelectorAll('.menu__name'),
      { yPercent: 110 },
      { yPercent: 0, duration: dur.lg, delay: 0.3, ease: 'reveal', stagger: stagger.line },
    );
    gsap.fromTo(
      el.querySelectorAll('.menu__note, .menu__acts, .menu__foot'),
      { opacity: 0 },
      { opacity: 1, duration: dur.md, delay: 0.7 },
    );
  };

  const hide = (after?: () => void) => {
    const el = dialog.current;
    if (!el?.open) return;
    const done = () => {
      el.close();
      menuOpen.set(false);
      setOver(null);
      scroller.lenis?.start();
      after?.();
    };
    if (prefersReducedMotion()) {
      done();
      return;
    }
    gsap.to(el, {
      clipPath: SHUT,
      duration: dur.md,
      ease: 'assemble',
      overwrite: true,
      onComplete: done,
    });
  };
  const latest = useRef(hide);
  useEffect(() => {
    latest.current = hide;
  });

  // The new page is ready under the panel: lift it, and let the heading have the focus.
  useLayoutEffect(() => {
    if (seen.current === pathname) return;
    seen.current = pathname;
    latest.current(() => {
      document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true });
    });
  }, [pathname]);

  useEffect(() => {
    const el = dialog.current;
    const onCancel = (e: Event) => {
      e.preventDefault();
      latest.current();
    };
    el?.addEventListener('cancel', onCancel);
    return () => {
      el?.removeEventListener('cancel', onCancel);
      menuOpen.set(false);
    };
  }, []);

  useEffect(() => {
    const el = preview.current;
    const panel = dialog.current;
    if (!el || !panel || !hasFinePointer() || reduced) return;
    const x = gsap.quickTo(el, 'x', { duration: dur.md, ease: 'power3.out' });
    const y = gsap.quickTo(el, 'y', { duration: dur.md, ease: 'power3.out' });
    const follow = (e: PointerEvent) => {
      x(Math.min(Math.max(e.clientX + 48, edge.current), window.innerWidth - 400));
      y(Math.min(Math.max(e.clientY - 120, 80), window.innerHeight - 260));
    };
    panel.addEventListener('pointermove', follow);
    return () => {
      panel.removeEventListener('pointermove', follow);
    };
  }, [reduced]);

  const follow = (to: string) => (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const [path = '/', id] = to.split('#');
    if (path !== pathname) return; // the route change lifts the panel
    e.preventDefault();
    hide(() => {
      if (id) glideTo(id, navigate);
      else if (scroller.lenis) scroller.lenis.scrollTo(0);
      else window.scrollTo(0, 0);
    });
  };

  return (
    <>
      <button
        type="button"
        className="nav__menu"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={show}
      >
        {t(copy.menu)}
        <span aria-hidden="true" />
      </button>
      <dialog ref={dialog} className="menu" aria-label={t(copy.menu)} data-lenis-prevent>
        <div className="menu__top">
          <span className="nav__mark" aria-hidden="true">
            DB
          </span>
          <button
            type="button"
            className="menu__close"
            onClick={() => {
              hide();
            }}
          >
            {t(copy.close)}
            <span aria-hidden="true">✕</span>
          </button>
        </div>
        <nav aria-label={t(copy.label)}>
          <ul
            onPointerLeave={() => {
              setOver(null);
            }}
          >
            {copy.links.map(({ to, name, note }, i) => (
              <li key={to}>
                <Link
                  to={to}
                  aria-current={to === pathname ? 'page' : undefined}
                  onClick={follow(to)}
                  onPointerEnter={(e) => {
                    if (e.pointerType !== 'mouse') return;
                    const note = e.currentTarget.lastElementChild;
                    edge.current = (note?.getBoundingClientRect().right ?? 0) + 40;
                    setOver(i);
                  }}
                >
                  <span className="menu__line">
                    <span className="menu__name">{t(name)}</span>
                  </span>
                  <span className="menu__note">{t(note)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav className="menu__acts" aria-label={t(actsLabel)}>
          {acts
            .filter(({ id }) => id !== 'contact') // it has a line of its own above
            .map(({ id, name }) => (
              <Link key={id} to={`/#${id}`} onClick={follow(`/#${id}`)}>
                {t(name)}
              </Link>
            ))}
        </nav>
        <div className="menu__foot">
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
          <a href={profile.github} target="_blank" rel="noreferrer">
            GitHub ↗
          </a>
          <a href={profile.linkedin} target="_blank" rel="noreferrer">
            LinkedIn ↗
          </a>
          <Language />
        </div>
        <div
          ref={preview}
          className="menu__preview"
          data-on={over === null ? undefined : ''}
          aria-hidden="true"
        >
          {open &&
            copy.links.map(({ to, image }, i) => (
              <img key={to} src={image} alt="" data-on={over === i ? '' : undefined} />
            ))}
        </div>
      </dialog>
    </>
  );
}
