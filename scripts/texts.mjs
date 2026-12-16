// The sentences about a project, wherever they live in src/content, numbered so that a draft can
// point at one. Only words can change through here: links, ids and code are never numbered.
import { readFileSync } from 'node:fs';

const FIXED = /^\s*(id|caseId|repo|live|cover|color|href|url|file|year|name|stack)\b.*:/;
const LITERAL = /'((?:[^'\\\n]|\\.)*)'/g;

const between = (source, start, open, close) => {
  const at = source.indexOf(start);
  if (at < 0) return null;
  const from = source.lastIndexOf(open, at);
  const to = source.indexOf(close, at);
  return from < 0 || to < 0 ? null : [from, to + close.length];
};

const places = ({ name, caseId }) => [
  ['src/content/repertoire.ts', `\n        name: '${name}',`, '\n      {', '\n      },'],
  ...(caseId
    ? [
        ['src/content/projects.ts', `\n    id: '${caseId}',`, '\n  {', '\n  },'],
        ['src/content/cases.ts', `\n  ${caseId}: {`, `\n  ${caseId}: {`, '\n  },'],
      ]
    : []),
];

/** Duda's own words (role, team, lessons) are not up for drafting. */
const personal = (block) =>
  [
    ...block.matchAll(
      /\n( {4})(role|team|lessons): [[{][^\n]*(?:\n {5,}[^\n]*)*(?:\n {4}[\]}],)?/g,
    ),
  ].map(({ index, 0: text }) => [index, index + text.length]);

/** @returns {{ id: string, file: string, start: number, end: number, text: string }[]} */
export function textsOf(piece) {
  return places(piece).flatMap(([file, ...marks]) => {
    const source = readFileSync(file, 'utf8');
    const range = between(source, ...marks);
    if (!range) return [];
    const block = source.slice(...range);
    const own = personal(block);
    return [...block.matchAll(LITERAL)].flatMap(({ index, 0: literal, 1: text }, i) => {
      const line = block.slice(block.lastIndexOf('\n', index) + 1, block.indexOf('\n', index));
      if (FIXED.test(line) || own.some(([a, b]) => index >= a && index < b)) return [];
      const start = range[0] + index;
      return [
        {
          id: `${file.match(/(\w+)\.ts/)[1]}-${i}`,
          file,
          start,
          end: start + literal.length,
          text,
        },
      ];
    });
  });
}

/** The same source a person would read, with the number in front of each sentence. */
export function numbered(piece) {
  const texts = textsOf(piece);
  return [...new Set(texts.map(({ file }) => file))]
    .map((file) => {
      const source = readFileSync(file, 'utf8');
      const here = texts.filter((text) => text.file === file);
      let at = source.lastIndexOf('\n', here[0].start);
      let out = '';
      for (const { id, start, end } of here) {
        out += `${source.slice(at, start)}[${id}] ${source.slice(start, end)}`;
        at = end;
      }
      return `--- ${file}\n${out}`;
    })
    .join('\n\n');
}

/** A draft is plain text: it always lands inside one quoted string. */
export const literal = (text) =>
  `'${text.replace(/\s+/g, ' ').trim().replace(/\\/g, '\\\\').replace(/'/g, '’')}'`;
