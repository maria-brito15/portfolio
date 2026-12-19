import { gsap } from './scroll';
import { dur } from './tokens';

/**
 * Numbers that count up to their `data-value` as they come into view. Call it inside `matchMedia`
 * and return what it gives back, which puts the real numbers in place again.
 */
export function countUp(selector: string, format: (n: number) => string = String) {
  const found = gsap.utils.toArray<HTMLElement>(selector);
  found.forEach((el) => {
    const count = { n: 0 };
    gsap.to(count, {
      // From the markup, not the text: the text is what this animates.
      n: Number(el.dataset.value),
      duration: dur.xl,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 92%', once: true },
      onUpdate: () => {
        el.textContent = format(Math.round(count.n));
      },
    });
  });
  return () => {
    found.forEach((el) => {
      el.textContent = format(Number(el.dataset.value));
    });
  };
}
