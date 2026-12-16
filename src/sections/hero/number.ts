import { formation, hero } from '../../canvas/heroState';
import { dur, heroBeats } from '../../motion/tokens';

type Formation = (typeof formation)[keyof typeof formation];

interface Scene {
  id: Formation;
  show: string;
  beats: number;
}

/** The running order: one tableau per favourite show, closing on "Wicked". */
export const scenes: Scene[] = [
  { id: formation.company, show: 'Hamilton', beats: 2 },
  { id: formation.heathers, show: 'Heathers', beats: 2 },
  { id: formation.epic, show: 'EPIC: The Musical', beats: 2 },
  { id: formation.showman, show: 'The Greatest Showman', beats: 2 },
  { id: formation.mamma, show: 'Mamma Mia!', beats: 2 },
  { id: formation.lalaland, show: 'La La Land', beats: 2 },
  { id: formation.woods, show: 'Into the Woods', beats: 2 },
  { id: formation.blonde, show: 'Legally Blonde', beats: 2 },
  { id: formation.clockwork, show: 'Wicked', beats: 2 },
  { id: formation.ascent, show: 'Wicked', beats: 3 },
];

/** Plays the scenes back to back, each change starting on the downbeat. Returns the end time. */
export function dance(
  tl: gsap.core.Timeline,
  run: Scene[],
  beat: number,
  announce: (show: string) => void,
) {
  let at = 0;
  for (const { id, show, beats } of run) {
    const hold = beats * beat;
    tl.call(
      () => {
        hero.from = hero.to;
        hero.to = id;
        announce(show);
      },
      undefined,
      at,
    );
    // Quick change, then time to look at the picture.
    tl.fromTo(
      hero,
      { morph: 0 },
      { morph: 1, duration: beat, ease: 'none', immediateRender: false },
      at,
    );
    if (id === formation.ascent)
      tl.fromTo(
        hero,
        { rise: 0 },
        { rise: 1, duration: hold, ease: 'power1.inOut', immediateRender: false },
        at,
      );
    at += hold;
  }
  return at;
}

/** The final note: lights converge, the name locks in, the drapes clear, the DOM text takes over. */
export function finale(tl: gsap.core.Timeline, at: number, party: boolean) {
  const { assemble, solid } = heroBeats;
  tl.to(hero, { assemble: 1, duration: assemble, ease: 'none' }, at);
  tl.to(hero, { settle: 1, dancing: 0, duration: dur.md, ease: 'assemble' }, at);
  tl.to(hero, { lights: 1.7, duration: dur.xs, ease: 'power2.out' }, at + assemble - dur.xs);
  tl.to(hero, { lights: 0.75, duration: dur.xl, ease: 'power2.out' }, at + assemble);
  tl.to(hero, { curtain: 0, duration: dur.lg, ease: 'assemble' }, at + assemble / 2);
  if (party) {
    tl.call(
      () => {
        hero.confetti = 0;
      },
      undefined,
      at + assemble - dur.xs,
    );
  }
  tl.to(hero, { solid: 1, duration: solid, ease: 'none' }, at + assemble);
  return at + assemble;
}
