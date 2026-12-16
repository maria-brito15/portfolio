/**
 * Runs once, when the top of an element passes `line` (a fraction of the window's height). The
 * browser does the watching, so unlike a scroll trigger it never has to measure the page.
 */
export function onArrive(el: Element, run: () => void, line = 0.82) {
  const watch = new IntersectionObserver(
    (entries) => {
      if (!entries.some(({ isIntersecting }) => isIntersecting)) return;
      watch.disconnect();
      run();
    },
    { rootMargin: `0px 0px -${Math.round((1 - line) * 100)}% 0px` },
  );
  watch.observe(el);
  return () => {
    watch.disconnect();
  };
}
