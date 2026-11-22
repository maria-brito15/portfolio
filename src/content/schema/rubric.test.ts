import { formatPath } from './errors';
import { RubricSchema } from './index';
import { makeExampleRubric } from '../__fixtures__/catalog.fixture';

const loc = (pt: string, en = pt) => ({ pt, en });

function problems(value: unknown): string[] {
  const result = RubricSchema.safeParse(value);

  return result.success
    ? []
    : result.error.issues.map((i) => `${formatPath(i.path)}: ${i.message}`);
}

describe('RubricSchema', () => {
  it('rubrica de exemplo com 4 critérios passa; N = 1 e N = 5 também (N é dado)', () => {
    for (const n of [1, 4, 5]) expect(problems(makeExampleRubric(n))).toEqual([]);
  });

  it('descrição do critério é opcional, mas se existir exige PT e EN', () => {
    const base = makeExampleRubric(1);

    expect(
      problems({ ...base, criteria: [{ ...base.criteria[0], description: loc('x') }] }),
    ).toEqual([]);
    expect(
      problems({ ...base, criteria: [{ ...base.criteria[0], description: { pt: 'só PT' } }] }),
    ).toEqual(['criteria[0].description.en: texto ausente']);
  });

  it('recusa critério repetido com o motivo', () => {
    const base = makeExampleRubric(2);
    const dup = {
      ...base,
      criteria: [base.criteria[0], { ...base.criteria[1], id: 'criterio-1' }],
    };

    expect(problems(dup)).toEqual([
      'criteria[1].id: identificador repetido "criterio-1" (já usado em criteria[0])',
    ]);
  });

  it('recusa lista vazia, id fora do formato, rótulo sem EN e regra ausente', () => {
    const base = makeExampleRubric(1);

    expect(problems({ ...base, criteria: [] })[0]).toContain('pelo menos 1 critério');
    expect(problems({ ...base, criteria: [{ ...base.criteria[0], id: 'Bad Id' }] })[0]).toContain(
      'fora do formato',
    );
    expect(problems({ ...base, criteria: [{ id: 'ok', label: { pt: 'só PT' } }] })).toEqual([
      'criteria[0].label.en: texto ausente',
    ]);
    expect(problems({ criteria: base.criteria })).toEqual(['rule: texto ausente']);
  });

  it('não aceita campo de escala (a escala vem de RATING_*)', () => {
    expect(problems({ ...makeExampleRubric(1), scale: { min: 1, max: 10 } })[0]).toContain('scale');
  });
});
