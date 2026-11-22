// Spec 006, T2.1 (parte 1): marcação dentro do texto e blocos do estudo de caso.
import type { z } from 'zod';
import { CaseBlockSchema, FlowSchema, RichSchema } from './case';
import { formatPath } from './errors';

const loc = <T>(pt: T, en: T = pt) => ({ pt, en });

function problems(schema: z.ZodType, value: unknown): string[] {
  const result = schema.safeParse(value);

  return result.success
    ? []
    : result.error.issues.map((issue) => `${formatPath(issue.path)}: ${issue.message}`);
}

describe('marcação (RichSchema), T2.1', () => {
  it('aceita texto, code, strong, em e strong > strong > em (profundidade 3)', () => {
    expect(
      problems(RichSchema, [
        'um ',
        { code: 'ports' },
        ' e ',
        { strong: { strong: { em: 'Circuit breaker*' } } },
        ' ',
        { strong: ['a ', { em: 'b' }] },
      ]),
    ).toEqual([]);
  });

  it('recusa profundidade 4 apontando a marcação que estourou', () => {
    expect(problems(RichSchema, [{ strong: { strong: { em: { strong: 'x' } } } }])).toEqual([
      '[0].strong.strong.em: profundidade de marcação > 3',
    ]);
  });

  it('recusa parágrafo só de espaços e lista de trechos vazia', () => {
    expect(problems(RichSchema, ['  '])).toEqual(['(arquivo): texto vazio (só espaços)']);
    expect(problems(RichSchema, [])).toEqual(['(arquivo): texto vazio (só espaços)']);
    expect(problems(RichSchema, [{ strong: ' ' }])).toEqual([
      '[0].strong: marcação vazia (só espaços)',
    ]);
    expect(problems(RichSchema, [{ code: '' }])).toEqual(['[0].code: texto vazio (só espaços)']);
  });

  it('`*`, `<` e aspas dentro de string são texto literal (EC-08)', () => {
    expect(problems(RichSchema, ['Domain-Driven Design*, a < b, "x" e <b>não é tag</b>'])).toEqual(
      [],
    );
  });

  it('recusa marcação desconhecida, objeto com duas marcações e valor que não é texto', () => {
    expect(problems(RichSchema, [{ link: 'x' }])).toEqual([
      '[0]: tipo de marcação desconhecido (aceitos: texto, code, strong, em)',
    ]);
    expect(problems(RichSchema, [{ strong: 'a', em: 'b' }])).toEqual([
      '[0]: tipo de marcação desconhecido (aceitos: texto, code, strong, em)',
    ]);
    expect(problems(RichSchema, [3])).toEqual(['[0]: esperado texto ou marcação, recebido número']);
    expect(problems(RichSchema, 'texto solto')).toEqual([
      '(arquivo): esperado lista de trechos, recebido texto',
    ]);
  });

  it('FlowSchema exige 1 ou mais parágrafos e aponta o parágrafo ruim', () => {
    expect(problems(FlowSchema, [['a'], ['b', { em: 'c' }]])).toEqual([]);
    expect(problems(FlowSchema, [])).toEqual(['(arquivo): precisa de pelo menos 1 parágrafo']);
    expect(problems(FlowSchema, [['a'], ['  ']])).toEqual(['[1]: texto vazio (só espaços)']);
  });
});

describe('blocos (CaseBlockSchema), T2.1', () => {
  const p = { kind: 'p', text: loc(['texto']) };

  it('aceita cada um dos 7 tipos', () => {
    const blocks = [
      p,
      { kind: 'h3', text: loc('Subtítulo') },
      { kind: 'list', items: [loc([['a'], ['b']]), loc([['c']])] },
      { kind: 'callout', text: loc([['aviso']]) },
      { kind: 'tech', text: loc([['técnico', { code: 'x' }]]) },
      { kind: 'example', label: loc('Exemplo'), text: loc([['caso']]) },
      {
        kind: 'terms',
        headers: [loc('Termo'), loc('Significado')],
        rows: [{ term: loc([{ strong: 'DDD' }]), text: loc([['definição']]) }],
      },
    ];

    for (const block of blocks) expect(problems(CaseBlockSchema, block)).toEqual([]);
  });

  it('recusa bloco de tipo desconhecido nomeando o tipo e os aceitos', () => {
    expect(problems(CaseBlockSchema, { kind: 'video', text: loc(['x']) })).toEqual([
      'kind: tipo de bloco desconhecido "video" (aceitos: p, h3, list, callout, tech, example, terms)',
    ]);
    expect(problems(CaseBlockSchema, { text: loc(['x']) })).toEqual([
      'kind: tipo de bloco desconhecido "undefined" (aceitos: p, h3, list, callout, tech, example, terms)',
    ]);
  });

  it('recusa `en` ausente com o campo', () => {
    expect(problems(CaseBlockSchema, { kind: 'p', text: { pt: ['só PT'] } })).toEqual([
      'text.en: texto ausente',
    ]);
    expect(problems(CaseBlockSchema, { kind: 'h3', text: { pt: 'só PT' } })).toEqual([
      'text.en: texto ausente',
    ]);
  });

  it('recusa lista aninhada (bloco dentro de item) e lista vazia', () => {
    const nested = { kind: 'list', items: [loc([[{ kind: 'list', items: [] }]])] };

    expect(problems(CaseBlockSchema, nested)).toEqual([
      'items[0].pt[0][0]: bloco "list" dentro de texto (sem aninhar blocos)',
      'items[0].en[0][0]: bloco "list" dentro de texto (sem aninhar blocos)',
    ]);
    expect(problems(CaseBlockSchema, { kind: 'list', items: [] })).toEqual([
      'items: a lista precisa de pelo menos 1 item',
    ]);
  });

  it('recusa parágrafo vazio no EN e idioma a mais', () => {
    expect(problems(CaseBlockSchema, { kind: 'p', text: { pt: ['a'], en: ['  '] } })).toEqual([
      'text.en: texto vazio (só espaços)',
    ]);
    expect(
      problems(CaseBlockSchema, { kind: 'p', text: { pt: ['a'], en: ['a'], es: ['a'] } }),
    ).toEqual(['text.es: idioma não suportado "es" (aceitos: pt, en)']);
  });

  it('recusa campo desconhecido no bloco e tabela sem linhas', () => {
    expect(problems(CaseBlockSchema, { ...p, html: '<b>x</b>' })).toEqual([
      'html: campo não suportado "html"',
    ]);
    expect(
      problems(CaseBlockSchema, { kind: 'terms', headers: [loc('a'), loc('b')], rows: [] }),
    ).toEqual(['rows: a tabela precisa de pelo menos 1 linha']);
  });
});
