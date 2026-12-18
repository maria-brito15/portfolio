import { useEffect, useRef } from 'react';
import { Link, Navigate, useLocation } from 'react-router';
import { hero, heroTitle, resetHero } from '../canvas/heroState';
import { lost } from '../content/nav';
import { aliases, routes, t } from '../lib/i18n';
import { renderMode } from '../lib/renderMode';
import { useTitle } from '../lib/title';
import { gsap } from '../motion/gsap';
import { useMagnetic } from '../motion/hooks/useMagnetic';
import { dur } from '../motion/tokens';
import { show } from '../sections/hero/heroReady';
import './notFound.css';

/** An address typed in the other language's words still arrives. */
export function NotFound() {
  const { pathname, search } = useLocation();
  for (const key of ['projects', 'about'] as const)
    if (pathname === aliases[key] || pathname.startsWith(`${aliases[key]}/`))
      return <Navigate to={routes[key] + pathname.slice(aliases[key].length) + search} replace />;
  return <Lost />;
}

/** The number is made of the same particles as the name; the cursor pushes them around. */
function Lost() {
  const title = useRef<HTMLHeadingElement>(null);
  const button = useRef<HTMLAnchorElement>(null);
  const mode = renderMode.use();
  useTitle(t(lost.name), t(lost.body));
  useMagnetic(button);

  useEffect(() => {
    if (mode === 'static') return;
    show.played = true; // the pictures of the opening are drawn on a first visit only
    resetHero();
    heroTitle.set(title.current);
    const tl = gsap
      .timeline()
      .to(hero, { intro: 1, lights: 1, settle: 1, duration: dur.lg })
      .to(hero, { assemble: 1, duration: dur.xl, ease: 'none' }, 0.3);
    return () => {
      tl.kill();
      heroTitle.set(null);
      resetHero();
    };
  }, [mode]);

  return (
    <section className="lost hero__stage" data-mode={mode}>
      <h1 ref={title} tabIndex={-1} className="lost__number">
        404
      </h1>
      <div className="lost__text">
        <p className="lost__title">{t(lost.title)}</p>
        <p>
          {t(lost.body)} {mode !== 'static' && t(lost.play)}
        </p>
        <Link ref={button} to="/" className="lost__back">
          {t(lost.back)}
        </Link>
      </div>
    </section>
  );
}
