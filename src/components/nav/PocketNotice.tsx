import { useState } from 'react';
import { t } from '../../lib/i18n';
import { usePocket } from '../../lib/pocket';

// Numbered: whoever closed the first, vaguer version gets to read this one.
const KEY = 'pocket:seen:2';
const copy = {
  label: { pt: 'Edição de bolso', en: 'Pocket edition' },
  title: {
    pt: 'Este site é muito melhor no notebook ou num monitor.',
    en: 'This site is much better on a laptop or a monitor.',
  },
  text: {
    pt: 'O espetáculo completo foi feito para a tela grande. No celular, você vê uma versão mais simples.',
    en: 'The full show was made for a big screen. On a phone, you get a simpler version.',
  },
  close: { pt: 'Entendi', en: 'Got it' },
};

const seen = () => {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
};

/** Says once, on phones, that the site is at its best on a bigger screen. Closing it is remembered. */
export function PocketNotice() {
  const pocket = usePocket();
  const [open, setOpen] = useState(() => !seen());
  if (!pocket || !open) return null;
  return (
    <aside className="pocket-notice" aria-label={t(copy.label)}>
      <p>
        <span className="mono">{t(copy.label)}</span>
        <strong>{t(copy.title)}</strong> {t(copy.text)}
      </p>
      <button
        type="button"
        onClick={() => {
          setOpen(false);
          try {
            localStorage.setItem(KEY, '1');
          } catch {
            // Private mode: it just shows again next time.
          }
        }}
      >
        {t(copy.close)}
      </button>
    </aside>
  );
}
