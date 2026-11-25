// O terminal novo (009, TD-003, TD-014): introdução (fora do registro), registro `role="log"`
// que só recebe entradas novas, linha de comando e atalhos. Sem autofoco, sem Ctrl+L/Ctrl+C/Esc.
// Importa o próprio CSS (chunk do terminal, fora do `index`). Renomeado para `Terminal.tsx` na T3.1.
import { useEffect, useId, useRef, type FormEvent, type KeyboardEvent } from 'react';
import '../styles/terminal.css';
import { useLanguage } from '../i18n/LanguageContext';
import { useRouter } from '../router';
import { prefersReducedMotion } from '../utils/env';
import { COMMAND_IDS, COMMAND_NAMES } from './blocks';
import TerminalOutput from './TerminalOutput';
import { MAX_INPUT, useTerminal } from './useTerminal';

// `autoFocus` (falso por padrão) só é ligado pela 404, que abre o terminal por pedido do visitante
// e leva o foco para a linha de comando (TD-010). Em `/terminal` continua sem autofoco.
export default function Terminal({ autoFocus = false }: { autoFocus?: boolean }) {
  const { lang, t } = useLanguage();
  const { navigate } = useRouter();
  const { entries, value, change, submit, tab, up, down } = useTerminal({
    lang,
    onNavigate: navigate,
  });
  const text = t.terminal;
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  // Atalho clicado: grava o nome no campo e executa na renderização seguinte, pela mesma
  // função do Enter, e devolve o foco à linha de comando.
  const pendingShortcut = useRef(false);
  const lastId = entries.at(-1)?.id;

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  useEffect(() => {
    if (!pendingShortcut.current) return;
    pendingShortcut.current = false;
    submit();
    inputRef.current?.focus();
  });

  // Depois de cada comando a linha de comando entra na tela, sem animação se o visitante pediu.
  useEffect(() => {
    if (lastId === undefined) return;
    inputRef.current?.scrollIntoView?.({
      block: 'nearest',
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  }, [lastId]);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    submit();
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;

    if (event.key === 'Tab') {
      // Só intercepta quando há o que completar; Shift+Tab e Tab sem candidato seguem o foco.
      if (!event.shiftKey && tab()) event.preventDefault();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      up();
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      down();
    }
  }

  function runShortcut(name: string) {
    pendingShortcut.current = true;
    change(name);
  }

  return (
    <section aria-label={text.title} className="terminal">
      <p className="terminal-intro t-dim">{text.intro}</p>

      <div role="log" aria-live="polite" className="terminal-log">
        {entries.map((entry) => (
          <div key={entry.id} className="terminal-entry">
            <p className="terminal-line">
              <span className="t-prompt t-accent" aria-hidden="true">
                $
              </span>{' '}
              <span className="t-input">{entry.input}</span>
            </p>
            <TerminalOutput blocks={entry.output(lang)} />
          </div>
        ))}
      </div>

      <form className="terminal-form" onSubmit={onSubmit}>
        <label htmlFor={inputId} className="sr-only">
          {text.commandLabel}
        </label>
        <span className="t-prompt t-accent" aria-hidden="true">
          $
        </span>
        <input
          ref={inputRef}
          id={inputId}
          className="terminal-input"
          type="text"
          value={value}
          maxLength={MAX_INPUT}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          enterKeyHint="send"
          onChange={(event) => change(event.target.value)}
          onKeyDown={onKeyDown}
        />
      </form>

      <div role="group" aria-label={text.shortcutsLabel} className="terminal-shortcuts">
        {COMMAND_IDS.map((id) => (
          <button
            key={id}
            type="button"
            className="terminal-shortcut"
            onClick={() => runShortcut(COMMAND_NAMES[id][lang])}
          >
            {COMMAND_NAMES[id][lang]}
          </button>
        ))}
      </div>
    </section>
  );
}
