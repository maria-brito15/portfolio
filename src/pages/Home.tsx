import { Link } from '../router';
import { useLanguage } from '../i18n/LanguageContext';
import { portfolio } from '../data/portfolio';
import { now } from '../data/now';
import { routeById } from '../data/routes';
import { contact } from '../content/contact.content';
import { HOME, type HomeAction } from '../data/homeLayout';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import HomeSections from '../components/dashboard/HomeSections';
import '../styles/catalog.css';
import '../styles/home.css';

// A home como abertura de site de cinema (spec 013, FR-002): destaque com apresentação, foco atual e
// ações, depois os blocos da composição (`homeLayout.ts`): prateleira de pôsteres, atalhos e GitHub.
export default function Home() {
  const { lang, t } = useLanguage();
  const c = portfolio[lang];
  const h = t.ws.home;
  const focus = now.items[0];
  const actions: [HomeAction, 'primary' | 'plain'][] = [
    [HOME.primary, 'primary'],
    ...HOME.secondary.map((a): [HomeAction, 'plain'] => [a, 'plain']),
  ];

  useDocumentMeta('home');

  return (
    <div className="home">
      <header className="home-hero" id="inicio">
        {/* Foto própria do conteúdo (spec 004, FR-002); sem foto, o espaço some. */}
        {contact.photo && (
          <img
            className="home-hero__photo"
            src={contact.photo.path}
            alt={contact.photo.alt[lang]}
            width={contact.photo.width}
            height={contact.photo.height}
            fetchPriority="high"
          />
        )}
        <p className="home-hero__eyebrow">{c.hero.tag}</p>
        <h1 id="inicio-title" className="home-hero__title">
          <span className="home-hero__hello">{h.hello} </span>
          {c.hero.terminal.name}
        </h1>
        <p className="home-hero__roles">{c.hero.terminal.roles.join(' · ')}</p>
        <p className="home-hero__sub">{c.hero.sub}</p>
        {focus && (
          <p className="home-hero__focus">
            <strong>{h.focus}:</strong> {focus.text[lang]}
          </p>
        )}
        <ul className="home-hero__cta">
          {actions.map(([action, kind]) => {
            const route = routeById(action.route);

            if (!route) return null;

            return (
              <li key={`${action.route}#${action.anchor ?? ''}`}>
                <Link
                  to={action.anchor ? `${route.path}#${action.anchor}` : route.path}
                  className={kind === 'primary' ? 'btn' : 'btn-o'}
                >
                  {action.label[lang]}
                </Link>
              </li>
            );
          })}
        </ul>
      </header>

      <HomeSections />
    </div>
  );
}
