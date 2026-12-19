import { useEffect, type RefObject } from 'react';
import { hasFinePointer, useReducedMotion } from '../../lib/renderMode';
import { gsap } from '../gsap';
import { dur } from '../tokens';

/** The element leans towards a pointer that comes close, and springs back. */
export function useMagnetic(ref: RefObject<HTMLElement | null>, pull = 0.35) {
  const reduced = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el || !hasFinePointer() || reduced) return;
    const move = (e: PointerEvent) => {
      const box = el.getBoundingClientRect();
      const x = e.clientX - box.left - box.width / 2;
      const y = e.clientY - box.top - box.height / 2;
      gsap.to(el, { x: x * pull, y: y * pull, duration: dur.sm, overwrite: true });
    };
    const leave = () => {
      gsap.to(el, { x: 0, y: 0, duration: dur.lg, ease: 'snap', overwrite: true });
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
      gsap.killTweensOf(el);
      gsap.set(el, { x: 0, y: 0 });
    };
  }, [ref, pull, reduced]);
}
