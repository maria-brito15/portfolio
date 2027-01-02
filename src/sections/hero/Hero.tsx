import { lazy, Suspense, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router';
import { Accent } from '../../components/ui/Accent';
import { glideTo } from '../../components/ui/glideTo';
import { heroTitle } from '../../canvas/heroState';
import { heroCopy } from '../../content/hero';
import { t } from '../../lib/i18n';
import { renderMode } from '../../lib/renderMode';
import { Drafting } from './Drafting';
import './hero.css';
import { useHeroIntro } from './useHeroIntro';

// Nothing here is needed for the first picture.
const Lens = lazy(async () => ({ default: (await import('./Lens')).Lens }));
const TiltButton = lazy(async () => ({ default: (await import('./TiltButton')).TiltButton }));
const LocalTime = lazy(async () => ({ default: (await import('./LocalTime')).LocalTime }));

const [first, second] = heroCopy.lines;

export function Hero() {
  const mode = renderMode.use();
  const navigate = useNavigate();
  const root = useRef<HTMLElement>(null);
  const title = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    heroTitle.set(title.current);
    return () => {
      heroTitle.set(null);
    };
  }, []);
  useHeroIntro(root, mode);

  return (
    <section ref={root} className="hero" data-mode={mode}>
      <Suspense fallback={null}>
        <Lens title={title} mode={mode} />
      </Suspense>
      <div className="hero__stage">
        {/* Raw state: the name as a wireframe. Painted first, before any script or font swap. */}
        <div className="hero__name hero__outline" aria-hidden="true">
          <span className="hero__line" data-text={first} />
          <span className="hero__line hero__line--end" data-text={second} />
        </div>
        {/* Built state: the real heading. */}
        <h1 ref={title} tabIndex={-1} className="hero__name hero__title">
          <span className="hero__line" id="hero-first">
            {first}
          </span>{' '}
          <span className="hero__line hero__line--end" id="hero-second">
            {second}
          </span>
        </h1>

        <div className="hero__ui">
          <header className="hero__top mono">
            <div data-reveal>
              <span>
                {heroCopy.coordinates} · {heroCopy.place} ·{' '}
                <Suspense fallback={null}>
                  <LocalTime />
                </Suspense>
              </span>
            </div>
          </header>
          <div data-reveal className="hero__tagline">
            <p>
              <Accent>{t(heroCopy.tagline)}</Accent>
            </p>
          </div>
          <Drafting title={title} />
          <footer className="hero__bottom mono">
            <div data-reveal>
              <p className="hero__subtitle">{t(heroCopy.seeking)}</p>
              <p className="hero__actions">
                {heroCopy.actions.map(({ to, name }) => (
                  <a
                    key={to}
                    href={to}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                      if (glideTo(to.slice(1), navigate)) e.preventDefault();
                    }}
                  >
                    {t(name)} <span aria-hidden="true">↓</span>
                  </a>
                ))}
              </p>
            </div>
            <div data-reveal className="hero__scroll shrink-0">
              <span className="flex flex-col items-end gap-1 md:flex-row md:items-center md:gap-4">
                <Suspense fallback={null}>
                  <TiltButton />
                </Suspense>
                <span aria-hidden="true">{t(heroCopy.scroll)} ↓</span>
              </span>
            </div>
          </footer>
        </div>

        {mode !== 'static' && (
          <>
            <div className="hero__greeting" hidden>
              {heroCopy.greeting.map((line) => (
                <p key={line.en}>
                  <Accent>{t(line)}</Accent>
                </p>
              ))}
            </div>
            <p className="hero__billing" aria-hidden="true" />
            {/* Either one ends the opening. The link also goes straight to the case for hiring. */}
            <div className="hero__skip" hidden>
              <button type="button">
                {t(heroCopy.skip)} <span aria-hidden="true">→</span>
              </button>
              <Link to="#hire">
                {t(heroCopy.hiring)} <span aria-hidden="true">↓</span>
              </Link>
            </div>
          </>
        )}
        {mode !== 'static' && (
          <div aria-hidden="true">
            <p data-preloader className="hero__bar">
              <span />
            </p>
            <p data-preloader className="hero__compiling mono">
              {t(heroCopy.compiling)}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
