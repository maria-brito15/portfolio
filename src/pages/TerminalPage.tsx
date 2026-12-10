// Página /terminal nova (spec 009, T2.4, TD-009, TD-012, TD-014). Renomeada para `TerminalPage.tsx` na
// T3.1. O `main` vem da casca `bare` (002); aqui dentro, na ordem do foco: "Sair do terminal",
// `h1`, dica, o terminal (só no cliente), a lista de páginas em texto normal e o aviso sem JavaScript.
// O HTML estático traz tudo menos o terminal: um campo que não faz nada sem JavaScript enganaria.
import { useId, useSyncExternalStore } from 'react';
import { Link } from '../router';
import { useLanguage } from '../i18n/LanguageContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import Terminal from '../terminal/Terminal';
import { useTerminalHint } from '../terminal/hint';
import { menuRoutes, pageHref } from '../terminal/sources';

// `false` no HTML gerado e na hidratação, `true` depois (mesmo padrão do `NotFound`).
const noop = () => () => {};

export default function TerminalPage() {
  const { lang, t } = useLanguage();
  const text = t.terminal;
  const hydrated = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
  // `true` quando a dica já foi vista em visita anterior: esconde, sem trocar o servidor (G-10).
  const hintSeen = useTerminalHint();
  const pagesId = useId();

  useDocumentMeta('terminal');

  return (
    <div className="tpage">
      <Link to={pageHref('home', lang)} className="tpage-exit">
        {text.exit}
      </Link>
      <h1>{text.title}</h1>
      <p className="tpage-hint t-dim" hidden={hintSeen}>
        {text.hint}
      </p>

      {/* Espaço do terminal reservado desde o 1º desenho (só com JavaScript, `html.js`): sem ele,
          a lista de páginas descia ~300 px quando o terminal montava (CLS 0,22, achado na T5.2). */}
      <div className="tpage-term-slot">{hydrated && <Terminal />}</div>

      <nav aria-labelledby={pagesId} className="tpage-pages">
        <p id={pagesId} className="t-dim">
          {text.pagesLabel}
        </p>
        <ul>
          {menuRoutes(lang).map((route) => (
            <li key={route.id}>
              <Link to={route.href}>{route.label}</Link>
              {route.desc ? <span className="t-dim"> {route.desc}</span> : null}
            </li>
          ))}
        </ul>
      </nav>

      <noscript>
        <p>{text.noJs}</p>
      </noscript>
    </div>
  );
}
