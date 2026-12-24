import { useRef, useState } from 'react';
import type { Project } from '../../content/projects';
import { nameOf } from '../../content/names';
import { study as copy } from '../../content/projectsPage';
import { walkthroughs, type Block } from '../../content/walkthroughs';
import { t } from '../../lib/i18n';

function Piece({ block }: { block: Block }) {
  if (block.kind === 'options')
    return (
      <ul className="walk__options">
        {block.items.map((item, i) => (
          <li key={item.en} data-on={i === block.pick ? '' : undefined}>
            {t(item)}
            {i === block.pick && <span className="sr-only"> ({t(copy.picked)})</span>}
          </li>
        ))}
      </ul>
    );
  if (block.kind === 'card')
    return (
      <div className="walk__card">
        <strong>{t(block.title)}</strong>
        {block.tag && <span className="walk__tag">{t(block.tag)}</span>}
        <p>{t(block.text)}</p>
      </div>
    );
  return <p className={`walk__${block.kind}`}>{t(block.text)}</p>;
}

/** One visit where everything goes right, played by the reader: each button is the next step. */
export function Walkthrough({ project }: { project: Project }) {
  const walk = walkthroughs[project.id];
  const [now, setNow] = useState(0);
  const tell = useRef<HTMLDivElement>(null);
  if (!walk) return null;
  const { role, steps, unreleased } = walk;
  // The button that was pressed goes away with its step, so the focus moves to the new text.
  const go = (to: number) => {
    setNow(to);
    tell.current?.focus({ preventScroll: true });
  };
  return (
    <section className="walk" aria-labelledby="walkthrough">
      <div className="walk__side">
        <h3 id="walkthrough">{t(copy.walkthrough)}</h3>
        <p className="case__text">{t(role)}</p>
        <div ref={tell} tabIndex={-1} className="walk__tell" aria-live="polite">
          <p className="mono">
            {t(copy.step)} {now + 1}/{steps.length}
          </p>
          <p>{t(steps[now]?.tell ?? role)}</p>
        </div>
        <button
          type="button"
          className="walk__back"
          disabled={now === 0}
          onClick={() => {
            go(now - 1);
          }}
        >
          ← {t(copy.back)}
        </button>
      </div>
      <div className="walk__window">
        <p className="walk__bar mono">
          <span>{nameOf(project.name)}</span>
          <span>{t(unreleased ? copy.unreleased : copy.example)}</span>
        </p>
        <div className="walk__screens">
          {steps.map(({ blocks, action, tell: name }, i) => (
            <div key={name.en} className="walk__screen" inert={i !== now}>
              <div className="walk__blocks">
                {blocks.map((block, j) => (
                  <Piece key={j} block={block} />
                ))}
              </div>
              <button
                type="button"
                className={action ? 'walk__go' : 'walk__go walk__go--again'}
                onClick={() => {
                  go(action ? i + 1 : 0);
                }}
              >
                {t(action ?? copy.again)}
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
