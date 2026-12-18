import { useEffect, useState } from 'react';
import { Accent } from '../../components/ui/Accent';
import { contact as copy } from '../../content/home';
import { t } from '../../lib/i18n';
import { profile } from '../../content/profile';
import { LIMITS, readDraft, saveDraft, send, TRAP, validate, type Field } from './contactForm';

type Status = 'idle' | 'sending' | 'sent' | 'opened' | 'failed';
const fields: { id: Field; autoComplete?: string; type?: string }[] = [
  { id: 'name', autoComplete: 'name' },
  { id: 'email', autoComplete: 'email', type: 'email' },
  { id: 'message' },
];

export function ContactForm() {
  const [values, setValues] = useState(readDraft);
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [status, setStatus] = useState<Status>('idle');
  const { data, errors } = validate(values);
  useEffect(() => {
    saveDraft(values);
  }, [values]);

  const submit = async (form: HTMLFormElement) => {
    setTouched({ name: true, email: true, message: true });
    if (!data) {
      const first = fields.find(({ id }) => errors[id]);
      if (first) form.querySelector<HTMLElement>(`[name="${first.id}"]`)?.focus();
      return;
    }
    setStatus('sending');
    const trap = form.elements.namedItem(TRAP);
    if (trap instanceof HTMLInputElement && trap.value) {
      setStatus('sent');
      return;
    }
    try {
      const result = await send(data);
      setStatus(result);
      if (result === 'sent') {
        setValues({ name: '', email: '', message: '' });
        setTouched({});
      }
    } catch {
      setStatus('failed');
    }
  };

  const label = {
    idle: copy.send,
    failed: copy.send,
    sending: copy.sending,
    sent: copy.sent,
    opened: copy.opened,
  }[status];

  return (
    <form
      className="form"
      noValidate
      aria-labelledby="form-title"
      onSubmit={(e) => {
        e.preventDefault();
        if (status !== 'sending') void submit(e.currentTarget);
      }}
    >
      <h3 id="form-title" className="form__title">
        <Accent>{t(copy.formTitle)}</Accent>
      </h3>
      {fields.map(({ id, ...input }) => {
        const error = touched[id] ? errors[id] : undefined;
        const shared = {
          id: `contact-${id}`,
          name: id,
          value: values[id],
          required: true,
          maxLength: LIMITS[id],
          'aria-invalid': Boolean(error),
          'aria-describedby': error ? `contact-${id}-error` : undefined,
          onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
            setValues({ ...values, [id]: e.target.value });
            if (status !== 'sending') setStatus('idle');
          },
          onBlur: () => {
            if (values[id]) setTouched({ ...touched, [id]: true });
          },
        };
        return (
          <div key={id} className="form__field">
            <label htmlFor={shared.id} className="mono">
              {t(copy[id])}
            </label>
            {id === 'message' ? (
              <textarea rows={4} {...shared} />
            ) : (
              <input {...input} {...shared} />
            )}
            <p
              id={`contact-${id}-error`}
              className="form__error"
              role={error ? 'alert' : undefined}
            >
              {error}
            </p>
          </div>
        );
      })}
      <div className="form__trap" aria-hidden="true">
        <label htmlFor={`contact-${TRAP}`}>Website</label>
        <input id={`contact-${TRAP}`} name={TRAP} tabIndex={-1} autoComplete="off" />
      </div>
      <button type="submit" className="form__send" data-status={status}>
        {t(label)}
      </button>
      {/* The button says it too, but a label that changes is not read out. */}
      <p className={status === 'failed' ? 'form__error' : 'sr-only'} role="status">
        {status === 'failed' ? t(copy.failed) : status !== 'idle' && t(label)}
      </p>
      {status === 'opened' && (
        <p className="form__fallback">
          {t(copy.noApp)} <a href={`mailto:${profile.email}`}>{profile.email}</a>
        </p>
      )}
    </form>
  );
}
