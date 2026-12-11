import { Link } from '../router';
import { useLanguage } from '../i18n/LanguageContext';
import { portfolio } from '../data/portfolio';
import { now } from '../data/now';
import { pathInLang, routeById } from '../data/routes';
import { contact } from '../content/contact.content';
import { credits } from '../content/credits.content';
import { pick } from '../content/pick';
import { HOME, type HomeAction } from '../data/homeLayout';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import HomeSections from '../components/dashboard/HomeSections';
import '../styles/catalog.css';
import '../styles/home.css';

// A home como abertura (spec 013 FR-002; 016 FR-010, FR-011, D-101): abertura em grade de 12 colunas
// (nome, retrato próprio, introdução e foco), os blocos da composição (`homeLayout.ts`) e um fechamento com o contato. Tudo
// vem do conteúdo e do i18n: nenhum texto factual mora aqui.
export default function Home() {
  const { lang, t } = useLanguage();
  const c = portfolio[lang];
  const h = t.ws.home;
  const focus = now.items[0];
  const actions: [HomeAction, 'primary' | 'plain'][] = [
    [HOME.primary, 'primary'],
    ...HOME.secondary.map((a): [HomeAction, 'plain'] => [a, 'plain']),
  ];
  const href = (action: HomeAction) => {
    const route = routeById(action.route);

    if (!route) return undefined;

    const path = pathInLang(route.path, lang);

    return action.anchor ? `${path}#${action.anchor}` : path;
  };
  const contactRoute = routeById('contato');
  const email = contact.email.replace(/^mailto:/, '');

  useDocumentMeta('home');

  return (
    <div className="home">
      {/* Abertura (016 v2, D-101): uma faixa de claquete com dado real, o nome em escala de cartaz
          numa grade de 12 colunas, o retrato próprio ao lado e o foco atual como letreiro. */}
      <header className="home-hero" id="inicio">
        <p className="home-hero__slate">
          <span>{c.hero.tag}</span>
          <span>{pick(credits.shotIn, lang)}</span>
        </p>
        <div className="home-hero__stage">
          <h1 id="inicio-title" className="home-hero__title">
            <span className="home-hero__hello">{h.hello} </span>
            {c.hero.terminal.name.split(' ').map((word, i, words) => (
              <span className="home-hero__word" key={word + i}>
                {word}
                {i < words.length - 1 ? ' ' : ''}
              </span>
            ))}
          </h1>
          {/* Foto própria do conteúdo (spec 004, FR-002), recortada em 4:5 por CSS (016 TD-004). */}
          {contact.photo && (
            <figure className="home-hero__portrait">
              <span className="home-hero__frame">
                <img
                  className="home-hero__photo"
                  src={contact.photo.path}
                  alt={contact.photo.alt[lang]}
                  width={contact.photo.width}
                  height={contact.photo.height}
                  fetchPriority="high"
                />
              </span>
            </figure>
          )}
          <div className="home-hero__intro">
            <p className="home-hero__roles">
              {c.hero.terminal.roles.map((role) => (
                <span key={role}>{role}</span>
              ))}
            </p>
            <p className="home-hero__sub">{c.hero.sub}</p>
            <ul className="home-hero__cta">
              {actions.map(([action, kind]) => {
                const to = href(action);

                if (!to) return null;

                return (
                  <li key={`${action.route}#${action.anchor ?? ''}`}>
                    <Link to={to} className={kind === 'primary' ? 'btn' : 'btn-o'}>
                      {action.label[lang]}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
        {focus && (
          <p className="home-hero__focus">
            <strong>{h.focus}</strong> <span>{focus.text[lang]}</span>
          </p>
        )}
      </header>

      <HomeSections />

      {/* Fechamento (016 FR-011): o convite da página de contato, com o caminho e o e-mail. */}
      {contactRoute && (
        <section className="home-close" aria-labelledby="home-close-title">
          <h2 id="home-close-title" className="home-close__title">
            {t.contact.title}
          </h2>
          <div className="home-close__body">
            <p className="home-close__text">{t.contact.intro}</p>
            <div className="home-close__actions">
              <Link to={pathInLang(contactRoute.path, lang)} className="btn">
                {contactRoute.label[lang]}
              </Link>
              <a className="home-close__mail" href={contact.email}>
                {email}
              </a>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
