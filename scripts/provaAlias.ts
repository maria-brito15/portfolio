// Build de prova da 008 (T6.1, TD-014): só em `vite build --mode prova` o conteúdo de filmes e livros
// é trocado pela fixture de 500 (scripts/fixtures/shelves500.ts), para `dist-prova/`. O build
// publicado nunca usa estas funções, e `scripts/checkDist.mjs` recusa o texto-marca em `dist/`.
import { fileURLToPath } from 'node:url';
import type { AliasOptions } from 'vite';
import type { RegistryEntry } from '../src/content/registry';
import { books500, films500 } from './fixtures/shelves500';

const FILMS_FIXTURE = fileURLToPath(new URL('./fixtures/provaFilms.ts', import.meta.url));
const BOOKS_FIXTURE = fileURLToPath(new URL('./fixtures/provaBooks.ts', import.meta.url));

/** Alias do Vite (build principal e build de servidor aninhado do pré-render): só no modo prova. */
export function provaAlias(prova: boolean): Exclude<AliasOptions, undefined> {
  if (!prova) return [];

  return [
    { find: /^(?:.*\/)?films\.content$/, replacement: FILMS_FIXTURE },
    { find: /^(?:.*\/)?books\.content$/, replacement: BOOKS_FIXTURE },
  ];
}

/**
 * Registro que o `contentGuard` valida no build de prova: o publicado, com as duas prateleiras
 * trocadas pela fixture (o `vite.config.ts` roda em Node e não passa pelo alias).
 */
export function provaRegistry(registry: readonly RegistryEntry[]): RegistryEntry[] {
  return registry.map((entry) => {
    if (entry.file === 'src/content/films.content.ts') return { ...entry, data: films500 };
    if (entry.file === 'src/content/books.content.ts') return { ...entry, data: books500 };

    return entry;
  });
}
