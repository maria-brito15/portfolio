import { useEffect, useRef, useState } from 'react';
import { Nod } from '../../components/ui/Nod';
import { act, outroTitle } from '../../canvas/acts';
import { hero } from '../../canvas/heroState';
import { Magnetic } from '../../components/ui/Magnetic';
import { contact as copy } from '../../content/home';
import { profile } from '../../content/profile';
import { stack } from '../../content/stack';
import { t } from '../../lib/i18n';
import { smoothstep } from '../../lib/math';
import { lastUpdate, updatedOn } from '../../lib/updated';
import { prefersReducedMotion, renderMode } from '../../lib/renderMode';
import { gsap, ScrollTrigger, useGSAP } from '../../motion/scroll';
import { dur } from '../../motion/tokens';
import { useLightCue } from '../../motion/useLightCue';
import { LocalTime } from '../hero/LocalTime';
import { ContactForm } from './ContactForm';

const KONAMI =
  'ArrowUp ArrowUp ArrowDown ArrowDown ArrowLeft ArrowRight ArrowLeft ArrowRight b a'.split(' ');

function CopyEmail() {
  const [copied, setCopied] = useState(false);
  const text = useRef<HTMLSpanElement>(null);
  const timer = useRef(0);
  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
    },
    [],
  );
  const write = (next: string) => {
    if (!text.current) return;
    if (prefersReducedMotion()) text.current.textContent = next;
    else
      gsap.to(text.current, {
        duration: dur.md,
        scrambleText: { text: next, chars: 'lowerCase' },
        overwrite: true,
      });
  };
  const onClick = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
    } catch {
      // No clipboard access (plain http on a phone, for example): open the email app instead.
      window.location.href = `mailto:${profile.email}`;
      return;
    }
    setCopied(true);
    write(t(copy.copied));
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setCopied(false);
      write(profile.email);
    }, 2000);
  };
  return (
    <>
      <button
        type="button"
        className="finale__email"
        data-cursor="copy"
        aria-label={`${t(copy.copy)}: ${profile.email}`}
        onClick={() => void onClick()}
      >
        <span ref={text}>{profile.email}</span>
      </button>
      <p className="toast mono" role="status" data-on={copied || undefined}>
        {copied && t(copy.toast)}
      </p>
    </>
  );
}

export function Finale() {
  const root = useRef<HTMLElement>(null);
  const run = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const [egg, setEgg] = useState(false);
  const mode = renderMode.use();
  const text = egg ? copy.egg : t(copy.title);
  useLightCue(root, {
    left: '#D97F9F',
    right: '#74BE8F',
    follow: '#EBB44E',
    level: 0.8,
    boards: 1,
  });

  // The particles sample the heading once it shows the new text.
  useEffect(() => {
    if (title.current) outroTitle.set({ el: title.current, text });
    return () => {
      outroTitle.set(null);
    };
  }, [text]);

  useGSAP(
    (_, contextSafe) => {
      const heading = title.current;
      if (!heading || !contextSafe || mode === 'static') return;
      let party = false;
      const paint = () => {
        heading.style.opacity = String(smoothstep(0.93, 1, act.outro));
        if (act.outro > 0.97 && !party) {
          party = true;
          hero.confetti = 0;
        } else if (act.outro < 0.5) party = false;
      };
      const follow = ({ progress }: ScrollTrigger) => {
        act.outro = progress;
        paint();
      };
      ScrollTrigger.create({
        trigger: run.current,
        // The dust starts gathering while the finale is still on its way in.
        start: 'top 70%',
        end: 'bottom bottom',
        onUpdate: follow,
        onRefresh: follow,
      });
      paint();

      // ↑↑↓↓←→←→BA: the letters come apart and spell something else.
      let typed = 0;
      const onKey = contextSafe((e: KeyboardEvent) => {
        const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
        typed = key === KONAMI[typed] ? typed + 1 : key === KONAMI[0] ? 1 : 0;
        if (typed < KONAMI.length) return;
        typed = 0;
        heading.scrollIntoView({ block: 'center' });
        gsap
          .timeline({ onUpdate: paint })
          .to(act, { outro: 0.3, duration: dur.xl, ease: 'assemble' }, dur.md)
          .add(() => {
            setEgg((on) => !on);
          })
          .to(act, { outro: 1, duration: dur.hero, ease: 'none' }, `+=${dur.md}`);
      }) as (e: KeyboardEvent) => void;
      window.addEventListener('keydown', onKey);
      return () => {
        window.removeEventListener('keydown', onKey);
        act.outro = 0;
        heading.style.opacity = '';
      };
    },
    { scope: root, dependencies: [mode], revertOnUpdate: true },
  );

  return (
    <section ref={root} className="finale" data-mode={mode} aria-labelledby="finale-title">
      <div ref={run} className="finale__run">
        <div className="finale__stage">
          <p className="mono finale__label" data-where={t(copy.label)}>
            {t(copy.label)}
          </p>
          <h2 ref={title} id="finale-title" className="finale__title">
            {text.split(' ').map((word) => (
              <span key={word}>{word} </span>
            ))}
          </h2>
        </div>
      </div>
      <div className="finale__contact" id="contact">
        <p className="finale__invite">{t(copy.invite)}</p>
        <CopyEmail />
        <div>
          <ul className="finale__links">
            {[
              { label: 'GitHub', href: profile.github },
              { label: 'LinkedIn', href: profile.linkedin },

              { label: t(copy.resume), href: t(profile.resume) },
            ].map(({ label, href }) => (
              <li key={label}>
                <Magnetic>
                  <a href={href} target="_blank" rel="noreferrer" className="pill">
                    <span data-label className="inline-block">
                      {label}
                    </span>
                  </a>
                </Magnetic>
              </li>
            ))}
          </ul>
          <Nod show="mamma" />
        </div>
        <ContactForm />
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <h2 className="footer__title">{t(copy.built)}</h2>
      <dl className="footer__stack">
        {stack.map(({ title, tools }) => (
          <div key={title.en}>
            <dt className="mono">{t(title)}</dt>
            {tools.map((tool) => (
              <dd key={tool}>{tool}</dd>
            ))}
          </div>
        ))}
      </dl>
      <p className="footer__end mono">
        <span>Maria Eduarda Brito</span>
        <span>
          Belo Horizonte <LocalTime />
        </span>
        {lastUpdate && (
          <span>
            {t(copy.updated)} <time dateTime={lastUpdate}>{updatedOn(lastUpdate)}</time>
          </span>
        )}
        <a href={profile.support} target="_blank" rel="noreferrer">
          {t(copy.support)} ↗
        </a>
      </p>
    </footer>
  );
}
