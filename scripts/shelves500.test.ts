import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { RegistryEntry } from '../src/content/registry';
import { BooksSchema } from '../src/content/schema/book';
import { FilmsSchema } from '../src/content/schema/film';
import { reportLines, validateAll } from './contentValidator';
import {
  FIXTURE_COUNT,
  FIXTURE_MARK,
  books500,
  films500,
  makeBooks500,
  makeFilms500,
} from './fixtures/shelves500';

// Spec 008, T1.4 (TD-014, parte 1): a fixture de 500 + 500 passa nos schemas e `validateAll` sobre
// ela leva no máximo 5 s (3 rodadas, pior valor registrado no evidence.md).
const LIMIT_MS = 5000;
const ROOT = resolve(__dirname, '..');
const PUBLIC_DIR = resolve(ROOT, 'public');

const fixtureRegistry: RegistryEntry[] = [
  { file: 'scripts/fixtures/shelves500.ts#films', schema: FilmsSchema, data: films500 },
  { file: 'scripts/fixtures/shelves500.ts#books', schema: BooksSchema, data: books500 },
];

const share = (n: number) => n / FIXTURE_COUNT;

describe('fixture de 500 filmes e 500 livros', () => {
  it('tem 500 de cada, todo título com o texto-marca', () => {
    expect(films500.itens).toHaveLength(FIXTURE_COUNT);
    expect(books500.itens).toHaveLength(FIXTURE_COUNT);
    for (const item of [...films500.itens, ...books500.itens]) {
      expect(item.titulo).toContain(FIXTURE_MARK);
    }
  });

  it('é determinística: duas gerações dão o mesmo dado', () => {
    expect(makeFilms500()).toEqual(films500);
    expect(makeBooks500()).toEqual(books500);
  });

  it('tem a forma pedida: 10 anos, ~30% com resenha, ~20% sem nota, ~10% sem data, 3 lendo', () => {
    const films = films500.itens;
    const years = new Set(films.map((f) => f.ano));
    const withReview = films.filter((f) => f.resenha).length;
    const noRating = films.filter((f) => f.nota === undefined).length;
    const noDate = films.filter((f) => f.assistidoEm === undefined).length;
    const noMonth = films.filter((f) => f.assistidoEm && f.assistidoEm.month === undefined).length;

    expect(years.size).toBe(10);
    expect(share(withReview)).toBeGreaterThan(0.2);
    expect(share(withReview)).toBeLessThan(0.4);
    expect(share(noRating)).toBeGreaterThan(0.1);
    expect(share(noRating)).toBeLessThan(0.3);
    expect(share(noDate)).toBeGreaterThan(0.04);
    expect(share(noDate)).toBeLessThan(0.16);
    expect(noMonth).toBeGreaterThan(0);
    expect(books500.itens.filter((b) => b.estado === 'lendo')).toHaveLength(3);
    for (const f of films) {
      if (f.resenha) expect(f.resenha.pt.length).toBeGreaterThanOrEqual(400);
    }
  });

  it('passa no schema, sem nenhum problema', () => {
    const problems = validateAll(fixtureRegistry, { publicDir: PUBLIC_DIR });

    expect(reportLines(problems)).toEqual([]);
  });

  it(`validateAll sobre a fixture leva no máximo ${LIMIT_MS / 1000} s (3 rodadas)`, () => {
    const runs: number[] = [];

    for (let round = 0; round < 3; round += 1) {
      const start = performance.now();
      const problems = validateAll(fixtureRegistry, { publicDir: PUBLIC_DIR });

      runs.push(performance.now() - start);
      expect(problems).toEqual([]);
    }

    const worst = Math.max(...runs);

    // O pior valor fica no log para o evidence.md.
    console.info(
      `validateAll 500+500: rodadas ${runs.map((r) => `${Math.round(r)} ms`).join(', ')}; pior ${Math.round(worst)} ms`,
    );
    expect(worst).toBeLessThanOrEqual(LIMIT_MS);
  });

  it('o registry publicado não importa de scripts/', () => {
    const source = readFileSync(resolve(ROOT, 'src/content/registry.ts'), 'utf8');

    expect(source).not.toMatch(/from\s+['"][^'"]*scripts\//);
    expect(source).not.toContain('shelves500');
  });
});
