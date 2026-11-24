import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { books500, films500, FIXTURE_COUNT } from './fixtures/shelves500';

// Spec 008, T6.2 (FR-014, FR-015, V-12): o HTML pre-renderizado de `dist-prova/` mostra a lista de
// 500 itens sem JavaScript. A contagem e estrutural (um `<li class="pe-row">` por item), nao um
// `grep -c` de FIXTURE-500 (a marca tambem esta em titulos e resenhas, e o HTML e uma linha so).
// Le `dist-prova/`; so o constroi (`vite build --mode prova`) se faltar.
const ROOT = resolve(__dirname, '..');
const DIST = resolve(ROOT, 'dist-prova');

const pages = [
  { name: 'filmes PT', file: 'pessoal/filmes.html', lang: 'pt-BR', shelf: films500 },
  { name: 'livros PT', file: 'pessoal/livros.html', lang: 'pt-BR', shelf: books500 },
  { name: 'films EN', file: 'en/personal/films.html', lang: 'en', shelf: films500 },
  { name: 'books EN', file: 'en/personal/books.html', lang: 'en', shelf: books500 },
] as const;

const count = (html: string, re: RegExp) => (html.match(re) ?? []).length;
const withoutScripts = (html: string) => html.replace(/<script\b[\s\S]*?<\/script>/g, '');

beforeAll(() => {
  if (existsSync(resolve(DIST, pages[0].file))) return;

  const run = spawnSync(
    process.execPath,
    ['node_modules/vite/bin/vite.js', 'build', '--mode', 'prova'],
    {
      cwd: ROOT,
      stdio: 'ignore',
    },
  );

  if (run.status !== 0) throw new Error('vite build --mode prova falhou');
}, 150_000);

describe.each(pages)('HTML pre-renderizado de $name com 500 itens', ({ file, lang, shelf }) => {
  const itens = shelf.itens as ReadonlyArray<{
    titulo: string;
    resenha?: { pt: string; en: string };
    assistidoEm?: { year: number };
    lidoEm?: { year: number };
  }>;
  const loc = lang === 'en' ? 'en' : 'pt';
  const html = () => withoutScripts(readFileSync(resolve(DIST, file), 'utf8'));

  it('um elemento de linha por item (500), sem depender de script', () => {
    expect(count(html(), /<li class="pe-row"/g)).toBe(FIXTURE_COUNT);
  });

  it('todo titulo esta no HTML', () => {
    const h = html();

    for (const item of itens) expect(h).toContain(item.titulo);
  });

  it('as resenhas estao no HTML (uma por item que tem resenha)', () => {
    const h = html();
    const withReview = itens.filter((i) => i.resenha);

    expect(withReview.length).toBeGreaterThan(0);
    expect(count(h, /class="pe-row-text"/g)).toBe(withReview.length);
    for (const item of withReview) expect(h).toContain(item.resenha![loc]);
  });

  it('um <details> por ano com as linhas dentro; so o primeiro (mais recente) vem open', () => {
    const h = html();
    const groups = h.split('<details').slice(1);
    const opens = groups.map((g) => /^[^>]*\bopen/.test(g));
    const years = groups.map((g) => /<summary[^>]*>(\d{4}) /.exec(g)?.[1]);
    const numeric = years.filter(Boolean).map(Number);

    expect(groups.length).toBeGreaterThan(1);
    expect(opens[0]).toBe(true);
    expect(opens.filter(Boolean)).toHaveLength(1);
    expect(numeric[0]).toBe(Math.max(...numeric));
    for (const g of groups) expect(count(g, /<li class="pe-row"/g)).toBeGreaterThan(0);
    expect(groups.reduce((n, g) => n + count(g, /<li class="pe-row"/g), 0)).toBe(FIXTURE_COUNT);
  });

  it('<html lang> e hreflang corretos', () => {
    const raw = readFileSync(resolve(DIST, file), 'utf8');

    expect(raw).toContain(`<html lang="${lang}"`);
    expect(count(raw, /<link rel="alternate" hreflang="pt-BR" href="[^"]+"/g)).toBe(1);
    expect(count(raw, /<link rel="alternate" hreflang="en" href="[^"]+"/g)).toBe(1);
    expect(count(raw, /<link rel="alternate" hreflang="x-default" href="[^"]+"/g)).toBe(1);
  });
});
