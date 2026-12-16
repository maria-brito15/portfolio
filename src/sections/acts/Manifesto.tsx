import { Fragment, useRef } from 'react';
import { hire } from '../../content/hire';
import { manifesto } from '../../content/home';
import { t } from '../../lib/i18n';
import { gsap, useGSAP } from '../../motion/scroll';
import { media } from '../../motion/stagecraft';
import { dur } from '../../motion/tokens';

/** Split in the markup rather than by script, which would measure the whole page word by word. */
const words = t(manifesto.statement)
  .split(' ')
  .map((word) => ({ text: word.replaceAll('*', ''), strong: word.startsWith('*') }));

export function Manifesto() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add({ wide: media.wide, narrow: media.narrow }, (context) => {
        const wide = Boolean(context.conditions?.wide);
        gsap.fromTo(
          '.manifesto__word',
          { opacity: 0.12 },
          {
            opacity: 1,
            ease: 'none',
            stagger: 0.5,
            // Desktop: the sheet holds still while the sentence is read. Mobile: it reads as it passes.
            scrollTrigger: wide
              ? { trigger: root.current, start: 'top 25%', end: 'bottom 130%', scrub: true }
              : {
                  trigger: '.manifesto__statement',
                  start: 'top 85%',
                  end: 'bottom 45%',
                  scrub: true,
                },
          },
        );
        gsap.utils.toArray<HTMLElement>('.manifesto__value').forEach((el) => {
          const count = { n: 0 };
          // From the markup, not the text: the text is what this animates.
          const total = Number(el.dataset.value);
          gsap.to(count, {
            n: total,
            duration: dur.xl,
            ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 92%', once: true },
            onUpdate: () => {
              el.textContent = String(Math.round(count.n));
            },
          });
        });
        return () => {
          gsap.utils.toArray<HTMLElement>('.manifesto__value').forEach((el) => {
            el.textContent = el.dataset.value ?? '';
          });
        };
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="manifesto" className="manifesto" aria-labelledby="manifesto-title">
      <div className="playbill manifesto__sheet">
        <p className="mono" data-where={t(manifesto.label)}>
          {t(manifesto.label)}
        </p>
        <h2 id="manifesto-title" className="manifesto__statement">
          {words.map(({ text, strong }, i) => (
            <Fragment key={i}>
              {i > 0 && ' '}
              <span className="manifesto__word">{strong ? <em>{text}</em> : text}</span>
            </Fragment>
          ))}
        </h2>
        <div className="manifesto__body">
          <p>{t(manifesto.body)}</p>
          <a href="#hire">{t(hire.shortcut)} ↓</a>
        </div>
        <dl className="manifesto__stats">
          {manifesto.stats.map(({ value, label }) => (
            <div key={label.en}>
              <dt className="mono">{t(label)}</dt>
              <dd className="manifesto__value" data-value={value}>
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
