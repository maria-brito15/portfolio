import { useEffect, useState, type RefObject } from 'react';
import { t, type Text } from '../../lib/i18n';
import { prefersReducedMotion } from '../../lib/renderMode';

const swipe: Text = { pt: 'Deslize', en: 'Swipe' };

/** Which card of a sideways deck is in front: the one whose middle is nearest the deck's. */
function front(deck: HTMLElement) {
  const middle = deck.scrollLeft + deck.clientWidth / 2;
  let best = 0;
  let gap = Infinity;
  [...deck.children].forEach((card, i) => {
    const el = card as HTMLElement;
    const d = Math.abs(el.offsetLeft + el.offsetWidth / 2 - middle);
    if (d < gap) {
      gap = d;
      best = i;
    }
  });
  return best;
}

/** Brings card `i` of the deck to the front. */
export function turnTo(deck: HTMLElement, i: number) {
  const card = deck.children[i] as HTMLElement | undefined;
  if (!card) return;
  deck.scrollTo({
    left: card.offsetLeft - (deck.clientWidth - card.offsetWidth) / 2,
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
  });
}

/** The card in front, followed as the deck is swiped. */
export function useFront(deck: RefObject<HTMLElement | null>) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const el = deck.current;
    if (!el) return;
    let frame = 0;
    const look = () => {
      frame = 0;
      setI(front(el));
    };
    const ask = () => {
      frame ||= requestAnimationFrame(look);
    };
    el.addEventListener('scroll', ask, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener('scroll', ask);
    };
  }, [deck]);
  return i;
}

/**
 * Under a sideways deck, in the pocket edition only (see pocket.css): one dot per card, the front
 * one lit, and how many there are. Tapping a dot turns the deck to that card.
 */
export function Dots({ deck, count }: { deck: RefObject<HTMLElement | null>; count: number }) {
  const on = useFront(deck);
  // Once the deck has been swiped, it no longer needs to say so.
  const [seen, setSeen] = useState(false);
  if (on > 0 && !seen) setSeen(true);
  return (
    <div className="dots mono" aria-hidden="true">
      <span className="dots__row">
        {Array.from({ length: count }, (_, i) => (
          <button
            key={i}
            type="button"
            tabIndex={-1}
            data-on={i === on || undefined}
            onClick={() => {
              if (deck.current) turnTo(deck.current, i);
            }}
          />
        ))}
      </span>
      <span>
        {seen ? '' : `${t(swipe)} → `}
        {String(on + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
      </span>
    </div>
  );
}
