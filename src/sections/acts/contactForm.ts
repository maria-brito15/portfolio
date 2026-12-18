import * as z from 'zod/mini';
import { contact } from '../../content/home';
import { profile } from '../../content/profile';
import { t } from '../../lib/i18n';

const { errors } = contact;

/** Longest accepted value per field. The fields stop typing there too. */
export const LIMITS = { name: 120, email: 254, message: 5000 } as const;

/**
 * A field people never see or reach, but form-filling bots do. Anything typed in it means the
 * message is dropped, while the bot is told it went through.
 */
export const TRAP = 'website';

export const messageSchema = z.object({
  name: z.string().check(z.trim(), z.minLength(1, t(errors.name)), z.maxLength(LIMITS.name)),
  email: z.string().check(z.trim(), z.email(t(errors.email)), z.maxLength(LIMITS.email)),
  message: z
    .string()
    .check(
      z.trim(),
      z.minLength(10, t(errors.message)),
      z.maxLength(LIMITS.message, t(errors.long)),
    ),
});
export type Message = z.infer<typeof messageSchema>;
export type Field = keyof Message;

export function validate(values: Record<Field, string>) {
  const result = messageSchema.safeParse(values);
  if (result.success) return { data: result.data, errors: {} as Partial<Record<Field, string>> };
  const found: Partial<Record<Field, string>> = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as Field;
    found[field] ??= issue.message;
  }
  return { data: null, errors: found };
}

export function mailto({ name, email, message }: Message) {
  const subject = encodeURIComponent(`Portfolio: ${name}`);
  const body = encodeURIComponent(`${message}\n\n${name}\n${email}`);
  return `mailto:${profile.email}?subject=${subject}&body=${body}`;
}

/** Sends through EmailJS, or opens the visitor's own email app while its keys are not set. */
export async function send(message: Message): Promise<'sent' | 'opened'> {
  const env = import.meta.env;
  const service = env.VITE_EMAILJS_SERVICE_ID as string | undefined;
  const template = env.VITE_EMAILJS_TEMPLATE_ID as string | undefined;
  const publicKey = env.VITE_EMAILJS_PUBLIC_KEY as string | undefined;
  if (!service || !template || !publicKey) {
    window.location.href = mailto(message);
    return 'opened';
  }
  const { default: emailjs } = await import('@emailjs/browser');
  await emailjs.send(service, template, { ...message }, { publicKey });
  return 'sent';
}

const DRAFT = 'contact:draft';
const empty: Record<Field, string> = { name: '', email: '', message: '' };

/** What was typed survives a look at another page. It never leaves this tab. */
export function readDraft(): Record<Field, string> {
  try {
    const saved = JSON.parse(sessionStorage.getItem(DRAFT) ?? '{}') as Partial<typeof empty>;
    return { ...empty, ...saved };
  } catch {
    return empty;
  }
}
export function saveDraft(values: Record<Field, string>) {
  try {
    if (Object.values(values).some(Boolean)) sessionStorage.setItem(DRAFT, JSON.stringify(values));
    else sessionStorage.removeItem(DRAFT);
  } catch {
    // Storage can be switched off: the form works the same, without a draft.
  }
}
