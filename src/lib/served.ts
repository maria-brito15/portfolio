/** What the visitor was already looking at, as plain HTML, when the app took over. */
export const served = {
  /** The page itself was on screen: what is in view must not leave and come in again. */
  page: false,
  /** Milliseconds into the greeting, or -1 when the page did not open with it. */
  greeting: -1,
  /** The acts as saved HTML. They stay under the opening until the live ones replace them. */
  acts: '',
};

export const alreadyShown = (el: Element | null) =>
  served.page && !!el && el.getBoundingClientRect().top < window.innerHeight;
