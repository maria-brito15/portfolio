import type { ContentContact } from '../content/schema/contact';
import { useLanguage } from '../i18n/LanguageContext';
import { contactText } from '../i18n/contactText';

// Canais diretos de `/contato` (spec 007, FR-007, G-04): e-mail, LinkedIn e GitHub do conteúdo da 003,
// sem emoji e sem o e-mail de serviços (`servicesEmail` não é lido aqui, Q-002). O e-mail é `mailto:`
// simples (001, L-003: sem `?subject=` nem `?body=`); os links externos levam `rel="noopener noreferrer"`.
// `ContactLinks.tsx` continua existindo só para `Services.tsx` (intocável).
export default function ContactChannels({
  contact,
}: {
  contact: Pick<ContentContact, 'email' | 'github' | 'linkedin'>;
}) {
  const { lang } = useLanguage();
  const labels = contactText[lang].channels;

  return (
    <ul className="channels" aria-label={contactText[lang].channelsTitle}>
      <li>
        <a className="clink" href={contact.email}>
          <span className="channel-name">{labels.email}</span>
          <span className="channel-addr">{contact.email.replace(/^mailto:/, '')}</span>
        </a>
      </li>
      <li>
        <a className="clink" href={contact.linkedin} target="_blank" rel="noopener noreferrer">
          <span className="channel-name">{labels.linkedin}</span>
        </a>
      </li>
      <li>
        <a className="clink" href={contact.github} target="_blank" rel="noopener noreferrer">
          <span className="channel-name">{labels.github}</span>
        </a>
      </li>
    </ul>
  );
}
