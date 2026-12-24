import { skillGroups } from '../../content/skills';
import { graphLinks, graphProjects } from './skillGraph';

export interface Spot {
  id: string;
  kind: 'skill' | 'project';
  x: number;
  y: number;
  /** Size grows with the number of links. */
  r: number;
  color: string;
  /** Skills only: where on the ring, in degrees. */
  angle: number;
}

export const RING = 292;
const degree = (id: string) =>
  graphLinks.filter(({ project, skill }) => project === id || skill === id).length;

/**
 * Where every node goes: skills on a ring, grouped by colour; projects inside, each one pulled
 * towards the skills it uses and pushed away from its neighbours. Same input, same drawing.
 */
export function layOut(): Spot[] {
  const gap = 1.2; // empty places between two groups
  const places = skillGroups.reduce((sum, { skills }) => sum + skills.length + gap, 0);
  let place = 0;
  const skills = skillGroups.flatMap((group) => {
    const spots = group.skills.map((id): Spot => {
      const angle = (place++ / places) * 360 - 90;
      const rad = (angle * Math.PI) / 180;
      return {
        id,
        kind: 'skill',
        x: Math.cos(rad) * RING,
        y: Math.sin(rad) * RING,
        r: 4 + Math.sqrt(degree(id)) * 1.7,
        color: group.color,
        angle,
      };
    });
    place += gap;
    return spots;
  });
  const at = new Map(skills.map((spot) => [spot.id, spot]));
  const projects = graphProjects.map((id, i) => {
    const uses = graphLinks.flatMap(({ project, skill }) =>
      project === id ? (at.get(skill) ?? []) : [],
    );
    const mean = (axis: 'x' | 'y') =>
      uses.reduce((sum, spot) => sum + spot[axis], 0) / Math.max(1, uses.length);
    const home = { x: mean('x') * 0.75, y: mean('y') * 0.75 };
    // A nudge of its own, so two projects with the same skills do not start on the same spot.
    return { id, home, x: home.x + Math.cos(i * 2.4) * 9, y: home.y + Math.sin(i * 2.4) * 9 };
  });
  for (let round = 0; round < 300; round++) {
    for (const a of projects) {
      let dx = (a.home.x - a.x) * 0.03;
      let dy = (a.home.y - a.y) * 0.03;
      for (const b of projects) {
        if (a === b) continue;
        const x = a.x - b.x;
        const y = a.y - b.y;
        // Names are wider than tall: side by side, two projects need twice the distance.
        const far = Math.hypot(x / 2, y) || 1;
        if (far < 40) {
          dx += (x / 2 / far) * (40 - far) * 0.5;
          dy += (y / far) * (40 - far) * 0.25;
        }
      }
      a.x += dx;
      a.y += dy;
      const out = Math.hypot(a.x, a.y) / (RING - 40);
      if (out > 1) {
        a.x /= out;
        a.y /= out;
      }
    }
  }
  return [
    ...skills,
    ...projects.map(({ id, x, y }): Spot => ({
      id,
      kind: 'project',
      x,
      y,
      r: 5 + Math.sqrt(degree(id)) * 1.9,
      color: '#EDE8DF',
      angle: 0,
    })),
  ];
}
