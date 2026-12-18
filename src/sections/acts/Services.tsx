import { useRef } from 'react';
import { services as copy } from '../../content/home';
import { featured } from '../../content/projects';
import { t } from '../../lib/i18n';
import { usePocket } from '../../lib/pocket';
import { gsap, useGSAP } from '../../motion/scroll';
import { media } from '../../motion/stagecraft';
import { dur, stagger } from '../../motion/tokens';
import { useLightCue } from '../../motion/useLightCue';
import { Dots } from '../../components/ui/Deck';
import { ActHeading } from './ActHeading';

/** Wireframes that grow with the service: a page, a site, a shop with its dashboard. */
const plans: Record<string, string> = {
  page: 'M110 14h100v152H110zM110 30h100M122 44h76v34h-76zM122 90h50M122 100h66M122 124h34v12h-34z',
  site: 'M54 30h90v122H54zM54 44h90M66 56h66v26H66zM66 94h40M66 104h56M176 14h90v68h-90zM176 28h90M188 40h28v30h-28zM226 40h28v30h-28zM176 98h90v68h-90zM176 112h90M188 126h66M188 138h66M188 150h40M144 90h16V48h16M160 90v42h16',
  shop: 'M14 34h116v112H14zM14 50h116M26 62h26v26H26zM60 62h26v26H60zM94 62h26v26H94zM26 98h26v26H26zM60 98h26v26H60zM94 98h26v26H94zM160 14h146v152H160zM160 30h146M188 30v136M200 42h30v20h-30zM238 42h30v20h-30zM276 42h20v20h-20zM200 120l18-22 18 12 22-30 18 14 20-24M200 134h96M200 146h96M200 156h60M130 90h30M166 44h14M166 58h14M166 72h14',
};

export function Services() {
  const root = useRef<HTMLElement>(null);
  const deck = useRef<HTMLUListElement>(null);
  // Swiped on phones: a keyboard reaches it too, and moves it with the arrow keys.
  const pocket = usePocket();
  const live = featured.find(({ id }) => id === 'sites')?.links ?? [];
  useLightCue(root, {
    left: '#FFC045',
    right: '#1FE08A',
    follow: '#FF4F9E',
    level: 0.45,
    boards: 0,
  });
  useGSAP(
    () => {
      gsap.matchMedia().add(media.motion, () => {
        const scrollTrigger = { trigger: '.services__tiers', start: 'top 92%', once: true };
        gsap.from('.services__tier', {
          y: 64,
          opacity: 0,
          duration: dur.lg,
          ease: 'reveal',
          stagger: stagger.line * 2,
          scrollTrigger,
        });
        gsap.from('.services__plan path', {
          drawSVG: 0,
          duration: dur.hero,
          ease: 'assemble',
          stagger: stagger.line * 2,
          scrollTrigger,
        });
      });
    },
    { scope: root },
  );
  return (
    <section ref={root} id="services" className="services" aria-labelledby="services-title">
      <ActHeading id="services-title" label={t(copy.label)} title={t(copy.title)} show="blonde" />
      <p className="services__intro">{t(copy.intro)}</p>
      <ul ref={deck} className="services__tiers" tabIndex={pocket ? 0 : undefined}>
        {copy.tiers.map(({ id, color, kind, title, points }) => (
          <li key={id} className="services__tier" style={{ '--scene': color }}>
            <svg className="services__plan" viewBox="0 0 320 180" aria-hidden="true">
              <path d={plans[id]} />
            </svg>
            <p className="mono">{t(kind)}</p>
            <h3>{t(title)}</h3>
            <ul>
              {points.map((point) => (
                <li key={point.en}>{t(point)}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
      <Dots deck={deck} count={copy.tiers.length} />
      <div className="services__end">
        <a href="#contact" className="services__cta">
          {t(copy.cta)}
        </a>
        <p>
          <span className="mono">{t(copy.live)}</span>
          {live.map(({ label, href }) => (
            <a key={href} href={href} className="work__link" target="_blank" rel="noreferrer">
              {label} ↗
            </a>
          ))}
        </p>
      </div>
    </section>
  );
}
