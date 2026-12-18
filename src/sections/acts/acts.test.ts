import { expect, test } from 'vitest';
import { featured } from '../../content/projects';
import { repertoire } from '../../content/repertoire';
import { projectsUsing, skillGroups, skillProjects } from '../../content/skills';
import { LIMITS, mailto, validate } from './contactForm';
import { graphLinks, graphProjects, relatedTo, wire } from './skillGraph';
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

test('every skill on show is backed by at least one project, and every project by a skill', () => {
  const used = new Set(graphLinks.map(({ skill }) => skill));
  const unproven = skillGroups.flatMap(({ skills }) => skills).filter((skill) => !used.has(skill));
  expect(unproven).toEqual([]);
  for (const project of graphProjects) expect(skillProjects[project]?.length).toBeGreaterThan(0);
});

test('choosing a node lights it and exactly what it is linked to', () => {
  expect([...relatedTo('PHP')]).toEqual(['PHP', 'Water Reminder']);
  expect(relatedTo('XAVi')).toEqual(new Set(['XAVi', 'Java', 'JUnit']));
});

test('wires meet the facing edges side by side, and the near ends when stacked', () => {
  const project = { left: 400, top: 100, right: 520, bottom: 130 };
  expect(wire(project, { left: 700, top: 300, right: 760, bottom: 330 })).toMatch(
    /^M520 115C.* 700 315$/,
  );
  expect(wire(project, { left: 100, top: 0, right: 160, bottom: 30 })).toMatch(
    /^M400 115C.* 160 15$/,
  );
  expect(wire(project, { left: 420, top: 400, right: 480, bottom: 430 })).toMatch(
    /^M460 130C.* 450 400$/,
  );
});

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

test('the contact form refuses a message longer than its limit', () => {
  const message = 'a'.repeat(LIMITS.message + 1);
  const { errors } = validate({ name: 'Ana', email: 'ana@example.com', message });
  expect(errors.message).toMatch(/5[.,]000/);
});
