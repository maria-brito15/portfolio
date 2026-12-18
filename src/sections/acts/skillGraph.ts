import { skillGroups, skillProjects } from '../../content/skills';

/** Every project, in the order the content lists them (most relevant first). */
export const graphProjects = Object.keys(skillProjects);

export interface GraphLink {
  project: string;
  skill: string;
  color: string;
}

const colorOf = new Map(
  skillGroups.flatMap(({ skills, color }) => skills.map((skill) => [skill, color] as const)),
);

export const graphLinks: GraphLink[] = Object.entries(skillProjects).flatMap(([project, skills]) =>
  skills.map((skill) => ({ project, skill, color: colorOf.get(skill) ?? '#EDE8DF' })),
);

/** The chosen node and everything it is linked to. */
export function relatedTo(id: string) {
  const lit = new Set([id]);
  for (const { project, skill } of graphLinks) {
    if (project === id) lit.add(skill);
    if (skill === id) lit.add(project);
  }
  return lit;
}

export interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/**
 * A soft curve from a project to a skill. Side by side they meet at their facing edges; stacked
 * (narrow screens) the curve leaves from the bottom or top instead.
 */
export function wire(from: Box, to: Box) {
  const fromX = (from.left + from.right) / 2;
  const toX = (to.left + to.right) / 2;
  const sideBySide = to.right < from.left || to.left > from.right;
  if (sideBySide) {
    const rightward = toX > fromX;
    const x1 = rightward ? from.right : from.left;
    const x2 = rightward ? to.left : to.right;
    const y1 = (from.top + from.bottom) / 2;
    const y2 = (to.top + to.bottom) / 2;
    const bend = (x2 - x1) / 2;
    return `M${x1} ${y1}C${x1 + bend} ${y1} ${x2 - bend} ${y2} ${x2} ${y2}`;
  }
  const downward = to.top > from.bottom;
  const y1 = downward ? from.bottom : from.top;
  const y2 = downward ? to.top : to.bottom;
  const bend = (y2 - y1) / 2;
  return `M${fromX} ${y1}C${fromX} ${y1 + bend} ${toX} ${y2 - bend} ${toX} ${y2}`;
}
