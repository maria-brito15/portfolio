// Página "Sobre mim" (016 v2, D-113): retrato próprio ao lado do título, uma abertura e seções com
// título e parágrafos. O texto vem de `about.content.ts`; vazio, mostra o aviso "em construção" e os
// caminhos que já existem (currículo e contato). Nenhum texto factual mora aqui.
import { Link } from '../router';
import { useLanguage } from '../i18n/LanguageContext';
import { pathInLang, routeById } from '../data/routes';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { about, aboutHasContent } from '../content/about.content';
import { contact } from '../content/contact.content';
import { pick } from '../content/pick';
import { portfolio } from '../data/portfolio';
import PageHead from '../components/ui/PageHead';
import '../styles/about.css';

export default function About() {
  const { lang, t } = useLanguage();
  const route = routeById('sobre-mim');
  const filled = aboutHasContent();
  const links = (['curriculo', 'contato'] as const)
    .map((id) => routeById(id))
    .filter((r) => r !== undefined);

  useDocumentMeta('sobre-mim');

  return (
    <article className="about" aria-labelledby="sobre-titulo">
      <div className="about__top">
        <PageHead
          id="sobre-titulo"
          className="about__head"
          kicker={portfolio[lang].hero.terminal.name}
          title={route?.label[lang]}
          lead={about.lead ? pick(about.lead, lang) : route?.desc?.[lang]}
        />
        {contact.photo && (
          <figure className="about__portrait">
            <img
              src={contact.photo.path}
              alt={contact.photo.alt[lang]}
              width={contact.photo.width}
              height={contact.photo.height}
              decoding="async"
            />
          </figure>
        )}
      </div>

      {filled ? (
        about.sections.map((section, i) => (
          <section className="about__section" key={section.title.pt} aria-labelledby={`sobre-${i}`}>
            <h2 id={`sobre-${i}`}>{pick(section.title, lang)}</h2>
            <div className="about__text">
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph.pt}>{pick(paragraph, lang)}</p>
              ))}
            </div>
          </section>
        ))
      ) : (
        <div className="about__draft">
          <p>
            <strong>{t.draft.title}.</strong> {t.draft.text}
          </p>
        </div>
      )}

      <nav className="about__next" aria-label={t.ws.home.program}>
        <ul>
          {links.map((r) => (
            <li key={r.id}>
              <Link to={pathInLang(r.path, lang)}>
                <span className="about__next-label">{r.label[lang]}</span>
                <span className="about__next-desc">{r.desc?.[lang]}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </article>
  );
}
