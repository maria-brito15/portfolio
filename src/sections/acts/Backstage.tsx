import { useRef } from 'react';
import { backstage as copy } from '../../content/backstage';
import { profile } from '../../content/profile';
import { lang, t } from '../../lib/i18n';
import { gsap, useGSAP } from '../../motion/scroll';
import { media } from '../../motion/stagecraft';
import { dur, stagger } from '../../motion/tokens';
import { useLightCue } from '../../motion/useLightCue';
import { ActHeading } from './ActHeading';

const { github } = copy;
const locale = lang === 'pt' ? 'pt-BR' : 'en';
const monthName = (month: string, style: 'short' | 'long') =>
  new Intl.DateTimeFormat(locale, {
    month: style,
    year: style === 'long' ? 'numeric' : undefined,
    timeZone: 'UTC',
  })
    .format(new Date(`${month}-01T12:00:00Z`))
    .replace('.', '');
const peak = Math.max(1, ...github.year.months.map(({ count }) => count));
const number = (n: number) => n.toLocaleString(locale);

/** The account's own numbers, as GitHub counts them: what the company rehearses off stage. */
export function Backstage() {
  const root = useRef<HTMLElement>(null);
  useLightCue(root, {
    left: '#1FE08A',
    right: '#35A7FF',
    follow: '#FFC045',
    level: 0.2,
    boards: 0,
  });
  useGSAP(
    () => {
      gsap.matchMedia().add(media.motion, () => {
        gsap.utils.toArray<HTMLElement>('.backstage__value').forEach((el) => {
          const count = { n: 0 };
          const total = Number(el.dataset.value);
          gsap.to(count, {
            n: total,
            duration: dur.xl,
            ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 92%', once: true },
            onUpdate: () => {
              el.textContent = number(Math.round(count.n));
            },
          });
        });
        gsap.from('.backstage__bar', {
          scaleY: 0,
          duration: dur.lg,
          ease: 'reveal',
          stagger: stagger.line,
          scrollTrigger: { trigger: '.backstage__months', start: 'top 85%', once: true },
        });
        gsap.from('.backstage__languages span', {
          scaleX: 0,
          duration: dur.lg,
          ease: 'assemble',
          stagger: stagger.line,
          scrollTrigger: { trigger: '.backstage__languages', start: 'top 90%', once: true },
        });
        return () => {
          gsap.utils.toArray<HTMLElement>('.backstage__value').forEach((el) => {
            el.textContent = number(Number(el.dataset.value));
          });
        };
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="backstage" className="backstage" aria-labelledby="backstage-title">
      <ActHeading id="backstage-title" label={t(copy.label)} title={t(copy.title)} />
      <p className="backstage__note">{t(copy.note)}</p>
      <dl className="backstage__stats">
        {copy.stats.map(({ value, label }) => (
          <div key={label.en}>
            <dt className="mono">{t(label)}</dt>
            <dd className="backstage__value" data-value={value}>
              {number(value)}
            </dd>
          </div>
        ))}
      </dl>
      <div className="backstage__charts">
        <figure className="backstage__months">
          <figcaption>
            <strong>{t(copy.months.title)}</strong>
            <span className="mono">
              {t(copy.months.summary).replace('{n}', number(github.year.contributions))}
            </span>
          </figcaption>
          <ol>
            {github.year.months.map(({ month, count }) => (
              <li
                key={month}
                data-peak={count === peak || undefined}
                style={{ '--share': count / peak }}
              >
                <span className="backstage__count mono" aria-hidden="true">
                  {count || ''}
                </span>
                <span className="backstage__bar" aria-hidden="true" />
                <span className="backstage__month mono" aria-hidden="true">
                  {monthName(month, 'short')}
                </span>
                <span className="sr-only">
                  {monthName(month, 'long')}: {count}
                </span>
              </li>
            ))}
          </ol>
        </figure>
        <figure className="backstage__langs">
          <figcaption>
            <strong>{t(copy.languages.title)}</strong>
          </figcaption>
          <div className="backstage__languages" aria-hidden="true">
            {github.languages.map(({ name, color, share }) => (
              <span key={name} style={{ '--scene': color, flexGrow: share }} />
            ))}
          </div>
          <ul className="backstage__legend">
            {github.languages.map(({ name, color, share }) => (
              <li key={name} style={{ '--scene': color }}>
                {name === 'Other' ? t(copy.languages.other) : name}{' '}
                <span className="mono">{share.toLocaleString(locale)}%</span>
              </li>
            ))}
          </ul>
          <a href={profile.github} className="work__link" target="_blank" rel="noreferrer">
            {t(copy.profile)} ↗
          </a>
          <p className="backstage__checked mono">
            {t(copy.checked)}{' '}
            {new Date(`${github.checked}T12:00:00Z`).toLocaleDateString(locale, {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
              timeZone: 'UTC',
            })}
          </p>
        </figure>
      </div>
    </section>
  );
}
