import { diffKeys, parityLine } from '../../scripts/parity';
import { expandableText } from './resumeText';

describe('textos do currículo (resumeText.ts) (spec 007)', () => {
  it('o recolher/expandir tem PT e EN, sem texto vazio', () => {
    expect(
      diffKeys(expandableText.pt, expandableText.en).map((p) =>
        parityLine('src/i18n/resumeText.ts', p),
      ),
    ).toEqual([]);
    expect(expandableText.pt.more).toBe('Mostrar mais');
    expect(expandableText.en.less).toBe('Show less');
  });
});
