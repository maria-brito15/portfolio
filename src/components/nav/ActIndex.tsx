import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { acts, actsLabel } from '../../content/acts';
import { t } from '../../lib/i18n';
import { glideTo } from '../ui/glideTo';

/** A ruler down the left margin, one line per act. Pointing at it opens the names. */
export function ActIndex() {
  const navigate = useNavigate();
  const [now, setNow] = useState('');
  useEffect(() => {
    let frame = 0;
    const look = () => {
      frame = 0;
      let found = '';
      for (const { id } of acts) {
        const el = document.getElementById(id);
        if (!el || el.getBoundingClientRect().top > window.innerHeight * 0.4) break;
        found = id;
      }
      setNow(found);
    };
    const ask = () => {
      frame ||= requestAnimationFrame(look);
    };
    ask();
    window.addEventListener('scroll', ask, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', ask);
    };
  }, []);
  return (
    <nav
      className="index-rail"
      aria-label={t(actsLabel)}
      data-on={now ? '' : undefined}
      inert={!now}
    >
      <ol>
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
