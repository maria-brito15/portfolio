import type { ReactNode } from 'react';
import { Link } from '../../router';

// Cabeçalho de seção (spec 016, design D-003): sobretítulo mono opcional, `h2` em sans na escala de
// seção e o link "mais" à direita. Refina o cabeçalho de catálogo das specs 012 (FR-006) e 015 (FR-005).
interface SectionHeadProps {
  id: string;
  title: ReactNode;
  kicker?: ReactNode;
  more?: { to: string; label: string };
  as?: 'h2' | 'h3';
}

export default function SectionHead({ id, title, kicker, more, as: Tag = 'h2' }: SectionHeadProps) {
  return (
    <div className="section-head">
      {kicker && <p className="kicker">{kicker}</p>}
      <Tag id={id} className="section-head__title">
        {title}
      </Tag>
      {more && (
        <Link to={more.to} className="section-head__more">
          {more.label}
        </Link>
      )}
    </div>
  );
}
