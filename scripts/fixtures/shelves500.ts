// Fixture de medição da spec 008 (T1.4, TD-014): 500 filmes e 500 livros, determinística (semente
// fixa, nenhum `Math.random`, nenhum relógio). É dado de EXEMPLO para medir escala, não conteúdo da
// Duda: todo título leva o texto-marca `FIXTURE-500`, e `scripts/checkDist.mjs` (T6.1) recusa esse
// texto em `dist/`. Fica fora de `src/content/` e fora do `registry` publicado.
import type { ContentBook, ContentBookShelf } from '../../src/content/schema/book';
import type { ContentFilm, ContentFilmShelf } from '../../src/content/schema/film';

export const FIXTURE_MARK = 'FIXTURE-500';
export const FIXTURE_COUNT = 500;

const FIRST_YEAR = 2015; // 10 anos: 2015 a 2024
const YEARS = 10;
const EDITED_ON = '2026-01-01';
const TONES = ['peach', 'lilac', 'mint', 'lemon', 'sky', 'pink'] as const;

/** mulberry32: gerador pequeno e estável a partir de uma semente inteira. */
function makeRandom(seed: number) {
  let state = seed >>> 0;

  return (): number => {
    state = (state + 0x6d2b79f5) >>> 0;

    let t = state;

    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);

    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pad = (n: number) => String(n).padStart(4, '0');

/** Texto de cerca de 400 caracteres (abaixo do limite de 600), sem palavra de marcador. */
function reviewText(lang: 'pt' | 'en', n: number): string {
  const unit =
    lang === 'pt'
      ? `Texto de medição ${FIXTURE_MARK} número ${n}, gerado só para testar a escala da página. `
      : `Measurement text ${FIXTURE_MARK} number ${n}, generated only to test the page at scale. `;
  let text = '';

  while (text.length < 400) text += unit;

  return text.trim();
}

interface Shape {
  year: number;
  month?: number;
  hasDate: boolean;
  hasRating: boolean;
  rating: number;
  hasReview: boolean;
}

function shapeOf(random: () => number, index: number): Shape {
  const hasDate = random() >= 0.1; // ~10% sem data
  const monthKnown = random() >= 0.25; // alguns sem mês

  return {
    year: FIRST_YEAR + (index % YEARS),
    month: monthKnown ? 1 + Math.floor(random() * 12) : undefined,
    hasDate,
    hasRating: random() >= 0.2, // ~20% sem nota
    rating: (1 + Math.floor(random() * 10)) / 2, // 0,5 a 5 em passos de 0,5
    hasReview: random() < 0.3, // ~30% com resenha
  };
}

function dateOf(shape: Shape) {
  return shape.month === undefined
    ? { year: shape.year }
    : { year: shape.year, month: shape.month };
}

export function makeFilms500(): ContentFilmShelf {
  const random = makeRandom(500_001);
  const itens: ContentFilm[] = [];

  for (let i = 0; i < FIXTURE_COUNT; i += 1) {
    const shape = shapeOf(random, i);
    const film: ContentFilm = {
      slug: `fixture-500-filme-${pad(i + 1)}`,
      titulo: `${FIXTURE_MARK} Filme ${pad(i + 1)}`,
      ano: shape.year,
      editadoEm: EDITED_ON,
    };

    if (shape.hasDate) film.assistidoEm = dateOf(shape);
    if (shape.hasRating) film.nota = shape.rating;
    if (shape.hasReview) {
      film.resenha = { pt: reviewText('pt', i + 1), en: reviewText('en', i + 1) };
    }
    if (i % 4 === 0) film.tom = TONES[i % TONES.length];
    itens.push(film);
  }

  return { historicoCompleto: false, itens };
}

export function makeBooks500(): ContentBookShelf {
  const random = makeRandom(500_002);
  const itens: ContentBook[] = [];
  const READING = new Set([0, 1, 2]); // 3 livros `lendo`

  for (let i = 0; i < FIXTURE_COUNT; i += 1) {
    const shape = shapeOf(random, i);
    const base = {
      slug: `fixture-500-livro-${pad(i + 1)}`,
      titulo: `${FIXTURE_MARK} Livro ${pad(i + 1)}`,
      autores: [`${FIXTURE_MARK} Autor ${pad((i % 50) + 1)}`],
      editadoEm: EDITED_ON,
    };
    let book: ContentBook;

    if (READING.has(i)) {
      book = { ...base, estado: 'lendo', iniciadoEm: { year: 2026, month: 1 + i } };
    } else if (i % 25 === 3) {
      book = { ...base, estado: 'quero-ler' }; // sem data e sem nota, como o schema exige
    } else {
      book = { ...base, estado: i % 25 === 4 ? 'abandonado' : 'lido' };
      if (shape.hasDate) book.lidoEm = dateOf(shape);
      if (shape.hasRating) book.nota = shape.rating;
    }

    if (shape.hasReview && book.estado !== 'quero-ler') {
      book.resenha = { pt: reviewText('pt', i + 1), en: reviewText('en', i + 1) };
    }
    itens.push(book);
  }

  return { historicoCompleto: false, itens };
}

export const films500: ContentFilmShelf = makeFilms500();
export const books500: ContentBookShelf = makeBooks500();
