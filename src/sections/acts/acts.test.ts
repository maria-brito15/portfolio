import { expect, test } from 'vitest';
import { featured } from '../../content/projects';
import { repertoire } from '../../content/repertoire';
import { projectsUsing, skillGroups, skillProjects } from '../../content/skills';
import { mailto, validate } from './contactForm';
import { buildGraph, createSimulation, roomFor, scatter, tidy } from './skillGraph';
import { stagePaths } from './stagePaths';

test('every skill a project claims exists in a group', () => {
  const known = new Set(skillGroups.flatMap(({ skills }) => skills));
  expect(
    Object.values(skillProjects)
      .flat()
      .filter((skill) => !known.has(skill)),
  ).toEqual([]);
  expect(projectsUsing('PHP')).toEqual(['Water Reminder']);
  const names = repertoire.flatMap(({ pieces }) => pieces.map(({ name }) => name));
  expect(new Set(names).size).toBe(names.length);
  for (const { id, name } of featured) if (id !== 'sites') expect(names).toContain(name);
});

test.each([860, 944, 1200, 1360, 1840])(
  'graph labels settle inside a frame %i wide without covering each other',
  (width) => {
    const graph = buildGraph();
    const height = Math.max(700, roomFor(graph.nodes, width));
    scatter(graph.nodes, width, height);
    const simulation = createSimulation(graph, width, height);
    simulation.tick(300);
    tidy(simulation);
    for (const a of graph.nodes) {
      expect(Math.abs((a.x ?? 0) - width / 2) + a.w / 2).toBeLessThanOrEqual(width / 2);
      for (const b of graph.nodes) {
        if (a === b) continue;
        const apartX = Math.abs((a.x ?? 0) - (b.x ?? 0)) - (a.w + b.w) / 2;
        const apartY = Math.abs((a.y ?? 0) - (b.y ?? 0)) - (a.h + b.h) / 2;
        expect(Math.max(apartX, apartY), `${a.id} / ${b.id}`).toBeGreaterThan(-2);
      }
    }
  },
);

test('every pipeline drawing has seven strokes, so each line has a partner to morph into', () => {
  for (const path of Object.values(stagePaths)) expect(path.match(/M/g)).toHaveLength(7);
});

test('the contact form explains what is wrong and builds a safe mailto', () => {
  const bad = validate({ name: ' ', email: 'nope', message: 'short' });
  expect(Object.keys(bad.errors)).toEqual(['name', 'email', 'message']);
  const good = validate({ name: ' Ana ', email: 'ana@example.com', message: 'Hello there & hi?' });
  expect(good.data?.name).toBe('Ana');
  expect(good.data && mailto(good.data)).toContain('Hello%20there%20%26%20hi%3F');
});
