import { useEffect, useId, useRef, useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';

// Acima deste tamanho (em caracteres) a descrição é "longa": nasce recolhida (TD-007). O valor é o
// do ExperienceCard que este componente substitui.
export const EXPANDABLE_TEXT_LIMIT = 160;

// Recolher e expandir (FR-002, TD-007). O servidor renderiza o texto inteiro, a classe `clamped` e o
// botão; o CSS (resume.css) só aplica o recorte e mostra o botão sob `[data-ready]`, posto aqui em
// `useEffect` depois da hidratação (não pela classe `js` do <html>, que existe antes do pacote).
// Sem JavaScript, ou com o pacote falho, o texto aparece inteiro e sem botão. O recorte é visual: o
// texto completo continua na árvore de acessibilidade.
export default function ExpandableText({ text, className }: { text: string; className?: string }) {
  const { t } = useLanguage();
  const id = useId();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const long = text.length > EXPANDABLE_TEXT_LIMIT;

  // Atributo posto direto no DOM (sem estado): o HTML do servidor e a 1ª renderização são idênticos.
  useEffect(() => {
    root.current?.setAttribute('data-ready', '');
  }, []);

  return (
    <div ref={root} className="expandable">
      <p
        id={id}
        className={`expandable-body${className ? ` ${className}` : ''}${long && !open ? ' clamped' : ''}`}
      >
        {text}
      </p>
      {long && (
        <button
          type="button"
          className="expandable-more no-print"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? t.expandable.less : t.expandable.more}
        </button>
      )}
    </div>
  );
}
