const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Única fonte dos limites do formulário (spec 007, TD-003/TD-004, Q-D5).
// Validação, contador e textos de erro (src/i18n/ui.ts) leem daqui.
export const CONTACT_LIMITS = {
  name: { min: 2, max: 100 },
  email: { max: 254 },
  message: { min: 10, max: 5000 },
} as const;

// Conta pontos de código do texto aparado: emoji vale 1 (TD-004).
export function countChars(text: string): number {
  return [...text.trim()].length;
}

// Retorna um objeto { campo: códigoDoErro }; vazio quando tudo está válido.
// Os códigos são traduzidos em src/i18n/ui.ts (form.errors).
export interface ContactFields {
  name: string;
  email: string;
  message: string;
}

export type ContactErrors = Partial<Record<keyof ContactFields, string>>;

export function validateContact({ name, email, message }: ContactFields) {
  const errors: ContactErrors = {};
  const n = countChars(name);
  const e = email.trim();
  const m = countChars(message);

  if (!n) errors.name = 'nameRequired';
  else if (n < CONTACT_LIMITS.name.min) errors.name = 'nameShort';
  else if (n > CONTACT_LIMITS.name.max) errors.name = 'nameLong';

  if (!e) errors.email = 'emailRequired';
  else if (!EMAIL_PATTERN.test(e)) errors.email = 'emailInvalid';
  else if (countChars(e) > CONTACT_LIMITS.email.max) errors.email = 'emailLong';

  if (!m) errors.message = 'messageRequired';
  else if (m < CONTACT_LIMITS.message.min) errors.message = 'messageShort';
  else if (m > CONTACT_LIMITS.message.max) errors.message = 'messageLong';

  return errors;
}
