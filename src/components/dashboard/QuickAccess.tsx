import { Link } from '../../router';
import { useLanguage } from '../../i18n/LanguageContext';
import { pathInLang, routeById } from '../../data/routes';
import SectionHead from '../ui/SectionHead';
import { isListed } from '../../data/routeStatus';
import type { BlockProps } from './blockProps';

// Atalhos para os destinos principais (spec 013, FR-002). Cada um é uma rota real de routes.ts
// (rótulo e descrição vêm de lá); rascunhos ficam de fora.
// Spec 016, FR-011: primeiro os destinos de engenharia (o estudo de caso entra); no fim, o `/pessoal`
// (só quando publicado, 008 CL-02) e o terminal (009), como atalhos, nunca em destaque (princípio 8).
const QUICK = [
  'projetos',
  'curriculo',
  'whatsapp-dispatcher',
  'academico',
  'contato',
  'github',
  'pessoal',
  'terminal',
];

export default function QuickAccess({ heading, lead }: BlockProps) {
  const { lang, t } = useLanguage();
  const items = QUICK.map((id) => routeById(id)).filter((r) => r && isListed(r));

  return (
    <section className="home-shelf" aria-labelledby="quick-title">
      <SectionHead id="quick-title" kicker={t.ws.home.program} title={heading ?? t.ws.home.quick} />
      {lead && <p className="home-shelf__lead">{lead}</p>}
      <ul className="home-quick">
        {items.map(
          (r, i) =>
            r && (
              // O espaço pessoal e o terminal ficam no fim, em escala menor (princípio 8).
              <li
                key={r.id}
                className={
                  r.id === 'pessoal' || r.id === 'terminal' ? 'home-quick__minor' : undefined
                }
              >
                {/* Spec 016, FR-012: o endereço no idioma da página (antes era sempre o português). */}
                <Link to={pathInLang(r.path, lang)} className="home-quick__tile">
                  <span className="home-quick__num" aria-hidden="true">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <strong>{r.label[lang]}</strong>
                  {r.desc && <span className="home-quick__desc">{r.desc[lang]}</span>}
                  <span className="home-quick__arrow" aria-hidden="true">
                    →
                  </span>
                </Link>
              </li>
            ),
        )}
      </ul>
    </section>
  );
}
