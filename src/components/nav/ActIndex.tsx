import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { acts, actsLabel } from '../../content/acts';
import { actOnScreen } from '../../lib/actOnScreen';
import { t } from '../../lib/i18n';
import { usePocket } from '../../lib/pocket';
import { glideTo } from '../ui/glideTo';

/**
 * A ruler down the left margin, one line per act. Pointing at it opens the names. In the pocket
 * edition it is a bar along the bottom instead, its names in a row that keeps the current act in view.
 */
export function ActIndex() {
  const navigate = useNavigate();
  const [now, setNow] = useState('');
  // Esc folds the names away, so whatever they cover can be read. Leaving makes it ready again.
  const [shut, setShut] = useState(false);
  const pocket = usePocket();
  const row = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const list = row.current;
    const link = list?.querySelector<HTMLElement>('[aria-current]');
    if (!pocket || !list || !link) return;
    list.scrollTo({
      left: link.offsetLeft - (list.clientWidth - link.offsetWidth) / 2,
      behavior: 'smooth',
    });
  }, [now, pocket]);
  useEffect(() => {
    let frame = 0;
    const look = () => {
      frame = 0;
      setNow(actOnScreen());
    };
    const ask = () => {
      frame ||= requestAnimationFrame(look);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShut(true);
    };
    ask();
    window.addEventListener('keydown', onKey);
    window.addEventListener('scroll', ask, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', ask);
    };
  }, []);
  return (
    <nav
      className="index-rail"
      aria-label={t(actsLabel)}
      data-on={now ? '' : undefined}
      data-shut={shut ? '' : undefined}
      inert={!now}
      onPointerEnter={() => {
        setShut(false);
      }}
      onFocus={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setShut(false);
      }}
    >
      <ol ref={row}>
        {acts.map(({ id, name }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={now === id ? 'location' : undefined}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                if (glideTo(id, navigate)) e.preventDefault();
              }}
            >
              <span className="index-rail__tick" aria-hidden="true" />
              <span className="index-rail__name">{t(name)}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
