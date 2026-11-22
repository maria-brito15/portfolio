import { diffKeys, parityLine } from '../../scripts/parity';
import { ui } from './ui';

describe('bloco `catalog` de ui.ts (spec 005, T1.9)', () => {
  it('PT e EN têm as mesmas chaves, sem texto vazio nem tipo diferente', () => {
    expect(
      diffKeys(ui.pt.catalog, ui.en.catalog).map((p) => parityLine('src/i18n/ui.ts › catalog', p)),
    ).toEqual([]);
  });

  it('plural da contagem (calculada: nenhum número fixo no texto)', () => {
    expect(ui.pt.catalog.countAll(1)).toBe('1 projeto');
    expect(ui.pt.catalog.countAll(6)).toBe('6 projetos');
    expect(ui.pt.catalog.countSome(2, 6)).toBe('2 de 6 projetos');
    expect(ui.pt.catalog.countSome(0, 1)).toBe('0 de 1 projeto');
    expect(ui.en.catalog.countAll(1)).toBe('1 project');
    expect(ui.en.catalog.countSome(2, 6)).toBe('2 of 6 projects');
  });

  it('as frases das estrelas e da ordem indeterminada', () => {
    expect(ui.pt.catalog.rated('4,38')).toBe('nota 4,38 de 5');
    expect(ui.en.catalog.rated('4.38')).toBe('rated 4.38 out of 5');
    expect(ui.pt.catalog.partial(2, 4)).toBe('2 de 4 critérios avaliados');
    expect(ui.pt.catalog.orderUndetermined(2026)).toBe(
      'ordem entre os projetos de 2026 indeterminada',
    );
    expect(ui.en.catalog.orderUndetermined(2026)).toBe('order among 2026 projects undetermined');
  });

  it('o texto da Duda não foi escrito aqui: não existe `intro` no bloco', () => {
    expect(ui.pt.catalog).not.toHaveProperty('intro');
    expect(ui.en.catalog).not.toHaveProperty('intro');
  });

  it('o título da página usa o nome do projeto no idioma', () => {
    expect(ui.pt.catalog.pageTitle('EcoShop')).toBe('EcoShop: projeto | Duda Brito');
    expect(ui.en.catalog.pageTitle('EcoShop')).toBe('EcoShop: project | Duda Brito');
  });
});
