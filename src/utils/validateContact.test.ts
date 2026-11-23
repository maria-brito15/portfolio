import { readFileSync } from 'node:fs';
import { ui } from '../i18n/ui';
import { CONTACT_LIMITS, countChars, validateContact } from './validateContact';

const valid = { name: 'Ana', email: 'ana@exemplo.com', message: 'Olá, tudo bem?' };
// e-mail com exatamente `len` caracteres: "aaa...@b.co"
const email = (len: number) => `${'a'.repeat(len - '@b.co'.length)}@b.co`;

describe('CONTACT_LIMITS e countChars', () => {
  it('traz os valores aprovados (Q-D5)', () => {
    expect(CONTACT_LIMITS).toEqual({
      name: { min: 2, max: 100 },
      email: { max: 254 },
      message: { min: 10, max: 5000 },
    });
  });
  it('apara e conta pontos de código', () => {
    expect(countChars('  ab  ')).toBe(2);
    expect(countChars('😀')).toBe(1);
    expect(countChars('😀😀')).toBe(2);
    expect(countChars('é')).toBe(1);
  });
});

describe('validateContact', () => {
  it('aceita dados válidos', () => {
    expect(validateContact(valid)).toEqual({});
  });
  it('tudo vazio: obrigatório em cada campo', () => {
    expect(validateContact({ name: '', email: '', message: '' })).toEqual({
      name: 'nameRequired',
      email: 'emailRequired',
      message: 'messageRequired',
    });
  });
  it('só espaços conta como vazio', () => {
    expect(validateContact({ name: '  ', email: ' ', message: '   ' })).toEqual({
      name: 'nameRequired',
      email: 'emailRequired',
      message: 'messageRequired',
    });
  });
  it('e-mail malformado: a@, sem ponto e com espaço', () => {
    expect(validateContact({ ...valid, email: 'a@' }).email).toBe('emailInvalid');
    expect(validateContact({ ...valid, email: 'ana@exemplo' }).email).toBe('emailInvalid');
    expect(validateContact({ ...valid, email: 'ana exemplo.com' }).email).toBe('emailInvalid');
  });
  it.each([
    [9, 'messageShort'],
    [10, undefined],
    [4999, undefined],
    [5000, undefined],
    [5001, 'messageLong'],
  ])('mensagem com %i caracteres', (n, code) => {
    expect(validateContact({ ...valid, message: 'x'.repeat(n) }).message).toBe(code);
  });
  it('mensagem conta o texto aparado', () => {
    expect(validateContact({ ...valid, message: ` ${'x'.repeat(9)} ` }).message).toBe(
      'messageShort',
    );
    expect(validateContact({ ...valid, message: ` ${'x'.repeat(5000)} ` }).message).toBeUndefined();
  });
  it('emoji conta como um ponto de código', () => {
    expect(validateContact({ ...valid, message: '😀'.repeat(5000) }).message).toBeUndefined();
    expect(validateContact({ ...valid, message: '😀'.repeat(5001) }).message).toBe('messageLong');
    expect(validateContact({ ...valid, message: '😀'.repeat(10) }).message).toBeUndefined();
    expect(validateContact({ ...valid, name: '😀😀' }).name).toBeUndefined();
    expect(validateContact({ ...valid, name: '😀' }).name).toBe('nameShort');
  });
  it('letra composta (e + acento solto) conta por ponto de código, como o TD-004 define', () => {
    expect(countChars('é')).toBe(2);
    expect(countChars('é')).toBe(1);
    expect(validateContact({ ...valid, name: 'é' }).name).toBeUndefined();
  });
  it.each([
    [1, 'nameShort'],
    [2, undefined],
    [100, undefined],
    [101, 'nameLong'],
  ])('nome com %i caracteres', (n, code) => {
    expect(validateContact({ ...valid, name: 'n'.repeat(n) }).name).toBe(code);
  });
  it.each([
    [254, undefined],
    [255, 'emailLong'],
  ])('e-mail com %i caracteres', (n, code) => {
    expect(email(n).length).toBe(n);
    expect(validateContact({ ...valid, email: email(n) }).email).toBe(code);
  });
});

describe('textos de erro vêm da constante', () => {
  it('as mensagens PT e EN trazem os números de CONTACT_LIMITS', () => {
    for (const lang of ['pt', 'en'] as const) {
      const e = ui[lang].form.errors;

      expect(e.nameShort).toContain(String(CONTACT_LIMITS.name.min));
      expect(e.nameLong).toContain(String(CONTACT_LIMITS.name.max));
      expect(e.emailLong).toContain(String(CONTACT_LIMITS.email.max));
      expect(e.messageShort).toContain(String(CONTACT_LIMITS.message.min));
      expect(e.messageLong).toContain(String(CONTACT_LIMITS.message.max));
    }
  });
  it('ui.ts não repete os literais 5000, 254 e 100 nos blocos de erro', () => {
    const src = readFileSync('src/i18n/ui.ts', 'utf8');
    const blocks = src.match(/errors: \{[\s\S]*?\n {6}\},/g) ?? [];

    expect(blocks.length).toBeGreaterThanOrEqual(2);
    for (const b of blocks) expect(b).not.toMatch(/\b(5000|254|100)\b/);
  });
  it('todo código possível da validação existe em PT e EN', () => {
    const codes = [
      'nameRequired',
      'nameShort',
      'nameLong',
      'emailRequired',
      'emailInvalid',
      'emailLong',
      'messageRequired',
      'messageShort',
      'messageLong',
    ];

    for (const lang of ['pt', 'en'] as const) {
      const e = ui[lang].form.errors as Record<string, string>;

      for (const c of codes) expect(e[c], `${lang}.${c}`).toBeTruthy();
    }
  });
});
