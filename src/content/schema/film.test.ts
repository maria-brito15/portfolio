import { z } from 'zod';
import { formatPath } from './errors';
import { FilmSchema, FilmsSchema, letterboxdUriProblem } from './film';

const film = (extra: Record<string, unknown> = {}) => ({
  slug: 'um-filme-2001',
  titulo: 'Um filme de teste',
  ano: 2001,
  editadoEm: '2026-11-19',
  ...extra,
});
const shelf = (itens: unknown[], extra: Record<string, unknown> = {}) => ({
  historicoCompleto: false,
  itens,
  ...extra,
});

function problems(schema: z.ZodType, value: unknown): string[] {
  const result = schema.safeParse(value);

  return result.success
    ? []
    : result.error.issues.map((i) => `${formatPath(i.path)}: ${i.message}`);
}

const long = (n: number) => 'a'.repeat(n);

describe('filme: o que passa', () => {
  it('item mínimo', () => {
    expect(problems(FilmSchema, film())).toEqual([]);
  });

  it('item completo', () => {
    expect(
      problems(
        FilmSchema,
        film({
          assistidoEm: { year: 2026, month: 3 },
          nota: 4.5,
          resenha: { pt: 'Texto.', en: 'Text.' },
          tom: 'mint',
          letterboxdUri: 'https://boxd.it/abc123',
        }),
      ),
    ).toEqual([]);
  });

  it('assistidoEm só com o ano (mês não confirmado)', () => {
    expect(problems(FilmSchema, film({ assistidoEm: { year: 2026 } }))).toEqual([]);
  });

  it.each([0.5, 4.5, 5])('nota %s', (nota) => {
    expect(problems(FilmSchema, film({ nota }))).toEqual([]);
  });

  it('resenha de exatamente 600 caracteres por idioma', () => {
    expect(problems(FilmSchema, film({ resenha: { pt: long(600), en: long(600) } }))).toEqual([]);
  });

  it('letterboxd.com é aceito', () => {
    expect(problems(FilmSchema, film({ letterboxdUri: 'https://letterboxd.com/film/x/' }))).toEqual(
      [],
    );
  });
});

describe('filme: recusas, com campo e motivo', () => {
  it('nota 0', () => {
    expect(problems(FilmSchema, film({ nota: 0 }))).toEqual([
      'nota: nota 0 inválida: sem nota é campo ausente',
    ]);
  });

  it('nota 4,3', () => {
    expect(problems(FilmSchema, film({ nota: 4.3 }))).toEqual([
      'nota: nota 4,3 fora do passo de 0,5 (valores válidos: 0,5 a 5)',
    ]);
  });

  it('nota 5,5', () => {
    expect(problems(FilmSchema, film({ nota: 5.5 }))).toEqual([
      'nota: nota 5,5 fora do intervalo (valores válidos: 0,5 a 5)',
    ]);
  });

  it('nota null', () => {
    expect(problems(FilmSchema, film({ nota: null }))).toEqual([
      'nota: esperado número, recebido nulo',
    ]);
  });

  it('nota texto', () => {
    expect(problems(FilmSchema, film({ nota: 'boa' }))).toEqual([
      'nota: esperado número, recebido texto',
    ]);
  });

  it('resenha só em PT', () => {
    expect(problems(FilmSchema, film({ resenha: { pt: 'Só português.' } }))).toEqual([
      'resenha.en: texto ausente',
    ]);
  });

  it('resenha com 601 caracteres: a mensagem traz o tamanho', () => {
    expect(problems(FilmSchema, film({ resenha: { pt: long(601), en: 'ok' } }))).toEqual([
      'resenha.pt: resenha curta: 601 caracteres (máximo 600)',
    ]);
  });

  it('resenha longa nos dois idiomas acusa os dois', () => {
    expect(problems(FilmSchema, film({ resenha: { pt: long(650), en: long(700) } }))).toEqual([
      'resenha.pt: resenha curta: 650 caracteres (máximo 600)',
      'resenha.en: resenha curta: 700 caracteres (máximo 600)',
    ]);
  });

  it('campos cortados (Q-D3) não são aceitos', () => {
    const found = problems(FilmSchema, film({ diretor: 'x', favorito: true, tmdbId: 1 }));

    expect(found).toHaveLength(1);
    expect(found.join('|')).toMatch(/diretor/);
    expect(found.join('|')).toMatch(/favorito/);
    expect(found.join('|')).toMatch(/tmdbId/);
  });

  it('slug e título ausentes, ano sem 4 dígitos, editadoEm com dia inexistente', () => {
    const base: Record<string, unknown> = film({ ano: 99, editadoEm: '2026-02-30' });

    delete base.titulo;
    delete base.slug;

    expect(problems(FilmSchema, base)).toEqual([
      'slug: slug ausente',
      'titulo: texto ausente',
      'ano: ano sem 4 dígitos',
      'editadoEm: dia inexistente em 2026-02 (recebido 30)',
    ]);
  });

  it('assistidoEm com mês 13', () => {
    expect(problems(FilmSchema, film({ assistidoEm: { year: 2026, month: 13 } }))).toEqual([
      'assistidoEm.month: mês fora de 1 a 12 (recebido 13)',
    ]);
  });
});

describe('filme: letterboxdUri', () => {
  const DOMINIOS = '(aceitos: boxd.it, letterboxd.com)';

  it.each([
    ['http://boxd.it/abc', 'precisa de https, recebido http'],
    ['https://example.com/film/x', `domínio "example.com" não aceito ${DOMINIOS}`],
    ['https://evil-boxd.it/x', `domínio "evil-boxd.it" não aceito ${DOMINIOS}`],
    ['mailto:a@exemplo.com', 'precisa de https'],
    ['/filme', 'precisa de https'],
  ])('%s é recusado', (uri, motivo) => {
    expect(letterboxdUriProblem(uri)).toBe(motivo);
    expect(problems(FilmSchema, film({ letterboxdUri: uri }))).toEqual([
      `letterboxdUri: ${motivo}`,
    ]);
  });

  it('repetido entre itens é recusado pela prateleira', () => {
    const uri = 'https://boxd.it/abc123';

    expect(
      problems(
        FilmsSchema,
        shelf([film({ letterboxdUri: uri }), film({ slug: 'outro-2002', letterboxdUri: uri })]),
      ),
    ).toEqual([`itens[1].letterboxdUri: repetido (${uri})`]);
  });
});

describe('filmes: prateleira com o schema do filme', () => {
  it('vazia passa', () => {
    expect(problems(FilmsSchema, shelf([]))).toEqual([]);
  });

  it('item bom passa', () => {
    expect(problems(FilmsSchema, shelf([film({ nota: 3.5 })]))).toEqual([]);
  });

  it('o erro do item traz o caminho completo', () => {
    expect(problems(FilmsSchema, shelf([film(), film({ slug: 'b-2002', nota: 0 })]))).toEqual([
      'itens[1].nota: nota 0 inválida: sem nota é campo ausente',
    ]);
  });

  it('marcador de exemplo no título de um item é recusado', () => {
    expect(problems(FilmsSchema, shelf([film({ titulo: '[nome do filme]' })]))).toEqual([
      'itens[0].titulo: texto de exemplo ("[...]") não pode ser publicado',
    ]);
  });

  it('[REC] só passa com colchetesPermitidos', () => {
    const rec = film({ slug: 'rec-2007', titulo: '[REC]', ano: 2007 });

    expect(problems(FilmsSchema, shelf([rec]))).toHaveLength(1);
    expect(problems(FilmsSchema, shelf([rec], { colchetesPermitidos: ['rec-2007'] }))).toEqual([]);
  });
});
