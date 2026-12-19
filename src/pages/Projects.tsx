import { Flip } from 'gsap/Flip';
import { useDeferredValue, useLayoutEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { openCase } from '../components/transition/openCase';
import { Active } from '../components/ui/Active';
import { ensemble, work } from '../content/home';
import { index as copy } from '../content/projectsPage';
import { repertoire, type Piece } from '../content/repertoire';
import { online } from '../lib/online';
import { nameOf } from '../content/names';
import { routes, t } from '../lib/i18n';
import { hasFinePointer, prefersReducedMotion, useReducedMotion } from '../lib/renderMode';
import { useTitle } from '../lib/title';
import { gsap, useGSAP } from '../motion/gsap';
import { dur } from '../motion/tokens';
import { useInnerStage } from '../motion/useInnerStage';
import { useRefreshOnResize } from '../motion/useRefreshOnResize';
import { ActHeading } from '../sections/acts/ActHeading';
import '../styles/shared.css';
import './projects.css';

gsap.registerPlugin(Flip);

interface Entry extends Piece {
  group: string;
  type: string;
  color: string;
}
const entries: Entry[] = repertoire.flatMap(({ id, title, color, pieces }) =>
  pieces.map((piece) => ({ ...piece, group: id, type: t(title), color })),
);
/** Filters worth offering: technologies at least three projects share. */
const techs = [...new Set(entries.flatMap(({ stack }) => stack))]
  .map((name) => ({ name, uses: entries.filter(({ stack }) => stack.includes(name)).length }))
  .filter(({ uses }) => uses > 2)
  .sort((a, b) => b.uses - a.uses);

/** The cover when there is one, otherwise the name under a light of its group's colour. */
function Cover({ entry }: { entry: Entry }) {
  return entry.caseId ? (
    <img
      src={`/images/work/${entry.cover ?? entry.caseId}.webp`}
      alt=""
      width={1600}
      height={1000}
      loading="lazy"
    />
  ) : (
    <span className="index__poster" aria-hidden="true">
      {nameOf(entry.name)}
    </span>
  );
}

function Links({ entry }: { entry: Entry }) {
  const links = [
    { label: t(ensemble.live), href: online(entry.live) },
    { label: t(ensemble.code), href: entry.repo },
  ].filter((link): link is { label: string; href: string } => Boolean(link.href));
  if (!links.length) return <span className="index__private">{t(ensemble.private)}</span>;
  return links.map(({ label, href }) => (
    <a key={href} href={href} target="_blank" rel="noreferrer">
      {label}
      <span className="sr-only">: {nameOf(entry.name)}</span> ↗
    </a>
  ));
}

function Filters({
  label,
  options,
  value,
  onPick,
}: {
  label: string;
  options: { id: string; name: string }[];
  value: string;
  onPick: (id: string) => void;
}) {
  return (
    <div className="index__filters" role="group" aria-label={label}>
      <span className="mono">{label}</span>
      {[{ id: '', name: t(copy.any) }, ...options].map(({ id, name }) => (
        <button
          key={id}
          type="button"
          aria-pressed={value === id}
          onClick={() => {
            onPick(id);
          }}
        >
          {name}
        </button>
      ))}
    </div>
  );
}

function Grid({ shown }: { shown: Set<string> }) {
  const root = useRef<HTMLUListElement>(null);
  const before = useRef<Flip.FlipState | null>(null);
  const navigate = useNavigate();
  const key = [...shown].join();

  // Read the layout right before React changes it, play the difference right after.
  useLayoutEffect(() => {
    const cards = root.current?.children;
    if (!cards) return;
    const state = before.current;
    if (state && !prefersReducedMotion())
      Flip.from(state, {
        duration: dur.md,
        ease: 'assemble',
        absolute: true,
        scale: true,
        onEnter: (els) =>
          gsap.fromTo(els, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: dur.sm }),
        onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.85, duration: dur.sm }),
      });
    return () => {
      Flip.killFlipsOf(cards);
      gsap.set(cards, { clearProps: 'opacity,transform' });
      before.current = Flip.getState(cards);
    };
  }, [key]);

  return (
    <ul ref={root} className="index__grid">
      {entries.map((entry) => (
        <li
          key={entry.name}
          className="index__card"
          style={{ '--scene': entry.color }}
          hidden={!shown.has(entry.name)}
        >
          <div className="index__cover">
            <Cover entry={entry} />
            {entry.caseId && (
              <Link
                to={`${routes.projects}/${entry.caseId}`}
                className="index__open"
                data-cursor="view"
                tabIndex={-1}
                aria-hidden="true"
                onClick={(e) => {
                  openCase(e, e.currentTarget.parentElement?.querySelector('img'), navigate);
                }}
              />
            )}
          </div>
          <h2 className="index__name">
            {nameOf(entry.name)} <span>{entry.year}</span>
          </h2>
          {entry.active && <Active />}
          <p>{t(entry.line)}</p>
          <p className="index__stack">{entry.stack.join(', ')}</p>
          <p className="index__links">
            {entry.caseId && (
              <Link
                to={`${routes.projects}/${entry.caseId}`}
                onClick={(e) => {
                  const card = e.currentTarget.closest('.index__card');
                  openCase(e, card?.querySelector('img'), navigate);
                }}
              >
                {t(work.open)}
                <span className="sr-only">: {nameOf(entry.name)}</span> →
              </Link>
            )}
            <Links entry={entry} />
          </p>
        </li>
      ))}
    </ul>
  );
}

