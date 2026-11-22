import type { ContentContact } from '../content/schema/contact';
import { contact } from '../content/contact.content';
import ContactChannels from '../components/ContactChannels';
import ContactForm from '../components/ContactForm';
import SectionTitle from '../components/ui/SectionTitle';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useLanguage } from '../i18n/LanguageContext';
import { contactText } from '../i18n/contactText';
import '../styles/contact.css';

// Contato (spec 007, FR-007, FR-013). Título, frase de abertura (texto de interface), canais diretos do
// conteúdo da 003, a nota "Respondo por e-mail" e o formulário. Não lê `servicesEmail` (Q-002).
export function ContactView({
  data,
}: {
  data: Pick<ContentContact, 'email' | 'github' | 'linkedin'>;
}) {
  const { lang } = useLanguage();
  const text = contactText[lang];

  return (
    <section className="contact-wrap" id="contato" aria-labelledby="contato-title">
      <div className="cinner">
        <SectionTitle as="h1" id="contato-title" label={text.label} center>
          {text.titlePre}
          <em>{text.titleEm}</em>
          {text.titlePost}
        </SectionTitle>
        <p className="contact-text">{text.intro}</p>
        <ContactChannels contact={data} />
        <p className="reply-note">{text.replyNote}</p>
        <ContactForm email={data.email} />
      </div>
    </section>
  );
}

export default function Contact() {
  useDocumentMeta('contato');

  return <ContactView data={contact} />;
}
