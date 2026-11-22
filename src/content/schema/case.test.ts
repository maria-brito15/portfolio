// Spec 006, T2.1 (parte 1): marcação dentro do texto e blocos do estudo de caso.
import type { z } from 'zod';
import { CaseBlockSchema, CaseSchema, FlowSchema, RichSchema, makeCaseSchema } from './case';
import { problemsFromZod } from './errors';

const loc = <T>(pt: T, en: T = pt) => ({ pt, en });

function problems(schema: z.ZodType, value: unknown): string[] {
  const result = schema.safeParse(value);

  return result.success
    ? []
    : problemsFromZod('x', result.error).map((p) => `${p.field}: ${p.reason}`);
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

// ---------------------------------------------------------------------------------------------
// T2.2: seção, decisão e caso
// ---------------------------------------------------------------------------------------------
describe('caso (CaseSchema), T2.2', () => {
  const para = (text: string) => ({ kind: 'p' as const, text: loc([text]) });
  const section = (id: string, role: string, extra: Record<string, unknown> = {}) => ({
    id: loc(id),
    role,
    tocLabel: loc(`Índice ${id}`),
    title: loc(`Título ${id}`),
    blocks: [para(`texto ${id}`)],
    ...extra,
  });

  // Caso mínimo de TESTE (dado inventado só aqui, nunca conteúdo da Duda).
  const base = () => ({
    id: 'caso-teste',
    route: 'caso-teste',
    project: 'projeto-teste',
    badge: loc('Selo'),
    title: loc('Título'),
    summary: loc(['Resumo']),
    scope: [{ label: loc('Rótulo'), text: loc(['Texto do escopo']) }],
    sections: [section('contexto', 'context'), section('decisoes', 'decisions')],
    decisions: [{ decision: loc('D'), gain: loc('G'), cost: loc('C') }],
  });

  it('caso mínimo válido (1 contexto, 1 decisions, 1 decisão, 1 escopo)', () => {
    expect(problems(CaseSchema, base())).toEqual([]);
  });

  it('aceita as 5 seções com todos os papéis e várias `body`', () => {
    const full = {
      ...base(),
      sections: [
        section('a', 'context'),
        section('b', 'body'),
        section('c', 'body'),
        section('d', 'decisions'),
        section('e', 'outcome'),
        section('f', 'glossary'),
      ],
    };

    expect(problems(CaseSchema, full)).toEqual([]);
  });

  it('decisão sem custo: decisions[2].cost: texto ausente', () => {
    const value = base();
    const ok = { decision: loc('D'), gain: loc('G'), cost: loc('C') };

    value.decisions = [ok, ok, { decision: loc('D'), gain: loc('G') } as never];
    expect(problems(CaseSchema, value)).toEqual(['decisions[2].cost: texto ausente']);
  });

  it('decisão sem ganho, sem `en` e sem nenhuma decisão', () => {
    const noGain = base();

    noGain.decisions = [{ decision: loc('D'), cost: loc('C') } as never];
    expect(problems(CaseSchema, noGain)).toEqual(['decisions[0].gain: texto ausente']);

    const noEn = base();

    noEn.decisions = [{ decision: loc('D'), gain: loc('G'), cost: { pt: 'só PT' } } as never];
    expect(problems(CaseSchema, noEn)).toEqual(['decisions[0].cost.en: texto ausente']);

    expect(problems(CaseSchema, { ...base(), decisions: [] })).toEqual([
      'decisions: o caso precisa de pelo menos 1 decisão',
    ]);
  });

  it('caso sem EN: o campo e o idioma aparecem na mensagem', () => {
    expect(problems(CaseSchema, { ...base(), title: { pt: 'Só PT' } })).toEqual([
      'title.en: texto ausente',
    ]);
    expect(problems(CaseSchema, { ...base(), summary: { pt: ['Só PT'] } })).toEqual([
      'summary.en: texto ausente',
    ]);
  });

  it('caso sem `project`: projeto de origem ausente', () => {
    const rest: Record<string, unknown> = { ...base() };

    delete rest.project;
    expect(problems(CaseSchema, rest)).toEqual(['project: projeto de origem ausente']);
  });

  it('com os ids dos projetos, `project` inexistente falha nomeando o projeto', () => {
    const schema = makeCaseSchema({ projectIds: ['ecoshop'] });

    expect(problems(schema, base())).toEqual([
      'project: projeto "projeto-teste" não existe no conteúdo',
    ]);
    expect(problems(schema, { ...base(), project: 'ecoshop' })).toEqual([]);
  });

  it('`route` diferente do `id` do caso falha', () => {
    expect(problems(CaseSchema, { ...base(), route: 'outra' })).toEqual([
      'route: deve ser igual ao id do caso ("caso-teste"), recebido "outra"',
    ]);
  });

  it('`id` de seção repetido no mesmo idioma: sections[4].id.en: repetido', () => {
    const sections = [
      section('contexto', 'context'),
      section('a', 'body'),
      section('b', 'body'),
      section('decisoes', 'decisions'),
      section('c', 'body', { id: { pt: 'c', en: 'a' } }),
    ];

    expect(problems(CaseSchema, { ...base(), sections })).toEqual([
      'sections[4].id.en: repetido (já usado em sections[1].id.en)',
    ]);
  });

  it('`id` com acento, espaço ou maiúscula, e id reservado, falham', () => {
    const sections = [
      section('contexto', 'context', { id: loc('Contexto e Escopo') }),
      section('decisoes', 'decisions', { id: loc('scope-title') }),
    ];

    expect(problems(CaseSchema, { ...base(), sections })).toEqual([
      'sections[0].id.pt: âncora fora do formato (só a-z, 0-9 e hífen, sem espaço nem acento)',
      'sections[0].id.en: âncora fora do formato (só a-z, 0-9 e hífen, sem espaço nem acento)',
      'sections[1].id.pt: âncora "scope-title" é reservada',
      'sections[1].id.en: âncora "scope-title" é reservada',
    ]);
  });

  it("papel repetido: duas 'decisions', duas 'context', duas 'outcome', duas 'glossary'", () => {
    const sections = [
      section('a', 'context'),
      section('b', 'decisions'),
      section('c', 'decisions'),
      section('d', 'outcome'),
      section('e', 'outcome'),
      section('f', 'glossary'),
      section('g', 'glossary'),
    ];

    expect(problems(CaseSchema, { ...base(), sections })).toEqual([
      "sections[2].role: papel 'decisions' repetido (já usado em sections[1])",
      "sections[4].role: papel 'outcome' repetido (já usado em sections[3])",
      "sections[6].role: papel 'glossary' repetido (já usado em sections[5])",
    ]);
    expect(
      problems(CaseSchema, {
        ...base(),
        sections: [section('a', 'context'), section('b', 'context'), section('c', 'decisions')],
      }),
    ).toEqual(["sections[1].role: papel 'context' repetido (já usado em sections[0])"]);
  });

  it("falta 'context' ou 'decisions'; 'context' fora do começo; papel desconhecido", () => {
    expect(problems(CaseSchema, { ...base(), sections: [section('a', 'decisions')] })).toEqual([
      "sections: falta a seção com papel 'context'",
    ]);
    expect(problems(CaseSchema, { ...base(), sections: [section('a', 'context')] })).toEqual([
      "sections: falta a seção com papel 'decisions'",
    ]);
    expect(
      problems(CaseSchema, {
        ...base(),
        sections: [section('a', 'decisions'), section('b', 'context')],
      }),
    ).toEqual(["sections[1].role: a seção com papel 'context' é a primeira"]);
    expect(
      problems(CaseSchema, {
        ...base(),
        sections: [section('a', 'context'), section('b', 'decisions'), section('c', 'resumo')],
      }),
    ).toEqual([
      'sections[2].role: papel desconhecido (aceitos: context, body, decisions, outcome, glossary)',
    ]);
  });

  it('marcador [entre colchetes] e texto de exemplo são recusados (herdado da 001/003)', () => {
    const value = base();

    value.sections[0]!.blocks = [para('veja [pendente] aqui')];
    expect(problems(CaseSchema, value)).toEqual([
      'sections[0].blocks[0].text.pt[0]: marcador [entre colchetes] (texto de exemplo ou pendência)',
      'sections[0].blocks[0].text.en[0]: marcador [entre colchetes] (texto de exemplo ou pendência)',
    ]);
  });

  it('colchetes dentro de { code } são código, não pendência; fora do code continuam recusados', () => {
    const value: Record<string, any> = base();

    value.sections[0]!.blocks = [
      { kind: 'p', text: loc(['no schema, ', { code: '@@unique([campaign_id, contact_id])' }]) },
    ];
    expect(problems(CaseSchema, value)).toEqual([]);

    value.sections[0]!.blocks = [
      { kind: 'p', text: loc(['antes ', { code: 'a[0]' }, ' e [pendente]']) },
    ];
    expect(problems(CaseSchema, value)).toEqual([
      'sections[0].blocks[0].text.pt[2]: marcador [entre colchetes] (texto de exemplo ou pendência)',
      'sections[0].blocks[0].text.en[2]: marcador [entre colchetes] (texto de exemplo ou pendência)',
    ]);
  });

  it('escopo vazio, seção sem blocos e campo desconhecido falham', () => {
    expect(problems(CaseSchema, { ...base(), scope: [] })).toEqual([
      'scope: o escopo precisa de pelo menos 1 item',
    ]);

    const empty = base();

    empty.sections[1]!.blocks = [];
    expect(problems(CaseSchema, empty)).toEqual([
      'sections[1].blocks: a seção precisa de pelo menos 1 bloco',
    ]);
    expect(problems(CaseSchema, { ...base(), html: 'x' })).toEqual([
      'html: campo não suportado "html"',
    ]);
  });
});
