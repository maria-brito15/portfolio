/** Every duration in the project comes from here (seconds). */
export const dur = { xs: 0.15, sm: 0.3, md: 0.6, lg: 0.9, xl: 1.4, hero: 2.4 } as const;

/** Opening of the hero: the counter's minimum run, then the name locking in. */
export const heroBeats = { count: 1.2, assemble: 0.6, solid: 0.2 } as const;

/**
 * The opening: `greeting` is the time to read the hello on the closed curtain, `last` when its
 * last line comes in, `beat` the tempo of
 * the musical number, both in seconds. The running order lives in number.ts.
 */
export const opening = { greeting: 2.4, last: 0.7, beat: 0.45 } as const;

export const ease = { assemble: 'assemble', reveal: 'reveal', snap: 'snap' } as const;

export const stagger = { char: 0.02, line: 0.08 } as const;
