import { useEffect, useRef, useState } from 'react';
import { damp } from '../../lib/math';
import { hasFinePointer, prefersReducedMotion } from '../../lib/renderMode';
import { gsap } from '../../motion/gsap';

const RING_LERP = 0.15;
const LABELS: Record<string, string> = { view: 'View', drag: 'Drag', copy: 'Copy' };

/** `data-cursor="view|drag|copy"` on any element sets the state; links and buttons get `link`. */
function stateFor(target: EventTarget | null) {
  if (!(target instanceof Element)) return 'default';
  const tagged = target.closest<HTMLElement>('[data-cursor]');
  return tagged?.dataset.cursor ?? (target.closest('a, button') ? 'link' : 'default');
}

export function Cursor() {
  const [enabled] = useState(() => hasFinePointer() && !prefersReducedMotion());
  const root = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [state, setState] = useState('default');

  useEffect(() => {
    if (!enabled) return;
    const html = document.documentElement;
    const pos = { x: 0, y: 0, rx: 0, ry: 0, seen: false };
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      pos.x = e.clientX;
      pos.y = e.clientY;
      if (!pos.seen) {
        // The native cursor only goes away once ours has a position to show.
        pos.seen = true;
        pos.rx = pos.x;
        pos.ry = pos.y;
        html.classList.add('has-cursor');
        gsap.set(root.current, { autoAlpha: 1 });
      }
      setState(stateFor(e.target));
    };
    const tick = (_: number, deltaMs: number) => {
      const k = damp(RING_LERP, deltaMs / 1000);
      pos.rx += (pos.x - pos.rx) * k;
      pos.ry += (pos.y - pos.ry) * k;
      if (dot.current) dot.current.style.transform = `translate(${pos.x}px, ${pos.y}px)`;
      if (ring.current) ring.current.style.transform = `translate(${pos.rx}px, ${pos.ry}px)`;
    };
    // Scrolling moves the page under a resting pointer, so look again once it settles.
    let settled = 0;
    const scrolled = () => {
      window.clearTimeout(settled);
      settled = window.setTimeout(() => {
        if (pos.seen) setState(stateFor(document.elementFromPoint(pos.x, pos.y)));
      }, 100);
    };
    const leave = () => gsap.set(root.current, { autoAlpha: 0 });
    const enter = () => pos.seen && gsap.set(root.current, { autoAlpha: 1 });
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('scroll', scrolled, { passive: true });
    html.addEventListener('pointerleave', leave);
    html.addEventListener('pointerenter', enter);
    gsap.ticker.add(tick);
    return () => {
      window.clearTimeout(settled);
      window.removeEventListener('scroll', scrolled);
      window.removeEventListener('pointermove', move);
      html.removeEventListener('pointerleave', leave);
      html.removeEventListener('pointerenter', enter);
      gsap.ticker.remove(tick);
      html.classList.remove('has-cursor');
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div ref={root} className="cursor invisible" data-state={state} aria-hidden="true">
      <div ref={ring} className="cursor__ring">
        <span className="cursor__disc" />
        <span className="cursor__label mono">{LABELS[state]}</span>
      </div>
      <div ref={dot} className="cursor__dot" />
    </div>
  );
}
