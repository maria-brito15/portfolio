import { useState } from 'react';
import { t } from '../../lib/i18n';
import { usePocket } from '../../lib/pocket';

const KEY = 'pocket:seen';
const copy = {
  label: { pt: 'Edição de bolso', en: 'Pocket edition' },
  text: {
    pt: 'No celular, o site tem um formato só dele. O espetáculo completo passa numa tela maior.',
    en: 'On phones this site has a layout of its own. The full show plays on a bigger screen.',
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

/** Says once, on phones, that this is a different cut of the site. Closing it is remembered. */
export function PocketNotice() {
  const pocket = usePocket();
  const [open, setOpen] = useState(() => !seen());
  if (!pocket || !open) return null;
  return (
    <aside className="pocket-notice" aria-label={t(copy.label)}>
      <p>
        <strong className="mono">{t(copy.label)}</strong> {t(copy.text)}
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
