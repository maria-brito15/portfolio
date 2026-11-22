import { diffKeys, parityLine } from '../../scripts/parity';
import { catalogText } from './catalogText';

describe('textos do catálogo (catalogText.ts) (spec 005, T1.9)', () => {
  it('PT e EN têm as mesmas chaves, sem texto vazio nem tipo diferente', () => {
    expect(
      diffKeys(catalogText.pt, catalogText.en).map((p) => parityLine('src/i18n/catalogText.ts', p)),
    ).toEqual([]);
  });

  it('plural da contagem (calculada: nenhum número fixo no texto)', () => {
    expect(catalogText.pt.countAll(1)).toBe('1 projeto');
    expect(catalogText.pt.countAll(6)).toBe('6 projetos');
    expect(catalogText.pt.countSome(2, 6)).toBe('2 de 6 projetos');
    expect(catalogText.pt.countSome(0, 1)).toBe('0 de 1 projeto');
    expect(catalogText.en.countAll(1)).toBe('1 project');
    expect(catalogText.en.countSome(2, 6)).toBe('2 of 6 projects');
  });

  it('as frases das estrelas e da ordem indeterminada', () => {
    expect(catalogText.pt.rated('4,38')).toBe('nota 4,38 de 5');
    expect(catalogText.en.rated('4.38')).toBe('rated 4.38 out of 5');
    expect(catalogText.pt.partial(2, 4)).toBe('2 de 4 critérios avaliados');
    expect(catalogText.pt.orderUndetermined(2026)).toBe(
      'ordem entre os projetos de 2026 indeterminada',
    );
    expect(catalogText.en.orderUndetermined(2026)).toBe('order among 2026 projects undetermined');
  });

  it('o texto da Duda não foi escrito aqui: não existe `intro` no bloco', () => {
    expect(catalogText.pt).not.toHaveProperty('intro');
    expect(catalogText.en).not.toHaveProperty('intro');
  });

  it('o título da página usa o nome do projeto no idioma', () => {
    expect(catalogText.pt.pageTitle('EcoShop')).toBe('EcoShop: projeto | Duda Brito');
    expect(catalogText.en.pageTitle('EcoShop')).toBe('EcoShop: project | Duda Brito');
  });
});
