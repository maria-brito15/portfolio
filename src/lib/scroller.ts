import type Lenis from 'lenis';

/** The smooth scroller, once it has loaded. Null on touch-only, reduced motion and early on. */
export const scroller: { lenis: Lenis | null } = { lenis: null };
