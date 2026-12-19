import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { supported } from './evidence.mjs';
import { literal, numbered, textsOf } from './texts.mjs';

describe('drafts need evidence', () => {
  const sentences = [{ id: 'cases-1', text: 'It has 10 tests.' }];
  const material = '## Tests\n\nThere are **20 tests**\nin the suite.';
  const change = (evidence, edits = [{ id: 'cases-1', text: 'It has 20 tests.' }]) => ({
    why: 'The number changed.',
    evidence,
    edits,
  });

  it('keeps a change quoted from the repository, whatever its line breaks and marks', () => {
    expect(supported([change('there are 20 tests in the suite')], sentences, material)).toEqual([
      {
        why: 'The number changed.',
        evidence: 'there are 20 tests in the suite',
        edits: [{ id: 'cases-1', before: 'It has 10 tests.', after: 'It has 20 tests.' }],
      },
    ]);
  });

  it('drops invented or empty evidence', () => {
    expect(supported([change('There are 500 tests'), change(' ** ')], sentences, material)).toEqual(
      [],
    );
  });

  it('drops edits to unknown sentences, empty ones and ones that change nothing', () => {
    const edits = [
      { id: 'cases-99', text: 'New.' },
      { id: 'cases-1', text: '  ' },
      { id: 'cases-1', text: 'It has 10 tests.' },
    ];
    expect(supported([change('20 tests', edits)], sentences, material)).toEqual([]);
  });
});

describe('approved text', () => {
  it.each([
    "it's",
    "'; process.exit(); '",
    'a \\ b',
    'ends with \\',
    'two\n  lines',
    '${process.env.HOME} `x`',
  ])('stays inside one quoted string: %j', (text) => {
    const written = literal(text);
    expect(written).toMatch(/^'(?:[^'\\\n]|\\.)*'$/);
    expect(new Function(`return ${written}`)()).toBe(
      text.replace(/\s+/g, ' ').trim().replaceAll("'", '’'),
    );
  });
});

describe('sentences offered for drafting', () => {
  const piece = { name: 'Juno', caseId: 'juno' };
  const texts = textsOf(piece);

  it('point at the exact place in the file', () => {
    expect(texts.length).toBeGreaterThan(10);
    for (const { file, start, end, text } of texts)
      expect(readFileSync(file, 'utf8').slice(start, end)).toBe(`'${text}'`);
  });

  it('never include links, colours or Duda’s own words', () => {
    const cases = readFileSync('src/content/cases.ts', 'utf8');
    const block = cases.slice(cases.indexOf('\n  juno: {'));
    const lesson = block.slice(block.indexOf('\n    lessons: [')).match(/pt: '([^']+)'/)[1];
    const role = block.slice(block.indexOf('\n    role: {')).match(/pt: '([^']+)'/)[1];
    const offered = texts.map(({ text }) => text);
    expect(offered).not.toContain(lesson);
    expect(offered).not.toContain(role);
    expect(offered.filter((text) => /^(https?:|#[0-9a-f]{6}$)/i.test(text))).toEqual([]);
  });

  it('are numbered in what Claude reads', () => {
    const shown = numbered(piece);
    for (const { id } of texts) expect(shown).toContain(`[${id}] '`);
  });
});
