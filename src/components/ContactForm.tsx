import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { contactText } from '../i18n/contactText';
import {
  classifySendError,
  logSendFailure,
  preloadEmailService,
  sendContactMessage,
} from '../services/emailService';
import {
  countChars,
  overLimit,
  validateContact,
  type ContactErrorCode,
  type ContactErrors,
  type ContactFields,
} from '../utils/validateContact';

// Formulário de contato (spec 007, FR-007 a FR-011, NFR-001 a NFR-003, TD-003 a TD-005, Q-D5, Q-D6).
// `noValidate`: o erro é o do site, com ícone e texto ligado ao campo. Sem `maxLength` (cortaria texto
// colado em silêncio): o contador mostra "N / 5000" e, acima do limite, vira erro e o envio é recusado.
type FieldName = keyof ContactFields;
type Status = 'idle' | 'sending' | 'success' | 'network' | 'rate-limited' | 'error';

const EMPTY: ContactFields = { name: '', email: '', message: '' };
const FIELDS: FieldName[] = ['name', 'email', 'message'];

// Armadilha (TD-005): o nome NÃO pode ser um que o preenchimento automático reconheça (`website`, `url`,
// `company`, `phone`, `email`...), senão um gerenciador de senhas preencheria e uma pessoa real seria
// descartada. Exportado para o teste conferir que não está na lista proibida.
export const TRAP_FIELD_NAME = 'campo_extra';

function ErrorIcon() {
  return (
    <svg
      className="form-error-icon"
      width="14"
      height="14"
      viewBox="0 0 16 16"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 4.5v4.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="8" cy="11.3" r="1" fill="currentColor" />
    </svg>
  );
}

