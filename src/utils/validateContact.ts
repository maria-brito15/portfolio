// Validação do formulário de contato (spec 007, TD-003, TD-004, Q-D5): função pura, sem zod (o zod nunca
// vai ao navegador, spec 001 TD-001). Os limites vivem só aqui: a validação, o contador, o texto de erro
// e os testes leem esta constante.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const CONTACT_LIMITS = {
  name: { min: 2, max: 100 },
  email: { max: 254 },
  message: { min: 10, max: 5000 },
} as const;

/** Tamanho em pontos de código do texto aparado: emoji e letra composta contam um (TD-004). */
export function countChars(text: string): number {
  return [...text.trim()].length;
}

export interface ContactFields {
  name: string;
  email: string;
  message: string;
}

// Códigos de erro; os textos (PT e EN) ficam em `src/i18n/contactText.ts`.
export type ContactErrorCode =
  | 'nameRequired'
  | 'nameShort'
  | 'nameLong'
  | 'emailRequired'
  | 'emailInvalid'
  | 'emailLong'
  | 'messageRequired'
  | 'messageShort'
  | 'messageLong';

export type ContactErrors = Partial<Record<keyof ContactFields, ContactErrorCode>>;

/** Quantos caracteres passam do limite do campo (0 quando não passa). */
export function overLimit(field: keyof ContactFields, text: string): number {
  return Math.max(0, countChars(text) - CONTACT_LIMITS[field].max);
}

/** Retorna `{ campo: código }`; vazio quando tudo está válido. */
export function validateContact({ name, email, message }: ContactFields): ContactErrors {
  const errors: ContactErrors = {};
  const nameSize = countChars(name);
  const emailSize = countChars(email);
  const messageSize = countChars(message);

  if (nameSize === 0) errors.name = 'nameRequired';
  else if (nameSize < CONTACT_LIMITS.name.min) errors.name = 'nameShort';
  else if (nameSize > CONTACT_LIMITS.name.max) errors.name = 'nameLong';

  if (emailSize === 0) errors.email = 'emailRequired';
  else if (!EMAIL_PATTERN.test(email.trim())) errors.email = 'emailInvalid';
  else if (emailSize > CONTACT_LIMITS.email.max) errors.email = 'emailLong';

  if (messageSize === 0) errors.message = 'messageRequired';
  else if (messageSize < CONTACT_LIMITS.message.min) errors.message = 'messageShort';
  else if (messageSize > CONTACT_LIMITS.message.max) errors.message = 'messageLong';

  return errors;
}
