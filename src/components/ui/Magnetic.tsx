import { useRef, type ReactNode } from 'react';
import { hasFinePointer, useReducedMotion } from '../../lib/renderMode';
import { gsap, useGSAP } from '../../motion/gsap';
import { dur } from '../../motion/tokens';

const PULL = 0.3;
const LABEL_PULL = 0.15;

/** Leans towards the pointer, its label a little further. Wraps one link or button. */
export function Magnetic({ children }: { children: ReactNode }) {
  const root = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  useGSAP(
    () => {
      const el = root.current;
      if (!el || !hasFinePointer() || reduced) return;
      const label = el.querySelector('[data-label]');
      const spring = { duration: dur.md, ease: 'elastic.out(1, 0.3)' };
      const movers = [el, label]
        .filter((target) => target !== null)
        .map((target) => ({
          x: gsap.quickTo(target, 'x', spring),
          y: gsap.quickTo(target, 'y', spring),
          pull: target === el ? PULL : LABEL_PULL,
        }));
      const move = (e: PointerEvent) => {
        const box = el.getBoundingClientRect();
        const dx = e.clientX - (box.left + box.width / 2 - Number(gsap.getProperty(el, 'x')));
        const dy = e.clientY - (box.top + box.height / 2 - Number(gsap.getProperty(el, 'y')));
        movers.forEach(({ x, y, pull }) => {
          x(dx * pull);
          y(dy * pull);
        });
      };
      const leave = () => {
        movers.forEach(({ x, y }) => {
          x(0);
          y(0);
        });
      };
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerleave', leave);
      return () => {
        el.removeEventListener('pointermove', move);
        el.removeEventListener('pointerleave', leave);
      };
    },
    { scope: root, dependencies: [reduced], revertOnUpdate: true },
  );
  return (
    <span ref={root} className="inline-block">
      {children}
    </span>
  );
}
