import ContactChannels from '../components/ContactChannels';
import ContactForm from '../components/ContactForm';
import { contact as realContact } from '../content/contact.content';
import type { ContentContact } from '../content/schema/contact';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useLanguage } from '../i18n/LanguageContext';

// Contato (spec 007, T2.4, FR-007, FR-013). Só lê o contato da 003; título, frase de abertura e nota
// vêm de `ui.ts`. O formulário (T2.5) recebe o `mailto:` do contato; o fallback sem JavaScript é da T2.6.
export const CONTACT_SECTION_IDS = { channels: 'canais' } as const;

export function ContactView({ content }: { content: ContentContact }) {
  const { t } = useLanguage();
  const c = t.contact;
  const titleId = `${CONTACT_SECTION_IDS.channels}-title`;

  return (
    <div className="contact-page">
      <header className="doc-head">
        <h1>{c.title}</h1>
        <p className="doc-muted">{c.intro}</p>
      </header>

      <section id={CONTACT_SECTION_IDS.channels} aria-labelledby={titleId}>
        <h2 id={titleId}>{c.channelsTitle}</h2>
        <ContactChannels contact={content} />
        <p className="doc-muted">{c.replyNote}</p>
      </section>

      <ContactForm mailto={content.email} />
    </div>
  );
}

export default function Contact() {
  useDocumentMeta('contato');

  return <ContactView content={realContact} />;
}
