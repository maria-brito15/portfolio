import { z } from 'zod';
import { BookSchema, BooksSchema } from './book';
import { formatPath } from './errors';

const book = (extra: Record<string, unknown> = {}) => ({
  slug: 'um-livro',
  titulo: 'Um livro de teste',
  autores: ['Autora de Teste'],
  estado: 'lido',
  editadoEm: '2026-11-19',
  ...extra,
});
const shelf = (itens: unknown[]) => ({ historicoCompleto: false, itens });

function problems(schema: z.ZodType, value: unknown): string[] {
  const result = schema.safeParse(value);

  return result.success
    ? []
    : result.error.issues.map((i) => `${formatPath(i.path)}: ${i.message}`);
}

describe('livro: o que passa', () => {
  it('lido com datas, nota e resenha', () => {
    expect(
      problems(
        BookSchema,
        book({
          iniciadoEm: { year: 2026, month: 1 },
          lidoEm: { year: 2026, month: 3 },
          nota: 4,
          resenha: { pt: 'Texto.', en: 'Text.' },
        }),
      ),
    ).toEqual([]);
  });

  it('lendo com iniciadoEm', () => {
    expect(
      problems(BookSchema, book({ estado: 'lendo', iniciadoEm: { year: 2026, month: 11 } })),
    ).toEqual([]);
  });

  it('quero-ler sem data e sem nota', () => {
    expect(problems(BookSchema, book({ estado: 'quero-ler' }))).toEqual([]);
  });

  it('abandonado com as duas datas', () => {
    expect(
      problems(
        BookSchema,
        book({ estado: 'abandonado', iniciadoEm: { year: 2025 }, lidoEm: { year: 2026 } }),
      ),
    ).toEqual([]);
  });

  it('mesmo ano sem mês: ordem indeterminada não é erro (001, FR-013)', () => {
    expect(
      problems(BookSchema, book({ iniciadoEm: { year: 2026 }, lidoEm: { year: 2026, month: 2 } })),
    ).toEqual([]);
  });
});

describe('livro: regras cruzadas, com campo e motivo', () => {
  it('lendo sem iniciadoEm', () => {
    expect(problems(BookSchema, book({ estado: 'lendo' }))).toEqual([
      'iniciadoEm: obrigatório quando estado é "lendo"',
    ]);
  });

  it('a mensagem completa dentro da prateleira bate com o design', () => {
    const itens = [
      book({ slug: 'a' }),
      book({ slug: 'b' }),
      book({ slug: 'c' }),
      book({ slug: 'd', estado: 'lendo' }),
    ];

    expect(problems(BooksSchema, shelf(itens))).toEqual([
      'itens[3].iniciadoEm: obrigatório quando estado é "lendo"',
    ]);
  });

  it('quero-ler com nota, na forma do design', () => {
    expect(problems(BookSchema, book({ estado: 'quero-ler', nota: 4 }))).toEqual([
      'nota: livro "quero-ler" não tem nota',
    ]);
  });

  it('quero-ler com data (as duas)', () => {
    expect(
      problems(
        BookSchema,
        book({ estado: 'quero-ler', iniciadoEm: { year: 2026 }, lidoEm: { year: 2026 } }),
      ),
    ).toEqual([
      'iniciadoEm: livro "quero-ler" não tem data',
      'lidoEm: livro "quero-ler" não tem data',
    ]);
  });

  it('lendo com lidoEm', () => {
    expect(
      problems(
        BookSchema,
        book({ estado: 'lendo', iniciadoEm: { year: 2026 }, lidoEm: { year: 2026, month: 5 } }),
      ),
    ).toEqual(['lidoEm: livro "lendo" não tem data de término']);
  });

  it('lidoEm antes de iniciadoEm (ano)', () => {
    expect(
      problems(BookSchema, book({ iniciadoEm: { year: 2026 }, lidoEm: { year: 2025 } })),
    ).toEqual(['lidoEm: não pode ser antes de iniciadoEm']);
  });

  it('lidoEm antes de iniciadoEm (mês)', () => {
    expect(
      problems(
        BookSchema,
        book({ iniciadoEm: { year: 2026, month: 6 }, lidoEm: { year: 2026, month: 2 } }),
      ),
    ).toEqual(['lidoEm: não pode ser antes de iniciadoEm']);
  });
});

describe('livro: campos', () => {
  it('autores vazio', () => {
    expect(problems(BookSchema, book({ autores: [] }))).toEqual([
      'autores: precisa de pelo menos 1 autor',
    ]);
  });

  it('autor só com espaços', () => {
    expect(problems(BookSchema, book({ autores: ['Ok', '   '] }))).toEqual([
      'autores[1]: texto vazio (só espaços)',
    ]);
  });

  it('estado fora da lista', () => {
    expect(problems(BookSchema, book({ estado: 'lido-meio' }))).toEqual([
      'estado: estado fora da lista (lendo, lido, quero-ler, abandonado)',
    ]);
  });

  it('resenha com 601 caracteres', () => {
    expect(problems(BookSchema, book({ resenha: { pt: 'a'.repeat(601), en: 'ok' } }))).toEqual([
      'resenha.pt: resenha curta: 601 caracteres (máximo 600)',
    ]);
  });

  it('nota 4,3 e nota 0', () => {
    expect(problems(BookSchema, book({ nota: 4.3 }))).toHaveLength(1);
    expect(problems(BookSchema, book({ nota: 0 }))).toEqual([
      'nota: nota 0 inválida: sem nota é campo ausente',
    ]);
  });

  it('campos cortados (Q-D3) e letterboxdUri não existem no livro', () => {
    const found = problems(
      BookSchema,
      book({ paginas: 300, paginaAtual: 10, letterboxdUri: 'https://boxd.it/a' }),
    ).join('|');

    for (const name of ['paginas', 'paginaAtual', 'letterboxdUri']) expect(found).toContain(name);
  });

  it('slug repetido é recusado pela prateleira', () => {
    expect(problems(BooksSchema, shelf([book(), book()]))).toEqual([
      'itens[1].slug: repetido (um-livro)',
    ]);
  });

  it('marcador de exemplo em autor e em resenha', () => {
    expect(
      problems(
        BooksSchema,
        shelf([book({ autores: ['TODO'], resenha: { pt: 'Lorem ipsum', en: 'ok' } })]),
      ),
    ).toEqual([
      'itens[0].autores[0]: texto de exemplo ("TODO") não pode ser publicado',
      'itens[0].resenha.pt: texto de exemplo ("lorem ipsum") não pode ser publicado',
    ]);
  });

  it('prateleira vazia passa', () => {
    expect(problems(BooksSchema, shelf([]))).toEqual([]);
  });
});