function List({ shown }: { shown: Entry[] }) {
  const root = useRef<HTMLDivElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const [over, setOver] = useState<Entry | null>(null);
  const reduced = useReducedMotion();

  // The preview trails the pointer.
  useGSAP(
    (_, contextSafe) => {
      const el = preview.current;
      if (!el || !contextSafe || !hasFinePointer() || reduced) return;
      const move = { duration: dur.md, ease: 'power3.out' };
      const x = gsap.quickTo(el, 'x', move);
      const y = gsap.quickTo(el, 'y', move);
      const follow = (e: PointerEvent) => {
        const roomRight = window.innerWidth - e.clientX;
        x(roomRight > 400 ? e.clientX + 32 : e.clientX - 352);
        y(Math.min(e.clientY - 60, window.innerHeight - 230));
      };
      const table = root.current;
      table?.addEventListener('pointermove', follow);
      return () => {
        table?.removeEventListener('pointermove', follow);
      };
    },
    { scope: root, dependencies: [reduced], revertOnUpdate: true },
  );

  return (
    <div
      ref={root}
      onPointerLeave={() => {
        setOver(null);
      }}
    >
      <table className="index__table">
        <thead className="mono">
          <tr>
            <th scope="col">{t(copy.name)}</th>
            <th scope="col">{t(copy.type)}</th>
            <th scope="col">{t(copy.stack)}</th>
            <th scope="col">{t(copy.year)}</th>
            <th scope="col">{t(copy.links)}</th>
          </tr>
        </thead>
        <tbody>
          {shown.map((entry) => (
            <tr
              key={entry.name}
              style={{ '--scene': entry.color }}
              onPointerEnter={(e) => {
                if (e.pointerType === 'mouse') setOver(entry);
              }}
            >
              <th scope="row">
                {entry.caseId ? (
                  <Link to={`${routes.projects}/${entry.caseId}`}>{nameOf(entry.name)}</Link>
                ) : (
                  nameOf(entry.name)
                )}
                {entry.active && <Active />}
              </th>
              <td>{entry.type}</td>
              <td>{entry.stack.join(', ')}</td>
              <td>{entry.year}</td>
              <td className="index__links">
                <Links entry={entry} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div
        ref={preview}
        className="index__preview"
        data-on={over ? '' : undefined}
        style={{ '--scene': over?.color }}
        aria-hidden="true"
      >
        {over && <Cover entry={over} />}
      </div>
    </div>
  );
}

export function Projects() {
  // Kept in the address, so a filtered view can be shared and survives going back.
  const [params, setParams] = useSearchParams();
  const group = params.get('type') ?? '';
  const tech = params.get('tech') ?? '';
  const view = params.get('view') === 'list' ? 'list' : 'grid';
  const set = (name: string, value: string, also?: string) => {
    setParams(
      (now) => {
        const next = new URLSearchParams(now);
        if (value) next.set(name, value);
        else next.delete(name);
        if (also) next.delete(also);
        return next;
      },
      { replace: true, preventScrollReset: true },
    );
  };
  useTitle(t(copy.all), t(copy.summary));
  useRefreshOnResize();
  useInnerStage({ left: '#8A5CFF', right: '#35A7FF', follow: '#FFC045', level: 0.4, boards: 0 });

  const shown = entries.filter(
    (entry) => (!group || entry.group === group) && (!tech || entry.stack.includes(tech)),
  );
  const announced = useDeferredValue(shown.length);
  const clear = (group || tech) && (
    <button
      type="button"
      className="index__clear"
      onClick={() => {
        set('type', '', 'tech');
      }}
    >
      {t(copy.clear)} <span aria-hidden="true">✕</span>
    </button>
  );

  return (
    <div className="index">
      <div className="inner__top" />
      <ActHeading
        id="index-title"
        level="h1"
        label={t(copy.label)}
        title={t(copy.title)}
        show="lalaland"
      />
      <p className="index__intro">{t(copy.intro)}</p>
      <div className="index__controls">
        <div className="index__bar">
          <p role="status">
            {announced} {t(copy.count)}
          </p>
          {shown.length > 0 && clear}
          <div className="toggle mono" role="group" aria-label={t(copy.view)}>
            {(['grid', 'list'] as const).map((id) => (
              <button
                key={id}
                type="button"
                aria-pressed={view === id}
                onClick={() => {
                  set('view', id === 'grid' ? '' : id);
                }}
              >
                {t(copy[id])}
              </button>
            ))}
          </div>
        </div>
        <Filters
          label={t(copy.type)}
          options={repertoire.map(({ id, title }) => ({ id, name: t(title) }))}
          value={group}
          onPick={(id) => {
            set('type', id);
          }}
        />
        <Filters
          label={t(copy.tech)}
          options={techs.map(({ name }) => ({ id: name, name }))}
          value={tech}
          onPick={(id) => {
            set('tech', id);
          }}
        />
      </div>
      {shown.length === 0 && (
        <div className="index__none">
          <p>{t(copy.none)}</p>
          {clear}
        </div>
      )}
      {view === 'grid' ? (
        <Grid shown={new Set(shown.map(({ name }) => name))} />
      ) : (
        shown.length > 0 && <List shown={shown} />
      )}
    </div>
  );
}
