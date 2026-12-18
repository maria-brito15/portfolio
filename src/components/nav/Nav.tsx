import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { nav as copy } from '../../content/nav';
import { t } from '../../lib/i18n';
import { heroReady } from '../../sections/hero/heroReady';
import { Columns } from '../transition/Columns';
import { Back, useWayBack } from '../ui/Back';
import { Language } from '../ui/Language';
import { ActIndex } from './ActIndex';
import { Menu } from './Menu';
import { PocketNotice } from './PocketNotice';
import { Top } from './Top';
import './nav.css';

/** Name of the act on screen, for wide windows only. */
function Where() {
  const { key } = useLocation();
  const [label, setLabel] = useState('');
  useEffect(() => {
    let frame = 0;
    const look = () => {
      frame = 0;
      let found = '';
      // In page order, so the last one that has passed the upper part of the window wins.
      for (const el of document.querySelectorAll<HTMLElement>('main [data-where]')) {
        const section = el.closest('section') ?? el;
        if (section.getBoundingClientRect().top > window.innerHeight * 0.4) break;
        found = el.dataset.where ?? '';
      }
      setLabel(found);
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
  }, [key]);
  return (
    <p className="nav__where mono" data-on={label ? '' : undefined} aria-hidden="true">
      {label}
    </p>
  );
}

export function Nav() {
  const { pathname } = useLocation();
  const opened = heroReady.use();
  const way = useWayBack();
  // During the opening the stage belongs to the show.
  const hidden = pathname === '/' && !opened;
  return (
    <>
      <header className="nav" data-hidden={hidden || undefined} inert={hidden}>
        {way ? (
          <Back way={way} />
        ) : (
          <Link to="/" className="nav__mark" aria-label={t(copy.home)}>
            DB
          </Link>
        )}
        <Where />
        <div className="nav__end" data-tight={way ? '' : undefined}>
          <Language />
          <Menu />
        </div>
      </header>
      {!hidden && <PocketNotice />}
      {pathname === '/' && <ActIndex />}
      <nav aria-label={t(copy.top)}>
        <Top />
      </nav>
      <Columns />
    </>
  );
}
