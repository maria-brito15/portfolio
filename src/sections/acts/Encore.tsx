import { useRef } from 'react';
import { Accent } from '../../components/ui/Accent';
import { encore as copy } from '../../content/home';
import { t } from '../../lib/i18n';
import { gsap, useGSAP } from '../../motion/scroll';
import { media, SplitText } from '../../motion/stagecraft';
import { dur, stagger } from '../../motion/tokens';

/** One last thing before the contact: how this site was really made. */
export function Encore() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      gsap.matchMedia().add(media.motion, () => {
        const scrollTrigger = { trigger: '.encore__title', start: 'top 82%', once: true };
        // The question comes first, then a beat, then the answer.
        gsap.from('.encore__ask', { opacity: 0, y: 24, duration: dur.md, scrollTrigger });
        const split = SplitText.create('.encore__title', { type: 'words', mask: 'words' });
        gsap.from(split.words, {
          yPercent: 110,
          duration: dur.lg,
          delay: dur.lg,
          ease: 'reveal',
          stagger: stagger.line / 2,
          scrollTrigger,
        });
        return () => {
          split.revert();
        };
      });
    },
    { scope: root },
  );
  return (
    <section ref={root} className="playbill script encore" aria-labelledby="encore-title">
      <p className="script__slug" data-where={t(copy.label)}>
        {t(copy.slug)}
      </p>
      <p>{t(copy.action)}</p>
      <p className="script__cue">{t(copy.cue)}</p>
      <p className="script__aside">{t(copy.aside)}</p>
      <p className="encore__ask">{t(copy.ask)}</p>
      <h2 id="encore-title" className="encore__title">
        <Accent>{t(copy.title)}</Accent>
      </h2>
      <div className="encore__foot">
        <div>
          <p className="script__edit">
            {t(copy.cue)} <del>{t(copy.cut)}</del> <ins>{t(copy.kept)}</ins>.
          </p>
          <p>{t(copy.body)}</p>
        </div>
        <dl>
          {copy.credits.map(({ what, who }) => (
            <div key={what.en}>
              <dt>{t(what)}</dt>
              <dd>{t(who)}</dd>
            </div>
          ))}
        </dl>
      </div>
      <p className="script__exit">{t(copy.exit)}</p>
    </section>
  );
}
