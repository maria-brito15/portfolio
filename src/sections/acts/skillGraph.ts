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