export default function ContactForm({ email }: { email: string }) {
  const { lang } = useLanguage();
  const text = contactText[lang].form;
  const [values, setValues] = useState<ContactFields>(EMPTY);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<Status>('idle');
  const inputs = useRef<Partial<Record<FieldName, HTMLInputElement | HTMLTextAreaElement | null>>>(
    {},
  );
  // Trava síncrona: o estado só atualiza na próxima renderização, então dois envios disparados no
  // mesmo instante passariam pelo teste de `status`.
  const sendingRef = useRef(false);
  const preloaded = useRef(false);

  const sending = status === 'sending';
  const over = overLimit('message', values.message);

  // Primeiro foco em qualquer campo: baixa o chunk do SDK (do nosso domínio) para o envio não custar
  // INP. Nenhum terceiro é contatado antes do envio.
  function handleFocus() {
    if (preloaded.current) return;
    preloaded.current = true;
    preloadEmailService();
  }

  function handleChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    if (sendingRef.current) return;

    const name = event.target.name as FieldName;
    const { value } = event.target;

    setValues((current) => ({ ...current, [name]: value }));
    // Depois do primeiro envio, o erro do campo some assim que ele fica válido.
    if (errors[name]) {
      setErrors((current) => {
        const next = { ...current };
        const code = validateContact({ ...values, [name]: value })[name];

        if (code) next[name] = code;
        else delete next[name];

        return next;
      });
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sendingRef.current) return;

    // Armadilha: campo que pessoas nunca veem nem focam. Checada ANTES da validação. Preenchida = nenhuma
    // chamada ao serviço, nada gravado; mostra a confirmação normal e esvazia (descarte sem aviso, Q-D6).
    const trap = event.currentTarget.elements.namedItem(TRAP_FIELD_NAME) as HTMLInputElement | null;

    if (trap?.value) {
      setValues(EMPTY);
      setErrors({});
      setStatus('success');

      return;
    }

    const found = validateContact(values);

    setErrors(found);
    if (Object.keys(found).length > 0) {
      setStatus('idle');

      const firstInvalid = FIELDS.find((field) => found[field]);

      if (firstInvalid) inputs.current[firstInvalid]?.focus();

      return;
    }

    sendingRef.current = true;
    setStatus('sending');
    try {
      await sendContactMessage({
        name: values.name.trim(),
        email: values.email.trim(),
        message: values.message.trim(),
      });
      setValues(EMPTY);
      setStatus('success');
    } catch (error) {
      const kind = classifySendError(error);

      if (kind !== 'not-configured') logSendFailure(error);
      // `not-configured` mostra o mesmo que `error`: o motivo técnico não é exposto (design, Estados).
      setStatus(kind === 'not-configured' ? 'error' : kind);
    } finally {
      sendingRef.current = false;
    }
  }

  function errorText(code: ContactErrorCode, name: FieldName) {
    const message = text.errors[code];

    return typeof message === 'function' ? message(overLimit(name, values[name])) : message;
  }

  function field(name: FieldName, label: string, props: Record<string, string | number>) {
    const Tag = name === 'message' ? 'textarea' : 'input';
    // Acima do limite o erro aparece na hora (derivado do texto), sem esperar o envio (TD-004).
    const code: ContactErrorCode | undefined =
      errors[name] ?? (name === 'message' && over > 0 ? 'messageLong' : undefined);
    const errorId = `contact-${name}-error`;
    const counterId = 'contact-message-count';
    const describedBy = [code ? errorId : null, name === 'message' ? counterId : null]
      .filter(Boolean)
      .join(' ');

    return (
      <div className="form-field">
        <label htmlFor={`contact-${name}`}>{label}</label>
        <Tag
          ref={(el: HTMLInputElement | HTMLTextAreaElement | null) => {
            inputs.current[name] = el;
          }}
          id={`contact-${name}`}
          name={name}
          value={values[name]}
          onChange={handleChange}
          readOnly={sending}
          aria-required="true"
          aria-invalid={Boolean(code)}
          aria-describedby={describedBy || undefined}
          {...props}
        />
        {name === 'message' && (
          <p
            id={counterId}
            className={`form-counter${over > 0 ? ' is-over' : ''}`}
            data-over={over > 0 ? '' : undefined}
          >
            {text.counter(countChars(values.message))}
          </p>
        )}
        {code && (
          <small
            id={errorId}
            className="form-error"
            role={code === 'messageLong' && !errors.message ? 'alert' : undefined}
          >
            <ErrorIcon />
            <span>{errorText(code, name)}</span>
          </small>
        )}
      </div>
    );
  }

  const mail = <a href={email}>{email.replace(/^mailto:/, '')}</a>;
  const failure =
    status === 'error' ? text.failure : status === 'network' ? text.network : text.rateLimited;

  return (
    <form
      className="contact-form"
      onSubmit={handleSubmit}
      onFocusCapture={handleFocus}
      noValidate
      aria-labelledby="contact-form-title"
    >
      <h2 id="contact-form-title" className="contact-form-title">
        {text.title}
      </h2>
      {field('name', text.name, {
        type: 'text',
        autoComplete: 'name',
        placeholder: text.namePlaceholder,
      })}
      {field('email', text.email, {
        type: 'email',
        autoComplete: 'email',
        inputMode: 'email',
        placeholder: text.emailPlaceholder,
      })}
      {field('message', text.message, {
        rows: 5,
        placeholder: text.messagePlaceholder,
      })}
      <div className="hp-field" aria-hidden="true" inert>
        <input
          type="text"
          name={TRAP_FIELD_NAME}
          tabIndex={-1}
          autoComplete="off"
          defaultValue=""
        />
      </div>
      <button className="btn" type="submit" aria-disabled={sending} aria-busy={sending}>
        {sending ? text.sending : text.send}
      </button>
      <div className="form-status" role="status" aria-live="polite">
        {status === 'success' && <p className="form-note success">{text.success}</p>}
        {(status === 'error' || status === 'network' || status === 'rate-limited') && (
          <p className="form-note failure">
            {failure} {mail}.
          </p>
        )}
      </div>
    </form>
  );
}
