import type { RefObject } from 'react';
import { formation, hero, resetHero } from '../../canvas/heroState';
import { counterValue, loadProgress } from '../../lib/loadProgress';
import { smoothstep } from '../../lib/math';
import type { RenderMode } from '../../lib/renderMode';
import { gsap, ScrollTrigger, useGSAP } from '../../motion/gsap';
import { dur, encore, heroBeats, opening, stagger } from '../../motion/tokens';
import { heroReady } from './heroReady';
import { dance, finale } from './number';
import { encoreCue, playNote, stopScore } from './sound';

const SEEN = 'hero:seen';
/** If the canvas is not ready by then, the DOM name shows up on its own. Seconds. */
const PATIENCE = 6;
/** How much of the curtain stays in view as a frame during the number. */
const DRAPES = 0.1;

const seenBefore = () => {
  try {
    const seen = sessionStorage.getItem(SEEN) !== null;
    sessionStorage.setItem(SEEN, '1');
    return seen;
  } catch {
    return false; // storage blocked: treat as a first visit
  }
};

export function useHeroIntro(root: RefObject<HTMLElement | null>, mode: RenderMode) {
  useGSAP(
    (_, contextSafe) => {
      const el = root.current;
      if (!el || !contextSafe || mode === 'static') {
        heroReady.set(true);
        return;
      }
      const $ = gsap.utils.selector(el);
      const [title] = $('.hero__title') as HTMLElement[];
      const [outline] = $('.hero__outline') as HTMLElement[];
      const [ui] = $('.hero__ui') as HTMLElement[];
      const [sound] = $('.hero__sound-slot') as HTMLElement[];
      const digits = $('.hero__counter span') as HTMLElement[];
      if (!title || !outline || !ui || !sound) return;

      const paint = () => {
        const { solid, scroll } = hero;
        title.style.opacity = String(solid * (1 - smoothstep(0, 0.05, scroll)));
        // The wireframe comes back for a moment while the name is being taken apart.
        const ghost = smoothstep(0, 0.12, scroll) * (1 - smoothstep(0.45, 0.75, scroll));
        // It also steps aside while the dancers have the stage.
        const spec = (1 - solid) * (1 - hero.dancing);
        outline.style.opacity = String(Math.max(spec, ghost));
        const chrome = 1 - smoothstep(0.02, 0.22, scroll);
        ui.style.opacity = String(chrome * hero.ui);
        sound.style.opacity = String(chrome);
        sound.style.visibility = chrome === 0 ? 'hidden' : '';
      };

      let number: gsap.core.Timeline | null = null;
      const perform = (tl: gsap.core.Timeline) => {
        number = tl;
        tl.eventCallback('onUpdate', paint);
        tl.eventCallback('onComplete', () => {
          number = null;
          heroReady.set(true);
        });
      };

      let step = 0;
      const onScroll = ({ progress }: ScrollTrigger) => {
        hero.scroll = progress;
        // Scrolling is always the way out: the number jumps to its last frame.
        if (number && progress > 0.01) {
          number.progress(1);
          stopScore();
        }
        const next = Math.round(progress * 14);
        if (next !== step) {
          step = next;
          playNote(1 - progress);
        }
        paint();
      };
      ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: onScroll,
        onRefresh: onScroll,
      });

      const repeat = seenBefore() || window.scrollY > 0;
      gsap.set($('[data-reveal] > *'), { yPercent: 110 });
      gsap.set($('[data-preloader]'), { autoAlpha: repeat ? 0 : 1 });

      const start = contextSafe(() => {
        const tl = gsap.timeline();
        perform(tl);
        let at = 0;
        if (!repeat) {
          const { beat, beatsPer } = opening;
          const steps = [formation.company, formation.ascent];
          const exit = {
            yPercent: -110,
            duration: dur.sm,
            ease: 'assemble',
            stagger: stagger.char,
          };
          tl.to(digits, exit, 0);
          tl.to($('.hero__compiling'), { autoAlpha: 0, duration: dur.xs }, 0);
          at = dance(tl, steps, 0, beat * beatsPer);
          const beats = steps.length * beatsPer;
          tl.fromTo(hero, { beats: 0 }, { beats, duration: at, ease: 'none' }, 0);
        }
        const landed = finale(tl, at);
        const up = { yPercent: 0, duration: dur.lg, ease: 'reveal', stagger: stagger.line / 2 };
        tl.to($('[data-reveal] > *'), up, landed);
      });

      const playEncore = contextSafe((delay: number) => {
        number?.progress(1);
        window.scrollTo({ top: 0 });
        heroReady.set(false);
        const { beat, beatsPer, pickup } = encore;
        const tl = gsap.timeline({ delay });
        perform(tl);
        // House lights down, the name breaks ranks.
        const lead = pickup * beat;
        tl.call(
          () => {
            Object.assign(hero, { from: 0, to: formation.revolve, morph: 1, beats: 0 });
          },
          undefined,
          0,
        );
        tl.set(hero, { gel: 0, rise: 0 }, 0);
        tl.to(hero, { ui: 0, solid: 0, duration: dur.xs, ease: 'none' }, 0);
        tl.to(hero, { assemble: 0, duration: lead, ease: 'none' }, 0);
        tl.to(hero, { dancing: 1, settle: 0, lights: 1, curtain: DRAPES, duration: lead }, 0);
        const { company, clockwork, ascent } = formation;
        const steps = [company, clockwork, ascent];
        const bar = beat * beatsPer;
        // The revolve keeps the first bar; the other three get one each.
        const end = dance(tl, steps, lead + bar, bar);
        const beats = (steps.length + 1) * beatsPer;
        tl.to(hero, { beats, duration: end - lead, ease: 'none' }, lead);
        // The name starts early so that its last letter locks on the final chord.
        finale(tl, end - heroBeats.assemble);
        tl.to(hero, { ui: 1, duration: dur.md }, end + dur.md);
      });
      encoreCue.set(playEncore as (delay: number) => void);

      gsap.to(hero, { intro: 1, duration: repeat ? dur.sm : dur.lg, ease: 'power3.out' });
      if (!repeat) {
        // The house curtain stays shut for as long as loading takes.
        Object.assign(hero, { from: formation.cloud, to: formation.revolve, morph: 0, curtain: 1 });
        paint();
      }
      let opened = false;

      // Runs until loading is really over: the counter is the loader, not a decoration.
      const beat = repeat ? 0 : heroBeats.count;
      let shown = -1;
      const tick = () => {
        const real = loadProgress.value();
        if (real === 1 && !opened && !repeat) {
          opened = true;
          gsap.to(hero, { morph: 1, duration: dur.md, ease: 'none' });
          gsap.to(hero, { lights: 1, dancing: 1, duration: dur.md, onUpdate: paint });
          gsap.to(hero, { curtain: DRAPES, duration: dur.lg, ease: 'assemble' });
        }
        // Measured from navigation, so download and boot time count towards the beat.
        const elapsed = performance.now() / 1000;
        const value = beat ? counterValue(real, elapsed, beat) : 0;
        if (value !== shown) {
          shown = value;
          const text = String(value).padStart(3, '0');
          digits.forEach((digit, i) => {
            digit.textContent = text.charAt(i);
          });
        }
        if ((real === 1 && elapsed >= beat && hero.curtain <= DRAPES) || elapsed > PATIENCE) {
          gsap.ticker.remove(tick);
          gsap.killTweensOf(hero, 'morph');
          hero.morph = 1;
          start();
        }
      };
      gsap.ticker.add(tick);
      return () => {
        gsap.ticker.remove(tick);
        gsap.killTweensOf(hero);
        encoreCue.set(null);
        heroReady.set(false);
        resetHero();
        title.style.opacity = outline.style.opacity = ui.style.opacity = '';
      };
    },
    { scope: root, dependencies: [mode], revertOnUpdate: true },
  );
}
