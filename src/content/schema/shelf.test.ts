import { z } from 'zod';
import { CalendarDateSchema } from './calendarDate';
import { formatPath } from './errors';
import { makeShelfSchema, PhotoSchema, SlugSchema, ToneSchema } from './shelf';

// Item mínimo só para exercitar a prateleira; o schema real do filme e do livro é da T1.2.
const Item = z.looseObject({ slug: SlugSchema, titulo: z.string(), editadoEm: CalendarDateSchema });
const Shelf = makeShelfSchema(Item);

const item = (slug: string, extra: Record<string, unknown> = {}) => ({
  slug,
  titulo: 'Um filme',
  editadoEm: '2026-11-19',
  ...extra,
});
const shelf = (extra: Record<string, unknown> = {}) => ({
  historicoCompleto: false,
  itens: [item('um-filme')],
  ...extra,
});

function problems(schema: z.ZodType, value: unknown): string[] {
  const result = schema.safeParse(value);

  return result.success
    ? []
    : result.error.issues.map((i) => `${formatPath(i.path)}: ${i.message}`);
}

const escape = (text: string) => text.replace(/[[\].]/g, '\\$&');

describe('prateleira: o que passa', () => {
  it('vazia, sem perfil', () => {
    expect(problems(Shelf, { historicoCompleto: false, itens: [] })).toEqual([]);
  });

  it('com perfil https e itens', () => {
    expect(problems(Shelf, shelf({ perfil: 'https://letterboxd.com/alguem/' }))).toEqual([]);
  });

  it('historicoCompleto true com 1 item', () => {
    expect(problems(Shelf, shelf({ historicoCompleto: true }))).toEqual([]);
  });
});

describe('prateleira: recusas, com campo e motivo', () => {
  it.each([
    ['http://letterboxd.com/a', 'perfil: precisa de https, recebido http'],
    ['mailto:a@exemplo.com', 'perfil: precisa de https'],
    ['/pessoal', 'perfil: precisa de https'],
  ])('perfil %s', (perfil, esperado) => {
    expect(problems(Shelf, shelf({ perfil }))).toEqual([esperado]);
  });

  it('historicoCompleto true com 0 itens', () => {
    expect(problems(Shelf, { historicoCompleto: true, itens: [] })).toEqual([
      'historicoCompleto: true com 0 itens',
    ]);
  });

  it('slug repetido', () => {
    expect(problems(Shelf, shelf({ itens: [item('a'), item('b'), item('a')] }))).toEqual([
      'itens[2].slug: repetido (a)',
    ]);
  });

  it('slug fora do padrão', () => {
    expect(problems(Shelf, shelf({ itens: [item('Um Filme')] }))[0]).toMatch(
      /^itens\[0\]\.slug: slug inválido/,
    );
  });

  it('letterboxdUri repetido', () => {
    const uri = 'https://boxd.it/abc';
    const itens = [item('a', { letterboxdUri: uri }), item('b', { letterboxdUri: uri })];

    expect(problems(Shelf, shelf({ itens }))).toEqual([
      `itens[1].letterboxdUri: repetido (${uri})`,
    ]);
  });

  it('colchetesPermitidos com slug inexistente', () => {
    expect(problems(Shelf, shelf({ colchetesPermitidos: ['rec'] }))).toEqual([
      'colchetesPermitidos[0]: slug rec não existe',
    ]);
  });

  it('dia 2026-02-30 recusado em editadoEm', () => {
    expect(problems(Shelf, shelf({ itens: [item('a', { editadoEm: '2026-02-30' })] }))).toEqual([
      'itens[0].editadoEm: dia inexistente em 2026-02 (recebido 30)',
    ]);
  });
});

