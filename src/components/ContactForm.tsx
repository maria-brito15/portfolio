import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FocusEvent,
  type FormEvent,
} from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import {
  classifySendError,
  preloadEmailService,
  sendContactMessage,
} from '../services/emailService';
import {
  CONTACT_LIMITS,
  countChars,
  validateContact,
  type ContactErrors,
  type ContactFields,
} from '../utils/validateContact';

// Formulário de contato (spec 007, T2.5; FR-007 a FR-011, TD-003 a TD-005, Q-D5, Q-D6).
// Os limites vêm de CONTACT_LIMITS; nada é gravado no navegador; só { name, email, message } segue ao serviço.
// T2.6: o servidor rende o formulário e o aviso `mailto:`; o CSS mostra o aviso até o cliente marcar
// `data-ready` no contêiner (só em `useEffect`), e então o formulário. Sem `<noscript>`.
type FieldName = keyof ContactFields;
type Status = 'idle' | 'sending' | 'success' | 'network' | 'rate-limited' | 'error';

const EMPTY: ContactFields = { name: '', email: '', message: '' };
const FIELDS: FieldName[] = ['name', 'email', 'message'];

// Nome da armadilha: não é um nome que o preenchimento automático reconheça (TD-005). Nunca
// `website`, `url`, `company`, `phone` ou `email`.
export const TRAP_FIELD_NAME = 'hp_ack';

function ErrorIcon() {
  return (
    <svg
      className="form-error-icon"
      viewBox="0 0 16 16"
      width="16"
      height="16"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 4.5v4.5M8 11v1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

// `mailto` é o endereço do contato da 003 (`mailto:` simples, sem parâmetros).
export default function ContactForm({ mailto }: { mailto: string }) {
  const { t } = useLanguage();
  const [values, setValues] = useState<ContactFields>(EMPTY);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<Status>('idle');
  const inputs = useRef<Partial<Record<FieldName, HTMLInputElement | HTMLTextAreaElement | null>>>(
    {},
  );
  // Trava síncrona: o estado só atualiza na próxima renderização, então dois
  // envios disparados no mesmo instante passariam pelo teste de `status`.
  const sendingRef = useRef(false);
  const preloaded = useRef(false);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    wrap.current?.setAttribute('data-ready', '');
  }, []);

  function handleFocus(event: FocusEvent<HTMLFormElement>) {
    // Pré-carga do chunk do SDK no primeiro foco de um campo (TD-001): do próprio domínio.
    const tag = (event.target as HTMLElement).tagName;

    if (!preloaded.current && (tag === 'INPUT' || tag === 'TEXTAREA')) {
      preloaded.current = true;
      preloadEmailService();
    }
  }

  function handleChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const name = event.target.name as FieldName;
    const { value } = event.target;

    setValues((v) => ({ ...v, [name]: value }));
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

    // Armadilha para bots, checada ANTES da validação: preenchida = nenhuma chamada ao serviço,
    // nada gravado; mostra a confirmação normal e esvazia (Q-D6, FR-010).
    const trap = event.currentTarget.elements.namedItem(TRAP_FIELD_NAME) as HTMLInputElement | null;

    if (trap?.value) {
      trap.value = '';
      setValues(EMPTY);
      setErrors({});
      setStatus('success');

      return;
    }

    const found = validateContact(values);

    setErrors(found);
    if (Object.keys(found).length) {
      setStatus('idle');

      const firstInvalid = FIELDS.find((f) => found[f]);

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

      // `not-configured` mostra o mesmo que `error`: o motivo técnico não é exposto (design).
      setStatus(kind === 'not-configured' ? 'error' : kind);
    } finally {
      sendingRef.current = false;
    }
  }

  const sending = status === 'sending';
  const count = countChars(values.message);
  const max = CONTACT_LIMITS.message.max;
  const over = count > max;
  const address = mailto.replace(/^mailto:/, '');

  function field(name: FieldName, label: string, props: Record<string, string | number>) {
    const Tag = name === 'message' ? 'textarea' : 'input';
    const isMessage = name === 'message';
    const code = errors[name];
    // Acima do limite o erro é o do contador, ao vivo; os outros vêm da validação.
    const invalid = Boolean(code) || (isMessage && over);
    const errorText =
      isMessage && over
        ? t.form.overLimit(count - max)
        : code
          ? (t.form.errors as Record<string, string>)[code]
          : undefined;
    const errorId = `contact-${name}-error`;
    const counterId = 'contact-message-counter';
    const describedBy = [isMessage ? counterId : null, errorText ? errorId : null]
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
          required
          aria-required="true"
          aria-invalid={invalid}
          aria-describedby={describedBy || undefined}
          {...props}
        />
        {isMessage && (
          <small id={counterId} className={over ? 'form-counter over' : 'form-counter'}>
            {t.form.counter(count, max)}
          </small>
        )}
        {errorText && (
          <small id={errorId} className="form-error">
            <ErrorIcon />
            <span>{errorText}</span>
          </small>
        )}
      </div>
    );
  }

  const mail = <a href={mailto}>{address}</a>;

  return (
    <div className="contact-form-wrap" ref={wrap}>
      <p className="contact-fallback">
        {t.form.fallback} {mail}.
      </p>
      <form
        className="contact-form"
        onSubmit={handleSubmit}
        onFocus={handleFocus}
        noValidate
        aria-labelledby="contact-form-title"
      >
        <h2 id="contact-form-title" className="contact-form-title">
          {t.form.title}
        </h2>
        {field('name', t.form.name, {
          type: 'text',
          autoComplete: 'name',
          placeholder: t.form.namePlaceholder,
        })}
        {field('email', t.form.email, {
          type: 'email',
          autoComplete: 'email',
          inputMode: 'email',
          placeholder: t.form.emailPlaceholder,
        })}
        {field('message', t.form.message, {
          rows: 5,
          placeholder: t.form.messagePlaceholder,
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
          {t.form.send}
        </button>
        <div className="form-status" role="status" aria-live="polite">
          {sending && <p className="form-note">{t.form.sending}</p>}
          {status === 'success' && <p className="form-note success">{t.form.success}</p>}
          {(status === 'error' || status === 'network' || status === 'rate-limited') && (
            <p className="form-note failure">
              {status === 'error' && t.form.failure}
              {status === 'network' && t.form.network}
              {status === 'rate-limited' && t.form.rateLimited} {mail}.
            </p>
          )}
        </div>
      </form>
    </div>
  );
}
