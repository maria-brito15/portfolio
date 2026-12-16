import { useEffect } from 'react';
import { heroCopy } from '../../content/hero';
import { heroReady } from './heroReady';
import { playNote, soundOn, toggleSound } from './sound';

export function SoundButton() {
  const on = soundOn.use();
  const ready = heroReady.use();

  // Nobody wants a hidden tab to keep playing.
  useEffect(() => {
    const hide = () => {
      if (document.hidden && soundOn.get()) void toggleSound();
    };
    document.addEventListener('visibilitychange', hide);
    return () => {
      document.removeEventListener('visibilitychange', hide);
      if (soundOn.get()) void toggleSound();
    };
  }, []);

  // The name is an instrument: moving across it plays the scale, low on the left.
  useEffect(() => {
    if (!on) return;
    let last = -1;
    const play = (x: number, y: number) => {
      const box = document.querySelector('.hero__title')?.getBoundingClientRect();
      if (!heroReady.get() || !box || Math.abs(y - window.innerHeight / 2) > 260) return;
      const key = Math.floor(((x - box.left) / box.width) * 13);
      if (key === last || key < 0 || key > 12) return;
      last = key;
      playNote(key / 12);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') play(e.clientX, e.clientY);
    };
    const touch = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) play(t.clientX, t.clientY);
    };
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('touchmove', touch, { passive: true });
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('touchmove', touch);
    };
  }, [on]);

  return (
    <button
      type="button"
      onClick={() => void toggleSound()}
      className="hero__sound mono"
      data-on={on}
      data-shown={ready || on}
    >
      <span className="hero__eq" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      {on ? heroCopy.soundOn : heroCopy.soundOff}
    </button>
  );
}
