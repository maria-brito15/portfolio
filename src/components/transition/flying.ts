/**
 * The cover on its way to another page, if any. Kept apart from `openCase` so that the bar, which
 * only needs to ask, does not bring the Flip plugin into the first load.
 */
export const inFlight: { current: { finish: () => void } | null } = { current: null };

/** A cover is already on its way to another page. */
export const isFlying = () => inFlight.current !== null;
