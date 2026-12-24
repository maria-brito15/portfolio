import type { ReactNode } from 'react';
import { skills as copy } from '../../content/home';
import { skillGroups } from '../../content/skills';
import { t, type Text } from '../../lib/i18n';

const colorOf = new Map(
  skillGroups.flatMap(({ skills, color }) => skills.map((skill) => [skill, color] as const)),
);
/** The colour of the group a skill belongs to. */
export const scene = (skill: string) => ({ '--scene': colorOf.get(skill) ?? '#EDE8DF' });

interface About {
  ask: Text;
  how: Text;
  cost?: Text;
  mine?: { path: string; name: string };
}

/** What the structure answers, in words, beside the structure itself. */
export function Stage({
  about,
  side,
  children,
}: {
  about: About;
  side: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="lab">
      <div className="lab__side">
        <h3>{t(about.ask)}</h3>
        <p>{t(about.how)}</p>
        {about.cost && <p className="lab__cost mono">{t(about.cost)}</p>}
        {side}
        {about.mine && (
          <p className="lab__mine">
            {t(copy.mine)}{' '}
            <a href={about.mine.path} target="_blank" rel="noreferrer">
              {`${about.mine.name}\u00a0↗`}
            </a>
          </p>
        )}
      </div>
      <div className="lab__drawing">{children}</div>
    </div>
  );
}
