import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { POCKET } from '../lib/pocket';
import { media } from './stagecraft';

/** Every `@media` condition of a sheet, on one line each. */
const conditions = (file: string) =>
  [
    ...readFileSync(`src/sections/acts/${file}`, 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .matchAll(/@media\s+([^{]+)\{/g),
  ].map(([, query = '']) => query.replace(/\s+/g, ' ').trim());

test('the held scenes are laid out for exactly the screens that hold them', () => {
  const held = conditions('styles/held.css');
  expect(held).toContain(media.wide);
  expect(held).toContain(media.narrow);
});

test('the pocket edition starts at one width everywhere', () => {
  expect(conditions('pocket.css')).toContain(POCKET);
  expect(media.pocket).toBe(`${POCKET} and ${media.motion}`);
});
