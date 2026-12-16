/** Real loading milestones behind the counter. Weights sum to 1. */
const weights = { fonts: 0.25, scene: 0.4, targets: 0.15, frame: 0.2 } as const;
export type LoadTask = keyof typeof weights;

export function createLoadProgress() {
  const done = new Set<LoadTask>();
  return {
    mark: (task: LoadTask) => void done.add(task),
    reset: () => {
      done.clear();
    },
    value: () => {
      // Whole set → exactly 1, without float dust.
      if (done.size === Object.keys(weights).length) return 1;
      let sum = 0;
      for (const task of done) sum += weights[task];
      return sum;
    },
  };
}

export const loadProgress = createLoadProgress();

/** The counter never runs ahead of the real progress, nor faster than its own beat. */
export const counterValue = (real: number, elapsed: number, beat: number) =>
  Math.floor(Math.min(real, elapsed / beat, 1) * 100);
