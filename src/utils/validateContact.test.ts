import { readFileSync } from 'node:fs';
import { CONTACT_LIMITS, countChars, overLimit, validateContact } from './validateContact';

const valid = { name: 'Ana', email: 'ana@exemplo.com', message: 'Olá, tudo bem?' };

// Monta um e-mail válido com exatamente `size` caracteres.
const emailOf = (size: number) => `${'a'.repeat(size - '@b.co'.length)}@b.co`;

describe('CONTACT_LIMITS e countChars (spec 007, T1.2)', () => {
  it('os limites são os da Duda (Q-D5): nome 2 a 100, e-mail até 254, mensagem 10 a 5000', () => {
    expect(CONTACT_LIMITS).toEqual({
      name: { min: 2, max: 100 },
      email: { max: 254 },
      message: { min: 10, max: 5000 },
    });
  });

  it('conta pontos de código do texto aparado: emoji e letra composta contam um', () => {
    expect(countChars('  abc  ')).toBe(3);
    expect(countChars('😀')).toBe(1);
    expect('😀'.length).toBe(2);
    expect(countChars('a😀b')).toBe(3);
    expect(countChars('é')).toBe(1);
    expect(countChars('   ')).toBe(0);
  });

  it('overLimit diz quantos caracteres passam (0 quando cabe)', () => {
    expect(overLimit('message', 'x'.repeat(5000))).toBe(0);
    expect(overLimit('message', 'x'.repeat(5001))).toBe(1);
    expect(overLimit('name', 'x'.repeat(130))).toBe(30);
  });
});

describe('validateContact: tabela entrada -> resultado', () => {
  it('aceita dados válidos', () => {
    expect(validateContact(valid)).toEqual({});
  });

  it('tudo vazio: três erros de obrigatório', () => {
    expect(validateContact({ name: '', email: '', message: '' })).toEqual({
      name: 'nameRequired',
      email: 'emailRequired',
      message: 'messageRequired',
    });
  });

  it('só espaços conta como vazio (FR-008)', () => {
    expect(validateContact({ name: '  ', email: '   ', message: '   \n  ' })).toEqual({
      name: 'nameRequired',
      email: 'emailRequired',
      message: 'messageRequired',
    });
  });

  it('e-mail "a@" e outros malformados: erro de formato', () => {
    expect(validateContact({ ...valid, email: 'a@' }).email).toBe('emailInvalid');
    expect(validateContact({ ...valid, email: 'ana@exemplo' }).email).toBe('emailInvalid');
    expect(validateContact({ ...valid, email: 'ana exemplo.com' }).email).toBe('emailInvalid');
  });

  it('mensagem: 9 curta, 10 aceita, 4999 e 5000 aceitas, 5001 longa', () => {
    expect(validateContact({ ...valid, message: 'x'.repeat(9) }).message).toBe('messageShort');
    expect(validateContact({ ...valid, message: 'x'.repeat(10) }).message).toBeUndefined();
    expect(validateContact({ ...valid, message: 'x'.repeat(4999) }).message).toBeUndefined();
    expect(validateContact({ ...valid, message: 'x'.repeat(5000) }).message).toBeUndefined();
    expect(validateContact({ ...valid, message: 'x'.repeat(5001) }).message).toBe('messageLong');
  });

  it('emoji conta um ponto de código: 5000 emojis cabem, 5001 não', () => {
    expect(validateContact({ ...valid, message: '😀'.repeat(5000) }).message).toBeUndefined();
    expect(validateContact({ ...valid, message: '😀'.repeat(5001) }).message).toBe('messageLong');
  });

  it('espaços das pontas não contam (mensagem de 5000 mais espaços é aceita)', () => {
    expect(validateContact({ ...valid, message: ` ${'x'.repeat(5000)} ` }).message).toBeUndefined();
  });

  it('nome: 1 curto, 2 aceito, 100 aceito, 101 longo', () => {
    expect(validateContact({ ...valid, name: 'A' }).name).toBe('nameShort');
    expect(validateContact({ ...valid, name: 'Ab' }).name).toBeUndefined();
    expect(validateContact({ ...valid, name: 'x'.repeat(100) }).name).toBeUndefined();
    expect(validateContact({ ...valid, name: 'x'.repeat(101) }).name).toBe('nameLong');
  });

  it('e-mail: 254 aceito, 255 longo', () => {
    expect(emailOf(254)).toHaveLength(254);
    expect(validateContact({ ...valid, email: emailOf(254) }).email).toBeUndefined();
    expect(validateContact({ ...valid, email: emailOf(255) }).email).toBe('emailLong');
  });
});

describe('os limites vêm da constante, não de número digitado (TD-003)', () => {
  it('os textos de erro de interface (PT e EN) interpolam os números de CONTACT_LIMITS', async () => {
    const { contactText } = await import('../i18n/contactText');

    expect(contactText.pt.form.errors.messageShort).toContain(String(CONTACT_LIMITS.message.min));
    expect(contactText.en.form.errors.messageShort).toContain(String(CONTACT_LIMITS.message.min));
    expect(contactText.pt.form.errors.nameShort).toContain(String(CONTACT_LIMITS.name.min));
    expect(contactText.pt.form.counter(7)).toBe(`7 / ${CONTACT_LIMITS.message.max}`);
  });

  it('varredura: os literais 5000, 254 e 100 não aparecem no código do texto de erro nem do contador', () => {
    const source = readFileSync('src/i18n/contactText.ts', 'utf8');
    const code = source
      .split('\n')
      .filter((line) => !line.trim().startsWith('//'))
      .join('\n');

    expect(code).not.toMatch(/\b(5000|254|100)\b/);
  });
});
