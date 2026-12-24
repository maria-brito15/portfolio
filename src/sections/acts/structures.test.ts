import { expect, test } from 'vitest';
import { kin, planets, web } from './solar';
import { skillGroups, skillProjects } from '../../content/skills';
import {
  bucketOf,
  buildTable,
  buildTrie,
  descend,
  extractMax,
  hashCode,
  heapify,
  wordsUnder,
} from './structures';

const skills = skillGroups.flatMap((group) => group.skills);

test('every project has its place in the solar system, and relatives go both ways', () => {
  expect(planets.map(({ name }) => name)).toEqual(Object.keys(skillProjects));
  expect(planets.filter(({ orbit }) => orbit === 0).map(({ name }) => name)).toEqual([
    'Juno',
    'Sammy',
    'Rabisco',
    'EcoShop',
  ]);
  for (const [name, all] of kin)
    for (const { name: other, shared } of all) {
      expect(shared.length).toBeGreaterThan(0);
      expect(kin.get(other)?.map((back) => back.name)).toContain(name);
    }
  expect(kin.get('SafeDoor')?.[0]?.name).toBe('Memory Game');
  for (const [a, b] of web) expect(kin.get(a)?.map(({ name }) => name)).toContain(b);
});

test('the heap keeps every parent above its children and empties in order', () => {
  const items = [3, 9, 1, 9, 4, 7, 2, 8].map((weight, i) => ({ name: `n${i}`, weight }));
  let heap = heapify(items);
  heap.forEach(({ weight }, i) => {
    for (const child of [heap[2 * i + 1], heap[2 * i + 2]])
      if (child) expect(weight).toBeGreaterThanOrEqual(child.weight);
  });
  const out: number[] = [];
  while (heap.length) {
    const { max, rest } = extractMax(heap);
    if (max) out.push(max.weight);
    heap = rest;
  }
  expect(out).toEqual([9, 9, 8, 7, 4, 3, 2, 1]);
  expect(extractMax([])).toEqual({ max: undefined, rest: [] });
});

test('the trie finds every word by any beginning, and nothing else', () => {
  const trie = buildTrie(skills);
  expect(wordsUnder(trie).sort()).toEqual([...skills].sort());
  const java = descend(trie, 'JAVA');
  expect(java && wordsUnder(java).sort()).toEqual(['Java', 'JavaScript']);
  expect(descend(trie, 'cobol')).toBeUndefined();
});

test('the hash is the one Java uses, and every key is in its bucket', () => {
  expect(hashCode('Java')).toBe(2301506);
  const table = buildTable(skills);
  expect(table.flat()).toHaveLength(skills.length);
  for (const skill of skills) expect(table[bucketOf(skill)]).toContain(skill);
});
