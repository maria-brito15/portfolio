import { diffKeys, parityLine } from '../../scripts/parity';
import { contactText } from './contactText';

describe('textos do contato (contactText.ts) (spec 007)', () => {
  it('PT e EN têm as mesmas chaves, sem texto vazio nem tipo diferente', () => {
    expect(
      diffKeys(contactText.pt, contactText.en).map((p) => parityLine('src/i18n/contactText.ts', p)),
    ).toEqual([]);
  });

  it('o erro de tamanho diz quantos caracteres passam', () => {
    expect(contactText.pt.form.errors.messageLong(12)).toBe('Passou do limite em 12 caracteres.');
    expect(contactText.en.form.errors.messageLong(12)).toBe('Over the limit by 12 characters.');
  });
});
