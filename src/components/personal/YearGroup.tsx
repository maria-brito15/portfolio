import type { ReactNode } from 'react';
import { usePersonalText } from '../../i18n/usePersonalText';

// Um ano da prateleira: `<details>` com `<summary>` ("2024 · 37 itens"). O conteúdo fica no HTML
// mesmo fechado (sem JavaScript, FR-015); o `<summary>` é focável e aciona por teclado sozinho.
// Só o grupo mais recente chega com `open` (quem chama decide). Sem relógio e sem texto de conteúdo.
export default function YearGroup({
  ano,
  count,
  ordemIndeterminada,
  open = false,
  children,
}: {
  ano: number | 'sem-data';
  count: number;
  ordemIndeterminada: boolean;
  open?: boolean;
  children: ReactNode;
}) {
  const p = usePersonalText();
  const label = ano === 'sem-data' ? p.shelf.noDate : String(ano);

  return (
    <details className="pe-year" open={open}>
      <summary className="pe-year-summary">{`${label} · ${p.shelf.count(count)}`}</summary>
      {ordemIndeterminada && <p className="pe-year-note">{p.shelf.orderNote}</p>}
      {children}
    </details>
  );
}
