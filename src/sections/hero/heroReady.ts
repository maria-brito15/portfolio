import { createStore } from '../../lib/store';

/** True once the intro has finished: performance is only judged after the loading work is over. */
export const heroReady = createStore(false);

/** Whether the opening has been performed during this visit to the site. */
export const show = { played: false };
