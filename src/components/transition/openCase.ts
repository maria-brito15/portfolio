import { Flip } from 'gsap/Flip';
import type { MouseEvent } from 'react';
import type { NavigateFunction } from 'react-router';
import { flight, planes, planesReady } from '../../canvas/acts';
import { prefersReducedMotion } from '../../lib/renderMode';
import { routes, toRoute } from '../../lib/i18n';
import { scroller } from '../../lib/scroller';
import { gsap } from '../../motion/gsap';

gsap.registerPlugin(Flip);

/** The shared-element move, in seconds. */
const MOVE = 1.1;
const RATIO = 1.6;

let current: { finish: () => void } | null = null;

/** A cover is already on its way to another page. */
export const isFlying = () => current !== null;

const page = () => document.getElementById('main');

/** Centred box that covers the viewport without distorting a 16:10 cover. */
function coverBox() {
  const width = Math.max(window.innerWidth, window.innerHeight * RATIO);
  const height = width / RATIO;
  return {
    left: (window.innerWidth - width) / 2,
    top: (window.innerHeight - height) / 2,
    width,
    height,
  };
}

/** WebGL: the plane itself grows to fill the stage while the others fall. */
function flyPlane(img: HTMLImageElement) {
  const from = img.getBoundingClientRect();
  const plane = planes.get().find((p) => p.img === img);
  if (plane) plane.hover = 0;
  Object.assign(flight, { img, fall: 0, grow: 0 });
  const box = { left: from.left, top: from.top, width: from.width, height: from.height };
  flight.box = box;
  gsap.to(flight, { fall: 1, duration: MOVE, ease: 'none' });
  gsap.to(flight, { grow: 1, duration: MOVE, ease: 'assemble' });
  return {
    move: gsap.to(box, { ...coverBox(), duration: MOVE, ease: 'assemble' }),
    clear: () => {
      Object.assign(flight, { img: null, box: null, fall: 0, grow: 0 });
      planes.set([]);
    },
  };
}

/** DOM: a copy of the cover does the same trip. */
function flyImage(img: HTMLImageElement) {
  const from = img.getBoundingClientRect();
  const copy = new Image();
  copy.src = img.currentSrc || img.src;
  copy.alt = '';
  copy.className = 'flying';
  const place = ({
    left,
    top,
    width,
    height,
  }: Omit<DOMRect, 'toJSON' | 'x' | 'y' | 'right' | 'bottom'>) => {
    gsap.set(copy, { left, top, width, height });
  };
  place(from);
  document.body.append(copy);
  const state = Flip.getState(copy);
  place(coverBox() as DOMRect);
  return {
    move: Flip.from(state, { duration: MOVE, ease: 'assemble', scale: true }),
    clear: () => {
      copy.remove();
    },
  };
}

/**
 * Opens a case study from its cover. The cover grows to fill the screen, the route changes under
 * it, and the new page takes over from the very same picture (see `land`).
 */
export function openCase(
  e: MouseEvent<HTMLAnchorElement>,
  img: HTMLImageElement | null | undefined,
  navigate: NavigateFunction,
) {
  const plain = e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
  if (!plain || !img || prefersReducedMotion()) return;
  const box = img.getBoundingClientRect();
  const visible = box.bottom > 0 && box.top < window.innerHeight && box.width > 0;
  if (!visible || current) {
    if (current) e.preventDefault();
    return;
  }
  e.preventDefault();
  const to = toRoute(e.currentTarget.getAttribute('href') ?? routes.projects);
  // Everything the next page needs is fetched while the cover is moving.
  void import('../../pages/CaseStudy').catch(() => undefined);
  scroller.lenis?.stop();

  const onStage = planesReady.get() && planes.get().some((p) => p.img === img);
  const { move, clear } = onStage ? flyPlane(img) : flyImage(img);
  const main = page();
  gsap.to(main, { opacity: 0, duration: MOVE / 3, ease: 'power2.out' });
  const finish = () => {
    if (!current) return;
    current = null;
    gsap.killTweensOf([main, flight]);
    gsap.set(main, { clearProps: 'opacity' });
    clear();
    scroller.lenis?.start();
  };
  current = { finish };
  const mine = current;
  void move.then(() => {
    void navigate(to);
    // The new page normally calls `land`. If it never came up, give the stage back. This cannot
    // wait for the navigation: one that gets interrupted never reports back.
    window.setTimeout(() => {
      if (current === mine) finish();
    }, 2500);
  });
}

/** The new page's hero picture takes over from the one that flew in. */
export function land(img: HTMLImageElement | null) {
  const flying = current;
  if (!flying || !img) return;
  gsap.killTweensOf(page());
  gsap.set(page(), { clearProps: 'opacity' });
  gsap.set(img, { opacity: 0 });
  void img
    .decode()
    .catch(() => undefined)
    .then(() => {
      gsap.to(img, {
        opacity: 1,
        duration: 0.35,
        ease: 'none',
        clearProps: 'opacity',
        onComplete: flying.finish,
      });
    });
}
