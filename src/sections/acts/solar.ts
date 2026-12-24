import { repertoire, type Piece } from '../../content/repertoire';
import { skillProjects } from '../../content/skills';
import { skills as copy } from '../../content/home';

/** What `skills.ts` calls by another name than the repertoire, or that is not a piece of it. */
const pieces = new Map<string, Pick<Piece, 'line' | 'caseId' | 'repo' | 'active'>>(
  repertoire.flatMap((group) => group.pieces.map((piece) => [piece.name, piece] as const)),
);
const algorithms = pieces.get('Algorithms & Data Structures');
if (algorithms) pieces.set('Algorithms', algorithms);
pieces.set('Business Sites', { line: copy.solar.sites, caseId: 'sites' });
pieces.set('This site', { line: copy.solar.site });

const groupOf = new Map(
  repertoire.flatMap(({ id, color, pieces: all }) =>
    all.map(({ name }) => [name, { id, color }] as const),
  ),
);
const home = (name: string) =>
  groupOf.get(name === 'Algorithms' ? 'Algorithms & Data Structures' : name) ??
  groupOf.get('Paula Gabriela') ?? { id: 'sites', color: '#FFC045' };

/** How far from the sun, by group. What is being worked on now always sits closest. */
const orbitOf: Record<string, number> = { platforms: 1, sites: 2, systems: 2 };
export const ORBITS = [
  { radius: 135, turn: 260 },
  { radius: 240, turn: 420 },
  { radius: 342, turn: 600 },
  { radius: 445, turn: 800 },
];
/** Orbits are seen a little from the side. */
export const TILT = 0.84;

export interface Planet {
  name: string;
  color: string;
  orbit: number;
  /** Where it starts, in radians. */
  angle: number;
  /** Grows with the number of technologies. */
  r: number;
  skills: string[];
  piece: Pick<Piece, 'line' | 'caseId' | 'repo' | 'active'>;
}

const placed = Object.entries(skillProjects).flatMap(([name, skills]) => {
  const piece = pieces.get(name);
  if (!piece) return [];
  const { id, color } = home(name);
  return [{ name, skills, piece, color, orbit: piece.active ? 0 : (orbitOf[id] ?? 3) }];
});

export const planets: Planet[] = placed.map((planet) => {
  const ring = placed.filter(({ orbit }) => orbit === planet.orbit);
  return {
    ...planet,
    angle: (ring.indexOf(planet) / ring.length) * Math.PI * 2 + planet.orbit * 0.5 - 0.7,
    r: 9 + Math.sqrt(planet.skills.length) * 3.2,
  };
});

export interface Kin {
  name: string;
  shared: string[];
}
const uses = new Map<string, number>();
for (const { skills } of planets)
  for (const skill of skills) uses.set(skill, (uses.get(skill) ?? 0) + 1);

/**
 * The graph under the drawing, as an adjacency list: for each project, the ones made with the
 * same things, closest first. A technology few projects use brings them closer than a common one.
 */
export const kin = new Map<string, Kin[]>(
  planets.map(({ name, skills }) => [
    name,
    planets
      .filter((other) => other.name !== name)
      .map((other) => {
        const shared = skills.filter((skill) => other.skills.includes(skill));
        const weight = shared.reduce((sum, skill) => sum + 1 / (uses.get(skill) ?? 1), 0);
        return { name: other.name, shared, weight };
      })
      .filter(({ shared }) => shared.length)
      .sort((a, b) => b.weight - a.weight || a.name.localeCompare(b.name))
      .map(({ name: id, shared }) => ({ name: id, shared })),
  ]),
);

export type Pair = readonly [string, string];
/** Two lines per project, to its closest relatives: enough to see the web without covering it. */
export const web: Pair[] = [
  ...new Map(
    planets.flatMap(({ name }) =>
      (kin.get(name) ?? []).slice(0, 2).map((near): [string, Pair] => {
        const [a = name, b = near.name] = [name, near.name].sort();
        return [`${a}/${b}`, [a, b]];
      }),
    ),
  ).values(),
];

export const positionOf = ({ orbit, angle }: Planet, seconds: number) => {
  const { radius, turn } = ORBITS[orbit] ?? { radius: 0, turn: 1 };
  const at = angle + (seconds / turn) * Math.PI * 2;
  return { x: Math.cos(at) * radius, y: Math.sin(at) * radius * TILT };
};
