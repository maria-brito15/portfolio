import type { ContentContact } from '../content/schema/contact';
import { useLanguage } from '../i18n/LanguageContext';

// Canais diretos de `/contato` (spec 007, T2.4, FR-007; design G-04). Lê só o contato da 003: e-mail,
// GitHub e LinkedIn. Não recebe o e-mail de serviços (Q-002) e não usa emoji. `ContactLinks.tsx`, que o
// Serviços ainda chama, não muda.
export type ChannelsContent = Pick<ContentContact, 'email' | 'github' | 'linkedin'>;

// O endereço mostrado é o próprio `href` sem o esquema (o mockup mostra "github.com/..."): mesmo dado.
// Spec 017: sem `www.` e sem a barra final, como no terminal (`profileValue`).
const visible = (href: string) =>
  href
    .replace(/^(mailto:|https?:\/\/)/, '')
    .replace(/^www\./, '')
    .replace(/\/$/, '');

export default function ContactChannels({ contact }: { contact: ChannelsContent }) {
  const { t } = useLanguage();
  const c = t.contact;
  const channels = [
    { key: 'email', label: c.channelEmail, href: contact.email, external: false },
    { key: 'github', label: c.channelGithub, href: contact.github, external: true },
    { key: 'linkedin', label: c.channelLinkedin, href: contact.linkedin, external: true },
  ];

  return (
    <ul className="contact-channels">
      {channels.map((ch) => (
        <li key={ch.key}>
          <a
            href={ch.href}
            {...(ch.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          >
            <span className="contact-channel-label">{ch.label}</span>
            <span className="contact-channel-value">{visible(ch.href)}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
