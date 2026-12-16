import type { Score } from '../../audio/score';
import { createStore } from '../../lib/store';

export const soundOn = createStore(false);
/** Set by the hero timeline: replays the number in step with the score. */
export const encoreCue = createStore<((delay: number) => void) | null>(null);

let score: Score | null = null;
let lastNote = 0;

export const playNote = (height: number) => {
  const now = performance.now();
  if (!soundOn.get() || now - lastNote < 70) return;
  lastNote = now;
  score?.note(height);
};

export const stopScore = () => score?.stop();

export async function toggleSound() {
  if (soundOn.get()) {
    soundOn.set(false);
    score?.stop();
    await score?.setOn(false);
    return;
  }
  soundOn.set(true);
  score ??= (await import('../../audio/score')).createScore();
  await score.setOn(true);
  // Turned off again while loading.
  if (!soundOn.get()) return;
  encoreCue.get()?.(score.play());
}
