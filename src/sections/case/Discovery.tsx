import { discovery } from '../../content/discovery';
import { study as copy } from '../../content/projectsPage';
import { t } from '../../lib/i18n';

/** Who it is for, what it learned from, and each pain beside the answer it got. */
export function Discovery({ id }: { id: string }) {
  const found = discovery[id];
  if (!found) return null;
  const { intro, who, inspirations, focus, edges, note } = found;
  return (
    <section className="edges" aria-labelledby="edges">
      <div className="edges__top">
        <h3 id="edges">{t(copy.edges)}</h3>
        <p className="edges__intro">{t(intro)}</p>
      </div>
      <ol className="edges__list">
        {edges.map(({ pain, source, answer, state }) => (
          <li key={pain.en}>
            <div>
              <p className="edges__pain">{t(pain)}</p>
              {source && (
                <a href={source.href} target="_blank" rel="noreferrer">
                  {`${t(source.label)}\u00a0↗`}
                </a>
              )}
            </div>
            <div>
              <p className="case__text">{t(answer)}</p>
              <p className="edges__state mono" data-state={state}>
                {t(copy.states[state])}
              </p>
            </div>
          </li>
        ))}
      </ol>
      {note && <p className="edges__note">{t(note)}</p>}
      <div className="edges__more">
        <div>
          <h4>{t(copy.who)}</h4>
          <dl>
            {who.map(({ name, needs }) => (
              <div key={name.en}>
                <dt>{t(name)}</dt>
                <dd>{t(needs)}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <h4>{t(inspirations ? copy.inspirations : copy.focus)}</h4>
          {inspirations && (
            <ul>
              {inspirations.map(({ name, href, took }) => (
                <li key={name}>
                  {href ? (
                    <a href={href} target="_blank" rel="noreferrer">
                      {`${name}\u00a0↗`}
                    </a>
                  ) : (
                    <strong>{name}</strong>
                  )}
                  : {t(took)}
                </li>
              ))}
            </ul>
          )}
          <p>{t(focus)}</p>
        </div>
      </div>
    </section>
  );
}
