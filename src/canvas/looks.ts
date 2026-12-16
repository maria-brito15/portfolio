import { Color } from 'three';
import { damp } from '../lib/math';
import { act } from './acts';
import { formation, hero } from './heroState';

/** Costume colours, and the source of every light on the stage. */
const gold = new Color('#FFC045');
const pink = new Color('#FF4F9E');
const emerald = new Color('#1FE08A');
const violet = new Color('#8A5CFF');
const blue = new Color('#35A7FF');
export const palette = [gold, pink, emerald, violet, blue];

/** A lighting cue: left beam, right beam, follow-spot, and the key colour for set and footlights. */
type Look = readonly [Color, Color, Color, Color];
const looks: Record<number, Look> = {
  [formation.cloud]: [pink, blue, gold, gold],
  [formation.revolve]: [pink, blue, gold, gold],
  [formation.company]: [gold, violet, pink, gold],
  [formation.clockwork]: [emerald, gold, emerald, emerald],
  [formation.ascent]: [pink, violet, emerald, emerald],
  [formation.heathers]: [emerald, gold, pink, blue],
  [formation.epic]: [blue, violet, gold, blue],
  [formation.showman]: [gold, pink, gold, gold],
  [formation.mamma]: [blue, emerald, pink, blue],
  [formation.lalaland]: [violet, blue, gold, violet],
  [formation.woods]: [emerald, blue, gold, emerald],
  [formation.blonde]: [pink, pink, gold, pink],
};
const rest: Look = [pink, emerald, gold, violet];

/** The colours in use right now. Shader uniforms point at these objects. */
export const live = {
  left: pink.clone(),
  right: blue.clone(),
  follow: gold.clone(),
  key: gold.clone(),
};

const requested: Look = [pink.clone(), emerald.clone(), gold.clone(), gold];
function actLook() {
  requested[0].set(act.left);
  requested[1].set(act.right);
  requested[2].set(act.follow);
  return requested;
}

export function cueLights(dt: number) {
  const onStage = hero.settle > 0 ? rest : (looks[hero.to] ?? rest);
  const look = hero.scroll > 0.6 ? actLook() : onStage;
  const k = damp(0.12, dt);
  live.left.lerp(look[0], k);
  live.right.lerp(look[1], k);
  live.follow.lerp(look[2], k);
  live.key.lerp(look[3], k);
}
