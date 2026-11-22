import { useState } from 'react';
import { useHydrated } from '../hooks/useHydrated';
import { useLanguage } from '../i18n/LanguageContext';
import { expandableText } from '../i18n/resumeText';

// Acima deste tamanho (em caracteres) a descrição nasce recolhida (spec 007, TD-007). Constante
// nomeada: a mesma regra vale no servidor e no cliente, então o HTML pré-renderizado já traz a classe
// `clamped` e o botão nos mesmos textos que o cliente vai renderizar (sem divergência de hidratação).
export const EXPANDABLE_LIMIT = 160;

/**
 * Texto longo com "Mostrar mais/menos" que degrada sem JavaScript (FR-002).
 *
 * O servidor entrega o texto inteiro, a classe `clamped` e o botão no HTML. O recorte e o botão só
 * valem sob `[data-ready]`, posto depois da hidratação (`useHydrated`) (o mesmo critério da TD-002, e
 * não a classe `js` do `<html>`): sem JavaScript, ou com o pacote falho, o texto aparece inteiro e sem
 * botão. O texto completo fica sempre na árvore de acessibilidade (o recorte é só visual).
 */
export default function ExpandableText({
  id,
  text,
  className = 'xp-desc',
}: {
  /** Identificador do parágrafo, ligado ao botão por `aria-controls`. */
  id: string;
  text: string;
  className?: string;
}) {
  const { lang } = useLanguage();
  const labels = expandableText[lang];
  const [open, setOpen] = useState(false);
  const ready = useHydrated();
  const long = text.length > EXPANDABLE_LIMIT;

  return (
    <div className="xt" data-ready={ready ? '' : undefined}>
      <p id={id} className={`${className}${long && !open ? ' clamped' : ''}`}>
        {text}
      </p>
      {long && (
        <button
          type="button"
          className="xp-more no-print"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? labels.less : labels.more}
        </button>
      )}
    </div>
  );
}
