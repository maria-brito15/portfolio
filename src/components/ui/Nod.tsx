import { useEffect, useRef } from 'react';
import { drawings, pictureTargets, type Show } from '../../canvas/gpgpu/tableaux';
import { nods } from '../../content/home';
import { t } from '../../lib/i18n';
import { isHandheld, useReducedMotion } from '../../lib/renderMode';
import { gsap } from '../../motion/gsap';
import { onArrive } from '../../motion/onArrive';
import { dur } from '../../motion/tokens';

/** Phones show the picture smaller: fewer dots, a little bigger, look the same. */
const DOTS = isHandheld() ? 2600 : 5200;
const DOT = isHandheld() ? 1.6 : 1.15;
const WIDTH = 330;
const HEIGHT = 220;
const SCALE = 2;

/** A small tableau that assembles out of loose dots when it comes into view, and again on hover. */
export function Nod({ show }: { show: Show }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  const reduced = useReducedMotion();
  useEffect(() => {
    const el = canvas.current;
    const c = el?.getContext('2d');
    if (!el || !c) return;
    let dots: { x: number; y: number; fx: number; fy: number; wait: number; color: string }[] = [];
    const state = { p: 0 };

    const build = () => {
      const data = pictureTargets(drawings[show], DOTS);
      dots = Array.from({ length: DOTS }, (_, i) => {
        const [x = 0, y = 0, , ink = 0] = data.subarray(i * 4, i * 4 + 4);
        const angle = Math.random() * Math.PI * 2;
        const far = 0.25 + Math.random() * 0.6;
        return {
          x: WIDTH / 2 + x * HEIGHT,
          y: HEIGHT / 2 - y * HEIGHT,
          fx: Math.cos(angle) * far * WIDTH,
          fy: Math.sin(angle) * far * HEIGHT,
          wait: Math.random() * 0.4,
          color: `#${ink.toString(16).padStart(6, '0')}`,
        };
      }).sort((a, b) => (a.color < b.color ? -1 : 1));
    };
    const paint = () => {
      if (!dots.length) build();
      c.setTransform(SCALE, 0, 0, SCALE, 0, 0);
      c.clearRect(0, 0, WIDTH, HEIGHT);
      let ink = ''; // reading the canvas's own colour back is slow
      for (const { x, y, fx, fy, wait, color } of dots) {
        const q = Math.min(1, (state.p - wait) / 0.6);
        if (q <= 0) continue;
        const loose = (1 - q) ** 3;
        c.globalAlpha = 0.9 * q;
        if (ink !== color) c.fillStyle = ink = color;
        c.fillRect(x + fx * loose, y + fy * loose, DOT, DOT);
      }
    };
    if (reduced) {
      state.p = 1;
      paint();
      return;
    }
    const play = () => {
      gsap.fromTo(
        state,
        { p: 0 },
        { p: 1, duration: dur.xl, ease: 'none', overwrite: true, onUpdate: paint },
      );
    };
    const again = () => {
      if (state.p === 1) play();
    };
    const stop = onArrive(el, play, 0.85);
    el.addEventListener('pointerenter', again);
    return () => {
      stop();
      gsap.killTweensOf(state);
      el.removeEventListener('pointerenter', again);
    };
  }, [show, reduced]);

  const { title, line } = nods[show];
  return (
    <figure className="nod">
      <canvas ref={canvas} width={WIDTH * SCALE} height={HEIGHT * SCALE} aria-hidden="true" />
      <figcaption>
        <cite>{title}</cite>: {t(line)}
      </figcaption>
    </figure>
  );
}
