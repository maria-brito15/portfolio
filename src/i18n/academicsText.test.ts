import { diffKeys, parityLine } from '../../scripts/parity';
import { academicsText } from './academicsText';

describe('textos do acadêmico (academicsText.ts) (spec 007, T2.3)', () => {
  it('PT e EN têm as mesmas chaves, sem texto vazio nem tipo diferente', () => {
    expect(
      diffKeys(academicsText.pt, academicsText.en).map((p) =>
        parityLine('src/i18n/academicsText.ts', p),
      ),
    ).toEqual([]);
  });

  it('as frases com número concordam e a média usa o separador do idioma', () => {
    expect(academicsText.pt.average('82,0', 7)).toBe('média 82,0 · 7 disciplinas');
    expect(academicsText.pt.average('82,0', 1)).toBe('média 82,0 · 1 disciplina');
    expect(academicsText.en.average('82.0', 7)).toBe('average 82.0 · 7 courses');
    expect(academicsText.pt.studied(2026)).toBe('cursado até 2026');
    expect(academicsText.pt.ongoing(2029)).toBe('em andamento · previsão 2029');
    expect(academicsText.pt.decimal).toBe(',');
    expect(academicsText.en.decimal).toBe('.');
  });

  it('a escala 0 a 100 e "só disciplinas aprovadas" (Q-D3) estão nos dois idiomas', () => {
    expect(academicsText.pt.scale).toContain('0 a 100');
    expect(academicsText.pt.scale).toContain('aprovadas');
    expect(academicsText.en.scale).toContain('0 to 100');
    expect(academicsText.en.scale).toContain('approved');
  });
});
