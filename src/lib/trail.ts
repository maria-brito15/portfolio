import { routes } from './i18n';

/**
 * Remembers which history entry to go back to, so leaving a project returns to the page and the
 * scroll position it was opened from, however many projects were read in between.
 */
interface Stop {
  index: number;
  path: string;
}
const KEY = 'trail';
const position = () => (window.history.state as { idx?: number } | null)?.idx ?? 0;

const read = (): { home?: Stop; page?: Stop } => {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? '{}') as { home?: Stop; page?: Stop };
  } catch {
    return {};
  }
};

export function remember(path: string) {
  if (path.startsWith(`${routes.projects}/`)) return;
  const stop = { index: position(), path };
  const trail = { ...read(), page: stop, ...(path === '/' && { home: stop }) };
  try {
    sessionStorage.setItem(KEY, JSON.stringify(trail));
  } catch {
    // Storage is blocked: the button falls back to a plain link.
  }
}

/** A page opened by its address starts a new trail. */
export function restart() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // Nothing was stored.
  }
}

/** Where "back" leads from here, and how many history steps away it is (0: not visited yet). */
export function wayBack(path: string) {
  const inCase = path.startsWith(`${routes.projects}/`);
  const { home, page } = read();
  const stop = inCase ? page : home;
  const steps = stop ? stop.index - position() : 0;
  if (stop && steps < 0) return { to: stop.path, steps };
  return { to: inCase ? routes.projects : '/', steps: 0 };
}
