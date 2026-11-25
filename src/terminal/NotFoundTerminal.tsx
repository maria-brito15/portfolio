// Lançador do terminal na 404 (009, TD-010, FR-012). Chunk próprio e minúsculo: o terminal em si
// (`./Terminal`) só é baixado no foco/ponteiro sobre o botão ou no clique. O botão só existe depois
// da hidratação; no HTML estático fica só a altura reservada (sem CLS). A 404 não grava a dica de
// primeira visita: o `Terminal` não usa `hint.ts` (só a `TerminalPage` usa).
import { useEffect, useRef, useState, useSyncExternalStore, type ComponentType } from 'react';
import { useLanguage } from '../i18n/LanguageContext';

type Status = 'closed' | 'loading' | 'open' | 'failed';

const noop = () => () => {};
const loadTerminal = () => import('./Terminal');

export default function NotFoundTerminal() {
  const { t } = useLanguage();
  const hydrated = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
  const [status, setStatus] = useState<Status>('closed');
  const [Term, setTerm] = useState<ComponentType<{ autoFocus?: boolean }> | null>(null);
  const openRef = useRef<HTMLButtonElement>(null);
  const restoreFocus = useRef(false);
  const text = t.terminal;

  // Ao fechar, o foco volta para o botão de abrir.
  useEffect(() => {
    if (status === 'closed' && restoreFocus.current) {
      restoreFocus.current = false;
      openRef.current?.focus();
    }
  }, [status]);

  function prefetch() {
    loadTerminal().catch(() => {});
  }

  function open() {
    if (status === 'loading') return;
    setStatus('loading');
    loadTerminal().then(
      (mod) => {
        setTerm(() => mod.default);
        setStatus('open');
      },
      () => setStatus('failed'),
    );
  }

  function close() {
    restoreFocus.current = true;
    setStatus('closed');
  }

  return (
    <div className="not-found-terminal">
      {hydrated && status === 'open' && Term ? (
        <>
          <button type="button" className="btn" onClick={close}>
            {text.closeOn404}
          </button>
          <Term autoFocus />
        </>
      ) : null}
      {hydrated && status !== 'open' ? (
        <>
          <button
            ref={openRef}
            type="button"
            className="btn"
            aria-busy={status === 'loading'}
            onClick={open}
            onFocus={prefetch}
            onPointerEnter={prefetch}
          >
            {status === 'loading' ? text.opening : text.openOn404}
          </button>
          {status === 'failed' ? <p className="t-err">{text.openFailed}</p> : null}
        </>
      ) : null}
    </div>
  );
}
