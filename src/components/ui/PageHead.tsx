import type { ReactNode } from 'react';

// Cabeçalho de página (spec 016, FR-001, FR-019, design §4): sobretítulo opcional, o único `h1` da
// página, introdução e ações. Só apresentação: o texto vem de quem chama (conteúdo ou i18n).
interface PageHeadProps {
  id: string;
  title: ReactNode;
  kicker?: ReactNode;
  lead?: ReactNode;
  meta?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

export default function PageHead({
  id,
  title,
  kicker,
  lead,
  meta,
  actions,
  className,
}: PageHeadProps) {
  return (
    <header className={`page-head${className ? ` ${className}` : ''}`}>
      {kicker && <p className="kicker">{kicker}</p>}
      <h1 id={id} className="page-head__title">
        {title}
      </h1>
      {lead && <p className="page-head__lead">{lead}</p>}
      {meta && <div className="page-head__meta">{meta}</div>}
      {actions && <div className="page-head__actions">{actions}</div>}
    </header>
  );
}
