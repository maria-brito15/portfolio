import type { RefObject } from 'react';
import { formation, hero, resetHero } from '../../canvas/heroState';
import { counterValue, loadProgress } from '../../lib/loadProgress';
import { smoothstep } from '../../lib/math';
import type { RenderMode } from '../../lib/renderMode';
import { served } from '../../lib/served';
import { gsap, useGSAP } from '../../motion/gsap';
import { dur, heroBeats, opening, stagger } from '../../motion/tokens';
import { heroReady, show } from './heroReady';
import { dance, finale, scenes } from './number';

const SEEN = 'hero:seen';
/** Visitors who arrive through a project page reach this file late. The wait counts from here then. */
const origin = performance.now() > 4000 ? performance.now() : 0;
/** How much of the bar is real loading; the rest fills while the musicals pass. */
const LOADING = 0.25;
/** If the canvas is not ready by then, the DOM name shows up on its own. Seconds. */
const PATIENCE = 6;
/** How much of the curtain stays in view as a frame during the number. */
const DRAPES = 0.1;

// Only a show that reached its end counts as seen. Marking it at the start made StrictMode's second
// mount skip it. In development it always plays.
const seenBefore = () => {
  if (show.played) return true;
  if (import.meta.env.DEV) return false;
  try {
    return sessionStorage.getItem(SEEN) !== null;
  } catch {
    return false; // storage blocked: treat as a first visit
  }
};
const markSeen = () => {
  try {
    sessionStorage.setItem(SEEN, '1');
  } catch {
    // storage blocked: the show simply plays again next time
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
      const [bar] = $('.hero__bar span') as HTMLElement[];
      const [billing] = $('.hero__billing') as HTMLElement[];
      const [skip] = $('.hero__skip') as HTMLElement[];
      const [draft] = $('.draft') as HTMLElement[];
      const [greeting] = $('.hero__greeting') as HTMLElement[];
      if (!title || !outline || !ui || !billing || !skip || !draft || !greeting || !bar) return;

      // Someone who came for a later part of the page is taken there, not to the opening.
      const repeat = seenBefore() || window.scrollY > 0 || window.location.hash !== '';

      const paint = () => {
        const { solid, scroll } = hero;
        title.style.opacity = String(solid * (1 - smoothstep(0, 0.05, scroll)));
        // The wireframe comes back for a moment while the name is being taken apart.
        const ghost = smoothstep(0, 0.12, scroll) * (1 - smoothstep(0.45, 0.75, scroll));
        // It also steps aside while the dancers have the stage.
        const spec = (1 - solid) * (1 - hero.dancing);
        outline.style.opacity = String(greeting.hidden ? Math.max(spec, ghost) : 0);
        ui.style.opacity = String(1 - smoothstep(0.02, 0.22, scroll));
      };

      let skipped = false;
      let number: gsap.core.Timeline | null = null;
      const leave = () => {
        skipped = true;
        skip.hidden = true;
        number?.progress(1);
        hero.confetti = -1;
      };
      skip.addEventListener('click', leave);
      const perform = (tl: gsap.core.Timeline) => {
        number = tl;
        tl.eventCallback('onUpdate', paint);
        tl.eventCallback('onComplete', () => {
          number = null;
          show.played = true;
          markSeen();
          billing.textContent = '';
          skip.hidden = true;
          heroReady.set(true);
        });
      };

      const onScroll = () => {
        const { top, height } = el.getBoundingClientRect();
        const progress = gsap.utils.clamp(0, 1, -top / Math.max(1, height - window.innerHeight));
        if (progress === hero.scroll) return;
        hero.scroll = progress;
        // Scrolling is always the way out, from the greeting as much as from the number.
        if (!repeat && !skipped && !show.played && progress > 0.01) leave();
        else if (number && progress > 0.01) number.progress(1);
        paint();
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll);
      onScroll();

      skip.hidden = repeat;
      greeting.hidden = repeat;
      gsap.set($('[data-reveal] > *'), { yPercent: 110 });
      gsap.set($('[data-preloader]'), { autoAlpha: repeat ? 0 : 1 });

      const start = contextSafe(() => {
        const tl = gsap.timeline();
        perform(tl);
        let at = 0;
        if (!repeat) {
          const { beat } = opening;
          tl.to($('.hero__compiling'), { autoAlpha: 0, duration: dur.xs }, 0);
          at = dance(tl, scenes, beat, (musical) => {
            billing.textContent = musical;
          });
          // Loading filled the first stretch; the musicals carry the bar to the end.
          tl.to(bar, { scaleX: 1, duration: at, ease: 'none' }, 0);
          tl.to($('.hero__bar'), { autoAlpha: 0, duration: dur.sm }, at);
          const beats = at / beat;
          tl.fromTo(hero, { beats: 0 }, { beats, duration: at, ease: 'none' }, 0);
        }
        const landed = finale(tl, at, !repeat);
        tl.set(billing, { textContent: '' }, at);
        tl.call(
          () => {
            draft.dataset.on = '';
          },
          undefined,
          landed,
        );
        const up = { yPercent: 0, duration: dur.lg, ease: 'reveal', stagger: stagger.line / 2 };
        tl.to($('[data-reveal] > *'), up, landed);
        if (skipped) tl.progress(1);
      });

      gsap.to(hero, { intro: 1, duration: repeat ? dur.sm : dur.lg, ease: 'power3.out' });
      if (!repeat) {
        // The house curtain stays shut for as long as loading takes.
        Object.assign(hero, { from: formation.cloud, to: formation.revolve, morph: 0, curtain: 1 });
        paint();
        // The page may have said the first lines already, before any script: only the last is left.
        const said = served.greeting / 1000;
        const line = { y: 28, opacity: 0, duration: dur.md, ease: 'reveal' };
        if (said < 0) gsap.from(greeting.children, { ...line, stagger: opening.greeting / 5 });
        else {
          const last = gsap.from(greeting.lastElementChild, {
            ...line,
            delay: Math.max(0, opening.last - said),
          });
          if (said > opening.last) last.totalTime(said - opening.last);
        }
      }
      let opened = false;
      const greeted = performance.now() + opening.greeting * 1000 - Math.max(served.greeting, 0);
      const endGreeting = () => {
        if (greeting.hidden) return;
        gsap.killTweensOf(greeting.children);
        gsap.to(greeting, {
          autoAlpha: 0,
          duration: dur.sm,
          onComplete: () => {
            greeting.hidden = true;
            paint();
          },
        });
      };

      // Runs until loading is really over: the bar is the loader, not a decoration.
      const beat = repeat ? 0 : heroBeats.count;
      let shown = 0;
      gsap.set(bar, { scaleX: 0 });
      const tick = () => {
        const real = loadProgress.value();
        const ready = real === 1 && (repeat || skipped || performance.now() >= greeted);
        if (ready && !opened && !repeat) {
          opened = true;
          endGreeting();
          gsap.to(hero, { morph: 1, duration: dur.md, ease: 'none' });
          gsap.to(hero, { lights: 1, dancing: 1, duration: dur.md, onUpdate: paint });
          gsap.to(hero, { curtain: DRAPES, duration: dur.lg, ease: 'assemble' });
        }
        // Measured from navigation, so download and boot time count towards the beat.
        const elapsed = (performance.now() - origin) / 1000;
        const value = beat ? counterValue(real, elapsed, beat) : 0;
        // Milestones arrive in steps; the bar eases between them.
        shown += ((value / 100) * LOADING - shown) * 0.12;
        gsap.set(bar, { scaleX: shown });
        const open = skipped || (elapsed >= beat && hero.curtain <= DRAPES);
        if ((ready && open) || (real < 1 && elapsed > PATIENCE)) {
          gsap.ticker.remove(tick);
          endGreeting();
          // Skipping can land here while the stage is still lighting up. Left running, that move would
          // bring the light back after the show is over.
          gsap.killTweensOf(hero, 'morph,curtain,lights,dancing');
          hero.morph = 1;
          start();
        }
      };
      gsap.ticker.add(tick);
      return () => {
        gsap.ticker.remove(tick);
        skip.removeEventListener('click', leave);
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onScroll);
        delete draft.dataset.on;
        gsap.killTweensOf(hero);
        heroReady.set(false);
        resetHero();
        title.style.opacity = outline.style.opacity = ui.style.opacity = '';
      };
    },
    { scope: root, dependencies: [mode], revertOnUpdate: true },
  );
}
