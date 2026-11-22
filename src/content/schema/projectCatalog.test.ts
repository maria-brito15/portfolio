import { formatPath } from './errors';
import { makeProjectCatalogSchema } from './index';

const loc = (pt: string, en = pt) => ({ pt, en });
const CTX = {
  projectIds: ['exemplo-a', 'exemplo-b'],
  criteriaIds: ['criterio-1', 'criterio-2', 'criterio-3', 'criterio-4'],
};
const schema = makeProjectCatalogSchema(CTX);

// Entradas de EXEMPLO para teste (não é conteúdo real).
const entry = (id: string, over: Record<string, unknown> = {}) => ({ id, ...over });
const valid = () => [entry('exemplo-a'), entry('exemplo-b')];

function problems(value: unknown, s = schema): string[] {
  const result = s.safeParse(value);

  return result.success
    ? []
    : result.error.issues.map((i) => `${formatPath(i.path)}: ${i.message}`);
}

describe('makeProjectCatalogSchema', () => {
  it('entradas só com id passam (nada inventado: tudo mais é opcional)', () => {
    expect(problems(valid())).toEqual([]);
  });

  it('entrada completa de exemplo passa, com notas parciais', () => {
    const full = entry('exemplo-a', {
      summary: loc('Frase de exemplo.', 'Example sentence.'),
      role: loc('Papel', 'Role'),
      team: loc('Equipe', 'Team'),
      status: loc('Estado', 'Status'),
      demo: 'https://exemplo.invalid/demo',
      scores: { 'criterio-1': 4, 'criterio-3': 4.5 },
    });

    expect(problems([full, entry('exemplo-b')])).toEqual([]);
  });

  it('recusa nota 0, 4,3, null, texto e chave desconhecida, com o motivo', () => {
    const bad = (scores: unknown) => problems([entry('exemplo-a', { scores }), entry('exemplo-b')]);

    expect(bad({ 'criterio-1': 0 })).toEqual([
      '[0].scores.criterio-1: nota 0 inválida: sem nota é campo ausente',
    ]);
    expect(bad({ 'criterio-1': 4.3 })[0]).toContain('nota 4,3 fora do passo de 0,5');
    expect(bad({ 'criterio-1': null })[0]).toContain('esperado número, recebido nulo');
    expect(bad({ 'criterio-1': '4' })[0]).toContain('esperado número, recebido texto');
    expect(bad({ foo: 4 })).toEqual([
      '[0].scores.foo: critério "foo" não existe (aceitos: criterio-1, criterio-2, criterio-3, criterio-4)',
    ]);
  });

  it('recusa id inexistente, projeto sem entrada e id repetido', () => {
    expect(problems([entry('exemplo-a'), entry('exemplo-b'), entry('xyz')])).toEqual([
      '[2].id: projeto "xyz" não existe no conteúdo',
    ]);
    expect(problems([entry('exemplo-a')])).toEqual([
      '(arquivo): projeto "exemplo-b" sem entrada no catálogo',
    ]);
    expect(problems([entry('exemplo-a'), entry('exemplo-a'), entry('exemplo-b')])).toEqual([
      '[1].id: identificador repetido "exemplo-a" (já usado em [0])',
    ]);
  });

  it('summary: sem EN, com quebra de linha e com 240 caracteres são recusados', () => {
    const one = (summary: unknown) =>
      problems([entry('exemplo-a', { summary }), entry('exemplo-b')]);

    expect(one({ pt: 'só PT' })).toEqual(['[0].summary.en: texto ausente']);
    expect(one(loc('linha 1\nlinha 2'))).toEqual([
      '[0].summary.pt: frase com quebra de linha',
      '[0].summary.en: frase com quebra de linha',
    ]);
    expect(one(loc('x'.repeat(240)))[0]).toBe(
      '[0].summary.pt: frase com 240 caracteres (máximo 200)',
    );
    expect(one(loc('x'.repeat(200)))).toEqual([]);
  });

  it('demo só https: http:, caminho interno e mailto: são recusados', () => {
    const one = (demo: unknown) => problems([entry('exemplo-a', { demo }), entry('exemplo-b')]);

    expect(one('http://exemplo.invalid')[0]).toContain('[0].demo:');
    expect(one('/rota')).toEqual(['[0].demo: demonstração precisa de https']);
    expect(one('mailto:a@exemplo.invalid')).toEqual(['[0].demo: demonstração precisa de https']);
  });

  it('recusa campo desconhecido e marcador [entre colchetes]', () => {
    expect(problems([entry('exemplo-a', { nota: 5 }), entry('exemplo-b')])[0]).toContain('nota');
    expect(
      problems([entry('exemplo-a', { summary: loc('[a escrever]') }), entry('exemplo-b')])[0],
    ).toContain('marcador');
  });

  it('o id do critério vem do contexto: com 1 critério só ele vale', () => {
    const one = makeProjectCatalogSchema({ projectIds: ['exemplo-a'], criteriaIds: ['unico'] });

    expect(problems([entry('exemplo-a', { scores: { unico: 5 } })], one)).toEqual([]);
    expect(problems([entry('exemplo-a', { scores: { 'criterio-1': 5 } })], one)[0]).toContain(
      'aceitos: unico',
    );
  });
});
