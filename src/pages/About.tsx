import { useRef } from 'react';
import { Link } from 'react-router';
import { Accent } from '../components/ui/Accent';
import { Ticket } from '../components/ui/Ticket';
import { about as copy } from '../content/about';
import { profile } from '../content/profile';
import { t } from '../lib/i18n';
import { hasFinePointer } from '../lib/renderMode';
import { alreadyShown } from '../lib/served';
import { useTitle } from '../lib/title';
import { gsap, useGSAP } from '../motion/scroll';
import { media } from '../motion/stagecraft';
import { dur, stagger } from '../motion/tokens';
import { useInnerStage } from '../motion/useInnerStage';
import { useRefreshOnResize } from '../motion/useRefreshOnResize';
import '../styles/shared.css';
import './about.css';

/** Printed in dots, like an old programme. Scrolling or a pointer brings the real photo out. */
function Portrait() {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    (_, contextSafe) => {
      const el = root.current;
      const photo = el?.querySelector<HTMLElement>('.portrait__photo');
      if (!el || !photo || !contextSafe) return;
      const mm = gsap.matchMedia();
      mm.add(media.motion, () => {
        const view = { scroll: 0, lens: 0, x: 50, y: 42 };
        const paint = () => {
          const r = Math.max(view.lens, view.scroll * 110);
          photo.style.clipPath = `circle(${r}% at ${view.x}% ${view.y}%)`;
        };
        paint();
        gsap.to(view, {
          scroll: 1,
          ease: 'none',
          onUpdate: paint,
          scrollTrigger: { start: 0, end: () => window.innerHeight * 0.55, scrub: 0.3 },
        });
        if (!hasFinePointer()) return;
        const move = contextSafe((e: PointerEvent) => {
          const box = el.getBoundingClientRect();
          gsap.to(view, {
            x: ((e.clientX - box.left) / box.width) * 100,
            y: ((e.clientY - box.top) / box.height) * 100,
            lens: 30,
            duration: dur.sm,
            onUpdate: paint,
            overwrite: 'auto',
          });
        }) as (e: PointerEvent) => void;
        const leave = contextSafe(() => {
          gsap.to(view, {
            lens: 0,
            x: 50,
            y: 42,
            duration: dur.md,
            onUpdate: paint,
            overwrite: 'auto',
          });
        }) as () => void;
        el.addEventListener('pointermove', move);
        el.addEventListener('pointerleave', leave);
        return () => {
          el.removeEventListener('pointermove', move);
          el.removeEventListener('pointerleave', leave);
          photo.style.clipPath = '';
        };
      });
    },
    { scope: root },
  );
  return (
    <div ref={root} className="portrait">
      <img
        src="/images/duda-dots.webp"
        srcSet="/images/duda-dots-560.webp 560w, /images/duda-dots.webp 800w"
        // Phones get the small one on purpose: dots this size look the same, at half the weight.
        sizes="(min-width: 900px) 40vw, 50vw"
        alt=""
        width={800}
        height={800}
        fetchPriority="high"
      />
      <img
        className="portrait__photo"
        fetchPriority="low"
        src="/images/duda.webp"
        alt={t(copy.photo)}
        width={768}
        height={768}
      />
    </div>
  );
}

export function About() {
  const root = useRef<HTMLDivElement>(null);
  useTitle(t({ pt: 'Sobre', en: 'About' }), t(copy.lead));
  useRefreshOnResize();
  useInnerStage({ left: '#FF4F9E', right: '#FFC045', follow: '#8A5CFF', level: 0.5, boards: 0 });
  useGSAP(
    () => {
      gsap.matchMedia().add(media.motion, () => {
        gsap.utils.toArray<HTMLElement>('.about__part').forEach((part) => {
          if (alreadyShown(part)) return;
          gsap.from(part.children, {
            opacity: 0,
            y: 32,
            duration: dur.lg,
            ease: 'reveal',
            stagger: stagger.line,
            clearProps: 'opacity,transform',
            scrollTrigger: { trigger: part, start: 'top 85%', once: true },
          });
        });
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className="about">
      <section className="playbill about__who" aria-labelledby="about-title">
        <Portrait />
        <div className="about__bio">
          <p className="mono" data-where={t(copy.label)}>
            {t(copy.label)}
          </p>
          <h1 id="about-title" tabIndex={-1} className="about__title">
            <Accent>{t(copy.title)}</Accent>
          </h1>
          <p className="about__lead">{t(copy.lead)}</p>
          {copy.bio.map((text) => (
            <p key={text.en}>{t(text)}</p>
          ))}
          <div className="about__links">
            <Link to="/#contact" className="about__cta">
              {t(copy.contact)}
            </Link>
            {profile.resume && (
              <a href={profile.resume} download className="about__link">
                {t(copy.resume)} ↓
              </a>
            )}
            <a href={profile.linkedin} target="_blank" rel="noreferrer" className="about__link">
              LinkedIn ↗
            </a>
          </div>
        </div>
      </section>

      <section className="about__part" aria-labelledby="about-pulls">
        <h2 id="about-pulls" className="act__title">
          <Accent>{t(copy.pulls.title)}</Accent>
        </h2>
        <dl className="about__pulls">
          {copy.pulls.items.map(({ name, text }) => (
            <div key={name.en}>
              <dt>{t(name)}</dt>
              <dd>{t(text)}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="about__part" aria-labelledby="about-work">
        <h2 id="about-work" className="act__title">
          <Accent>{t(copy.work.title)}</Accent>
        </h2>
        <ol className="about__steps">
          {copy.work.steps.map(({ name, text }) => (
            <li key={name.en}>
              <h3>{t(name)}</h3>
              <p>{t(text)}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="about__part" aria-labelledby="about-study">
        <h2 id="about-study" className="act__title">
          <Accent>{t(copy.study.title)}</Accent>
        </h2>
        <ul className="about__tickets">
          {copy.study.degrees.map(({ name, period, stub, stubNote, color }) => (
            <li key={name.en} style={{ '--scene': color }}>
              <Ticket
                top={`${copy.study.place}, ${t(period)}`}
                stub={
                  <>
                    <strong data-year={stub.length > 2 ? '' : undefined}>{stub}</strong>{' '}
                    {t(stubNote)}
                  </>
                }
              >
                {t(name)}
              </Ticket>
            </li>
          ))}
        </ul>
        <div className="about__extra">
          <dl className="about__languages">
            {copy.study.languages.map(({ name, level }) => (
              <div key={name.en}>
                <dt>{t(name)}</dt>
                <dd>{t(level)}</dd>
              </div>
            ))}
          </dl>
          <div>
            <h3 className="mono">{t(copy.study.extrasTitle)}</h3>
            <ul>
              {copy.study.extras.map((text) => (
                <li key={text.en}>{t(text)}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="playbill about__off" aria-labelledby="about-off">
        <h2 id="about-off" className="act__title">
          <Accent>{t(copy.off.title)}</Accent>
        </h2>
        <dl>
          {copy.off.items.map((item) => (
            <div key={item.cue.en}>
              <dt>{t(item.cue)}</dt>
              <dd>
                {t(item.text)}{' '}
                {'link' in item && (
                  <a href={profile[item.link]} target="_blank" rel="noreferrer">
                    {item.link === 'reading' ? 'Hardcover' : 'Letterboxd'} ↗
                  </a>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
