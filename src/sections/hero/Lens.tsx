import { useEffect, type RefObject } from 'react';
import { hero, POINTER_RADIUS } from '../../canvas/heroState';
import { damp } from '../../lib/math';
import type { RenderMode } from '../../lib/renderMode';
import { gsap } from '../../motion/gsap';

/** Cuts a soft hole in the solid text around the pointer, exposing the particles it is made of. */
export function Lens({ title, mode }: { title: RefObject<HTMLElement | null>; mode: RenderMode }) {
  useEffect(() => {
    const el = title.current;
    if (!el || mode === 'static') return;
    const target = { x: 0, y: 0, on: false };
    const aim = (x: number, y: number) => {
      if (!target.on) {
        hero.lens.x = x;
        hero.lens.y = y;
      }
      Object.assign(target, { x, y, on: true });
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') aim(e.clientX, e.clientY);
    };
    const touch = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) aim(t.clientX, t.clientY);
    };
    const off = () => {
      target.on = false;
    };
    const tick = (_: number, deltaMs: number) => {
      const { lens } = hero;
      const open = target.on && hero.solid === 1 && hero.scroll < 0.05;
      if (!open && lens.r === 0) return;
      const dt = deltaMs / 1000;
      lens.x += (target.x - lens.x) * damp(0.35, dt);
      lens.y += (target.y - lens.y) * damp(0.35, dt);
      lens.r += ((open ? POINTER_RADIUS * 1.15 : 0) - lens.r) * damp(0.12, dt);
      if (!open && lens.r < 0.5) lens.r = 0;
      const box = el.getBoundingClientRect();
      el.style.setProperty('--lens-x', `${lens.x - box.left}px`);
      el.style.setProperty('--lens-y', `${lens.y - box.top}px`);
      el.style.setProperty('--lens-r', `${lens.r}px`);
    };
    const opts = { passive: true };
    window.addEventListener('pointermove', move, opts);
    window.addEventListener('touchstart', touch, opts);
    window.addEventListener('touchmove', touch, opts);
    window.addEventListener('touchend', off, opts);
    document.documentElement.addEventListener('pointerleave', off);
    gsap.ticker.add(tick);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('touchstart', touch);
      window.removeEventListener('touchmove', touch);
      window.removeEventListener('touchend', off);
      document.documentElement.removeEventListener('pointerleave', off);
      gsap.ticker.remove(tick);
      el.style.setProperty('--lens-r', '0px');
    };
  }, [title, mode]);
  return null;
}
