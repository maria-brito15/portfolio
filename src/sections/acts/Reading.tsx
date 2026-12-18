import { useRef, useState } from 'react';
import { books, reading as copy, type Book, type State } from '../../content/books';
import { profile } from '../../content/profile';
import { t } from '../../lib/i18n';
import { usePocket } from '../../lib/pocket';
import { hasFinePointer } from '../../lib/renderMode';
import { gsap, useGSAP } from '../../motion/scroll';
import { media } from '../../motion/stagecraft';
import { dur, stagger } from '../../motion/tokens';
import { useLightCue } from '../../motion/useLightCue';
import { ActHeading } from './ActHeading';

function Mark({ state }: { state: State }) {
  return (
    <span className="reading__mark" data-state={state} aria-hidden="true">
      {state === 'read' && (
        <svg viewBox="0 0 14 12" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="M1.5 6.5l3.5 3.5 7.5-8.5" />
        </svg>
      )}
    </span>
  );
}

function Synopsis({ book }: { book: Book }) {
  return (
    <>
      <p className="reading__synopsis">{t(book.synopsis)}</p>
      {book.note && <p className="reading__note">{t(book.note)}</p>}
    </>
  );
}

/** A shelf to browse: pointing at a book, or pressing it, opens what it is about. */
export function Reading() {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(books[0]);
  // Pocket edition: one shelf at a time, picked from a row of tabs, instead of all four stacked.
  const pocket = usePocket();
  const [shelf, setShelf] = useState<State>(books[0]?.state ?? 'reading');
  useLightCue(root, {
    left: '#35A7FF',
    right: '#8A5CFF',
    follow: '#FFC045',
    level: 0.35,
    boards: 0,
  });
  useGSAP(
    () => {
      gsap.matchMedia().add(media.motion, () => {
        gsap.from('.reading__book', {
          y: -40,
          opacity: 0,
          clearProps: 'opacity,transform',
          duration: dur.md,
          ease: 'reveal',
          stagger: stagger.line,
          scrollTrigger: { trigger: '.reading__shelf', start: 'top 75%', once: true },
        });
        gsap.from('.reading__open', {
          y: 56,
          opacity: 0,
          duration: dur.lg,
          ease: 'reveal',
          scrollTrigger: { trigger: '.reading__open', start: 'top 88%', once: true },
        });
      });
    },
    { scope: root },
  );
  if (!open) return null;
  const state = copy.states.find(({ id }) => id === open.state);
  return (
    <section ref={root} id="reading" className="reading" aria-labelledby="reading-title">
      <ActHeading id="reading-title" label={t(copy.label)} title={t(copy.title)} />
      <p className="services__intro">{t(copy.intro)}</p>
      <div className="reading__table">
        <div
          className="reading__open"
          style={{ '--scene': copy.shelves[open.shelf].color }}
          aria-live="polite"
        >
          <div key={open.id} className="reading__turn">
            <p className="mono">
              {state && t(state.name)} · {t(copy.shelves[open.shelf].name)}
            </p>
            <h3>{t(open.title)}</h3>
            {open.subtitle && <p className="reading__subtitle">{t(open.subtitle)}</p>}
            <p className="reading__by">{open.author}</p>
            <Synopsis book={open} />
          </div>
        </div>
        <div className="reading__shelf">
          {pocket && (
            <div className="reading__tabs" role="group" aria-label={t(copy.label)}>
              {copy.states.map(({ id, name }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={shelf === id}
                  onClick={() => {
                    setShelf(id);
                  }}
                >
                  <Mark state={id} /> {t(name)}{' '}
                  <span className="mono">{books.filter((book) => book.state === id).length}</span>
                </button>
              ))}
            </div>
          )}
          {copy.states.map(({ id, name }) => (
            <div key={id} className="reading__group" hidden={pocket && shelf !== id}>
              <h3>
                <Mark state={id} /> {t(name)}
              </h3>
              <ul className="reading__stack">
                {books
                  .filter((book) => book.state === id)
                  .map((book) => (
                    <li
                      key={book.id}
                      className="reading__book"
                      data-on={book === open ? '' : undefined}
                      style={{ '--scene': copy.shelves[book.shelf].color }}
                    >
                      <button
                        type="button"
                        aria-pressed={book === open}
                        onClick={() => {
                          setOpen(book);
                        }}
                        onFocus={() => {
                          if (hasFinePointer()) setOpen(book);
                        }}
                        onPointerEnter={(e) => {
                          if (e.pointerType === 'mouse') setOpen(book);
                        }}
                      >
                        <span className="reading__title">{t(book.title)}</span>
                        <span className="reading__author">{book.author}</span>
                        <span className="mono">{t(copy.shelves[book.shelf].name)}</span>
                      </button>
                      {book === open && (
                        <div className="reading__inline">
                          <Synopsis book={book} />
                        </div>
                      )}
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <p className="reading__links">
        <a href={profile.reading} className="work__link" target="_blank" rel="noreferrer">
          {t(copy.all)} ↗
        </a>
        <a href={profile.watching} className="work__link" target="_blank" rel="noreferrer">
          {t(copy.films)} ↗
        </a>
      </p>
    </section>
  );
}