describe('prateleira: marcador de exemplo', () => {
  const imagem = { path: '/a.png', alt: { pt: 'ok', en: 'ok' }, width: 1, height: 1 };

  it.each([
    ['titulo', { titulo: '[nome]' }, 'itens[0].titulo'],
    ['resenha', { resenha: { pt: 'TODO', en: 'ok' } }, 'itens[0].resenha.pt'],
    [
      'alt',
      {
        foto: {
          imagem: { ...imagem, alt: { pt: 'ok', en: 'lorem ipsum' } },
          autoria: { tipo: 'propria' },
        },
      },
      'itens[0].foto.imagem.alt.en',
    ],
    [
      'registro',
      {
        foto: {
          imagem,
          autoria: {
            tipo: 'terceiros',
            origem: 'x',
            licenca: 'TBD',
            atribuicao: 'y',
            verificadoEm: '2026-11-19',
          },
        },
      },
      'itens[0].foto.autoria.licenca',
    ],
  ])('em %s', (_nome, extra, campo) => {
    const [first, ...rest] = problems(Shelf, shelf({ itens: [item('a', extra)] }));

    expect(rest).toEqual([]);
    expect(first).toMatch(new RegExp(`^${escape(campo)}: texto de exemplo`));
  });

  it('[REC] recusado sem colchetesPermitidos e aceito com', () => {
    const itens = [item('rec', { titulo: '[REC]' })];

    expect(problems(Shelf, shelf({ itens }))).toEqual([
      'itens[0].titulo: texto de exemplo ("[...]") não pode ser publicado',
    ]);
    expect(problems(Shelf, shelf({ itens, colchetesPermitidos: ['rec'] }))).toEqual([]);
  });

  it('a exceção não vale para a resenha do mesmo item', () => {
    const itens = [item('rec', { titulo: '[REC]', resenha: { pt: '[x]', en: 'ok' } })];

    expect(problems(Shelf, shelf({ itens, colchetesPermitidos: ['rec'] }))).toHaveLength(1);
  });

  it('"exemplo" e "Todo mundo" não disparam', () => {
    const extra = {
      titulo: 'Todo mundo em pânico',
      resenha: { pt: 'um exemplo', en: 'an example' },
    };

    expect(problems(Shelf, shelf({ itens: [item('a', extra)] }))).toEqual([]);
  });
});

describe('foto e registro de autoria', () => {
  const imagem = { path: '/a.png', alt: { pt: 'a', en: 'a' }, width: 2, height: 3 };
  const terceiros: Record<string, string> = {
    tipo: 'terceiros',
    origem: 'site',
    licenca: 'CC BY',
    atribuicao: 'Fulana',
    verificadoEm: '2026-11-19',
  };

  it('própria e terceiros completos passam', () => {
    expect(problems(PhotoSchema, { imagem, autoria: { tipo: 'propria' } })).toEqual([]);
    expect(problems(PhotoSchema, { imagem, autoria: terceiros })).toEqual([]);
  });

  it('URL https recusada (001, FR-009)', () => {
    const externa = { ...imagem, path: 'https://x.com/a.png' };

    expect(problems(PhotoSchema, { imagem: externa, autoria: { tipo: 'propria' } })).toEqual([
      'imagem.path: imagem externa não é aceita (sem hotlink)',
    ]);
  });

  it.each(['origem', 'licenca', 'atribuicao', 'verificadoEm'])('terceiros sem %s', (campo) => {
    const resto = Object.fromEntries(Object.entries(terceiros).filter(([key]) => key !== campo));

    expect(problems(PhotoSchema, { imagem, autoria: resto })).toEqual([
      expect.stringMatching(new RegExp(`^autoria\\.${campo}: `)),
    ]);
  });

  it('terceiros com data inexistente', () => {
    const autoria = { ...terceiros, verificadoEm: '2026-02-30' };

    expect(problems(PhotoSchema, { imagem, autoria })).toEqual([
      'autoria.verificadoEm: dia inexistente em 2026-02 (recebido 30)',
    ]);
  });

  it('tipo inválido, ausente e campo extra', () => {
    expect(problems(PhotoSchema, { imagem, autoria: { tipo: 'outro' } })).toEqual([
      'autoria.tipo: tipo de autoria inválido (aceitos: propria ou terceiros)',
    ]);
    expect(problems(PhotoSchema, { imagem, autoria: {} })).toHaveLength(1);
    expect(problems(PhotoSchema, { imagem, autoria: { tipo: 'propria', extra: 1 } })).toEqual([
      'autoria.extra: campo não suportado "extra"',
    ]);
  });

  it('foto é opcional', () => {
    expect(problems(PhotoSchema, undefined)).toEqual([]);
  });
});

describe('tom', () => {
  it.each(['peach', 'lilac', 'mint', 'lemon', 'sky', 'pink'])('%s vale', (tom) => {
    expect(problems(ToneSchema, tom)).toEqual([]);
  });

  it('ausente vale; fora da lista não', () => {
    expect(problems(ToneSchema, undefined)).toEqual([]);
    expect(problems(ToneSchema, 'red')).toEqual([
      '(arquivo): tom inválido "red" (aceitos: peach, lilac, mint, lemon, sky, pink)',
    ]);
  });
});
