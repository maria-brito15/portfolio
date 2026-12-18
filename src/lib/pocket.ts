import { useSyncExternalStore } from 'react';

/** Phones held upright get the pocket edition. Must match `pocket.css` and `media.pocket`. */
export const POCKET = '(max-width: 699.98px)';

const query = () => window.matchMedia(POCKET);
const subscribe = (fn: () => void) => {
  const list = query();
  list.addEventListener('change', fn);
  return () => {
    list.removeEventListener('change', fn);
  };
};

/** Whether the pocket edition is showing; the pre-rendered page is the full one. */
export const usePocket = () =>
  useSyncExternalStore(
    subscribe,
    () => query().matches,
    () => false,
  );
