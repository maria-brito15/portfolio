import { diffKeys, parityLine } from '../../scripts/parity';
import { expandableText, resumeText } from './resumeText';

const lines = (pt: unknown, en: unknown) =>
  diffKeys(pt, en).map((p) => parityLine('src/i18n/resumeText.ts', p));

describe('textos do currículo (resumeText.ts) (spec 007)', () => {
  it('o recolher/expandir tem PT e EN, sem texto vazio', () => {
    expect(lines(expandableText.pt, expandableText.en)).toEqual([]);
    expect(expandableText.pt.more).toBe('Mostrar mais');
    expect(expandableText.en.less).toBe('Show less');
  });

  it('os rótulos do currículo têm PT e EN com as mesmas chaves, sem texto vazio', () => {
    expect(lines(resumeText.pt, resumeText.en)).toEqual([]);
  });

  it('as frases com número concordam', () => {
    expect(resumeText.pt.experienceSummary(6, 2025)).toBe('6 atividades desde 2025');
    expect(resumeText.en.experienceSummary(6, 2025)).toBe('6 activities since 2025');
    expect(resumeText.pt.awardsSummary(1)).toBe('1 reconhecimento');
    expect(resumeText.pt.awardsSummary(2)).toBe('2 reconhecimentos');
    expect(resumeText.en.awardsSummary(2)).toBe('2 recognitions');
    expect(resumeText.pt.since(2025, 'EcoShop v1')).toBe('desde 2025 (EcoShop v1)');
    expect(resumeText.en.since(2025)).toBe('since 2025');
  });
});
