import { acts } from '../content/acts';

/** The id of the act that has passed the upper part of the window, or '' before the first one. */
export function actOnScreen() {
  let found = '';
  for (const { id } of acts) {
    const el = document.getElementById(id);
    if (!el || el.getBoundingClientRect().top > window.innerHeight * 0.4) break;
    found = id;
  }
  return found;
}
