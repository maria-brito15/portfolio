import { Link } from '../../router';
import { useLanguage } from '../../i18n/LanguageContext';
import { routeById } from '../../data/routes';
import { isListed } from '../../data/routeStatus';
import type { BlockProps } from './blockProps';

// Atalhos para os destinos principais (spec 013, FR-002). Cada um é uma rota real de routes.ts
// (rótulo e descrição vêm de lá); rascunhos ficam de fora.
const QUICK = ['projetos', 'curriculo', 'academico', 'github', 'contato', 'pessoal', 'terminal'];

export default function QuickAccess({ heading, lead }: BlockProps) {
  const { lang, t } = useLanguage();
  const items = QUICK.map((id) => routeById(id)).filter((r) => r && isListed(r));

  return (
    <section className="home-shelf" aria-labelledby="quick-title">
      <div className="home-shelf__head">
        <h2 id="quick-title" className="home-shelf__title">
          {heading ?? t.ws.home.quick}
        </h2>
      </div>
      {lead && <p className="home-shelf__lead">{lead}</p>}
      <ul className="home-quick">
        {items.map(
          (r) =>
            r && (
              <li key={r.id}>
                <Link to={r.path} className="home-quick__tile">
                  <strong>{r.label[lang]}</strong>
                  {r.desc && <span>{r.desc[lang]}</span>}
                </Link>
              </li>
            ),
        )}
      </ul>
    </section>
  );
}
