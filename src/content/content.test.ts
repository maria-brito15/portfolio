import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import * as z from 'zod';
import { acts } from './acts';
import { books, reading } from './books';
import { cases } from './cases';
import { discovery } from './discovery';
import { faqs } from './faqs';
import { films } from './films';
import facts from './facts.json';
import github from './github.json';
import { hire } from './hire';
import { nameOf } from './names';
import { problems } from './problems';
import { profile } from './profile';
import { featured } from './projects';
import { coverOf, repertoire } from './repertoire';
import { skillGroups, skillProjects } from './skills';
import { walkthroughs } from './walkthroughs';

const words = z
  .string()
  .refine((text) => text.trim() !== '' && text === text.trim(), 'empty or padded');
const text = z.strictObject({ pt: words, en: words });
const texts = z.array(text).min(1);
const color = z.string().regex(/^#[0-9A-F]{6}$/i);
const https = z.url({ protocol: /^https$/ });
/** "2026" or "2025–2026" */
const year = z.string().regex(/^20\d\d(–20\d\d)?$/);
const day = z.iso.date();
const count = z.number().int().nonnegative();

const projectSchema = z.strictObject({
  id: z.string().regex(/^[a-z]+$/),
  name: words,
  kind: text,
  title: text.optional(),
  line: text,
  part: text,
  stack: z.array(words).min(1),
  year,
  repo: https.optional(),
  private: z.boolean().optional(),
  lead: z.boolean().optional(),
  active: z.boolean().optional(),
  links: z.array(z.strictObject({ label: words, href: https })).optional(),
  color,
  alt: text,
  plan: text,
});
const scene = { title: text, text: texts };
const filmSchema = z.strictObject({
  context: z.strictObject(scene),
  problem: z.strictObject(scene),
  reason: z.strictObject(scene),
  turn: z.strictObject(scene),
  product: z.strictObject({
    ...scene,
    steps: z.array(z.strictObject({ name: text, text })).min(1),
  }),
  evolution: z.strictObject({
    ...scene,
    takes: z.array(z.strictObject({ when: text, text, tech: text })).min(1),
  }),
  next: z.strictObject(scene),
});
const block = z.discriminatedUnion('kind', [
  z.strictObject({ kind: z.enum(['user', 'app', 'done']), text }),
  z.strictObject({ kind: z.literal('options'), items: texts, pick: count }),
  z.strictObject({ kind: z.literal('card'), title: text, text, tag: text.optional() }),
]);
const walkSchema = z.strictObject({
  role: text,
  unreleased: z.boolean().optional(),
  steps: z
    .array(z.strictObject({ tell: text, blocks: z.array(block).min(1), action: text.optional() }))
    .min(4),
});
const discoverySchema = z.strictObject({
  intro: text,
  who: z.array(z.strictObject({ name: text, needs: text })).min(1),
  inspirations: z
    .array(z.strictObject({ name: words, href: https.optional(), took: text }))
    .optional(),
  focus: text,
  edges: z
    .array(
      z.strictObject({
        pain: text,
        source: z.strictObject({ label: text, href: https }).optional(),
        answer: text,
        state: z.enum(['works', 'coded', 'rule', 'next']),
      }),
    )
    .min(3),
  note: text.optional(),
});
const caseSchema = z.strictObject({
  role: text,
  team: text.optional(),
  summary: text,
  constraints: texts,
  decisions: z.array(z.strictObject({ what: text, why: text, instead: text.optional() })).min(1),
  code: z
    .strictObject({
      title: text,
      note: text,
      file: words,
      url: https,
      snippet: z.object({ html: words, text: z.string().min(1) }),
    })
    .optional(),
  results: z.array(z.strictObject({ value: words, label: text })).optional(),
  status: texts,
  // Empty until Duda writes them: the section stays hidden.
  lessons: z.array(text),
});
const pieceSchema = z.strictObject({
  name: words,
  line: text,
  stack: z.array(words).min(1),
  year,
  repo: https.optional(),
  live: https.optional(),
  active: z.boolean().optional(),
  caseId: z.enum(featured.map(({ id }) => id)).optional(),
  cover: words.optional(),
});
const bookSchema = z.strictObject({
  id: words,
  title: text,
  subtitle: text.optional(),
  author: words,
  shelf: z.enum(Object.keys(reading.shelves)),
  state: z.enum(reading.states.map(({ id }) => id)),
  synopsis: text,
  note: text.optional(),
});

/** Says which entry and which field is wrong, not only that something is. */
const check = (schema: z.ZodType, value: unknown) => {
  const { error } = schema.safeParse(value);
  expect(error ? z.prettifyError(error) : 'ok').toBe('ok');
};
const unique = (ids: string[]) => {
  expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
};
const pieces = repertoire.flatMap((group) => group.pieces);

describe('every entry is complete, in both languages', () => {
  it.each(featured.map((project) => [project.id, project] as const))('project %s', (_, project) => {
    check(projectSchema, project);
  });
  it.each(featured.map(({ id }) => id))('problem, walkthrough and questions of %s', (id) => {
    expect(z.strictObject({ because: text, solves: text }).safeParse(problems[id]).success).toBe(
      true,
    );
    const walk = walkthroughs[id];
    expect(walkSchema.safeParse(walk).error?.issues).toBeUndefined();
    // Every step but the last has a way forward, and every choice points at a real option.
    expect(walk?.steps.map(({ action }) => Boolean(action))).toEqual(
      walk?.steps.map((_, i) => i < walk.steps.length - 1),
    );
    for (const piece of walk?.steps.flatMap(({ blocks }) => blocks) ?? [])
      if (piece.kind === 'options') expect(piece.items[piece.pick]).toBeDefined();
    expect(
      z
        .array(z.strictObject({ ask: text, answer: text }))
        .min(5)
        .safeParse(faqs[id]).error?.issues,
    ).toBeUndefined();
    for (const beat of Object.keys(filmSchema.shape))
      expect(existsSync(`public/images/work/${id}-scene-${beat}.webp`), beat).toBe(true);
  });
  it.each(Object.entries(discovery))('what %s does differently', (id, found) => {
    check(discoverySchema, found);
    expect(featured.map((project) => project.id)).toContain(id);
  });
  it.each(pieces.map((piece) => [piece.name, piece] as const))('%s has a cover', (_, piece) => {
    expect(existsSync(`public/images/work/${coverOf(piece)}.webp`)).toBe(true);
  });
  it.each(Object.entries(films))('film %s', (_, film) => {
    expect(filmSchema.safeParse(film).error?.issues).toBeUndefined();
  });
  it.each(Object.entries(cases))('case study %s', (_, study) => {
    check(caseSchema, study);
  });
  it.each(pieces.map((piece) => [piece.name, piece] as const))('repertoire: %s', (_, piece) => {
    check(pieceSchema, piece);
  });
  it.each(books.map((book) => [book.id, book] as const))('book %s', (_, book) => {
    check(bookSchema, book);
  });
  it('groups, skills and acts', () => {
    check(z.array(z.looseObject({ id: words, title: text, color })).min(1), repertoire);
    check(
      z.array(z.strictObject({ id: words, title: text, color, skills: z.array(words).min(1) })),
      skillGroups,
    );
    check(z.record(words, z.array(words).min(1)), skillProjects);
    check(z.array(z.strictObject({ id: words, name: text })), acts);
  });
});

describe('entries agree with each other', () => {
  it('have no repeated ids', () => {
    unique(featured.map(({ id }) => id));
    unique(repertoire.map(({ id }) => id));
    unique(pieces.map(({ name }) => name));
    unique(books.map(({ id }) => id));
    unique(acts.map(({ id }) => id));
  });
  it('each project has its case study, and the other way round', () => {
    expect(Object.keys(cases).sort()).toEqual(featured.map(({ id }) => id).sort());
    expect(Object.keys(films).sort()).toEqual(featured.map(({ id }) => id).sort());
  });
  it('each reason to hire points at a project with a page', () => {
    for (const { project } of hire.yes.points)
      expect(featured.map(({ id }) => id)).toContain(project.id);
  });
});

describe('pictures exist', () => {
  it.each(featured.map(({ id }) => id))('%s', (id) => {
    for (const file of [
      `images/work/${id}.webp`,
      `images/work/${id}-blueprint.webp`,
      `images/work/${id}-blueprint-pt.webp`,
      `og/pt-${id}.jpg`,
      `og/en-${id}.jpg`,
    ])
      expect(existsSync(`public/${file}`), file).toBe(true);
  });
  it('covers in the repertoire', () => {
    for (const { cover } of pieces)
      if (cover) expect(existsSync(`public/images/work/${cover}.webp`), cover).toBe(true);
  });
});

it('page titles fit a search result', () => {
  for (const { name, title, kind } of featured)
    for (const lang of ['pt', 'en'] as const) {
      const full = `${lang === 'pt' ? nameOf(name) : name}: ${(title ?? kind)[lang]} · Duda Brito`;
      expect(full.length, full).toBeLessThanOrEqual(60);
    }
});

it('the numbers read from GitHub have the shape the page expects', () => {
  check(
    z.looseObject({
      checked: day,
      at: z.iso.datetime(),
      values: z.record(words, count),
      updated: z.record(words, day),
      down: z.array(z.string()),
    }),
    facts,
  );
  check(
    z.looseObject({
      checked: day,
      at: z.iso.datetime(),
      since: day,
      year: z.object({
        contributions: count,
        months: z
          .array(z.object({ month: z.string().regex(/^20\d\d-(0[1-9]|1[0-2])$/), count }))
          .length(12),
      }),
      languages: z
        .array(z.object({ name: words, color, share: z.number().min(0).max(100) }))
        .min(1),
    }),
    github,
  );
});

it('public addresses are real addresses', () => {
  check(z.email(), profile.email);
  check(https, profile.github);
  check(https, profile.linkedin);
  expect(readFileSync('src/content/profile.ts', 'utf8')).not.toContain('localhost');
});
