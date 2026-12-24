import { faqs } from '../../content/faqs';
import { study as copy } from '../../content/projectsPage';
import { t } from '../../lib/i18n';

export function Faq({ id }: { id: string }) {
  return (
    <section className="case__part" aria-labelledby="faq">
      <h3 id="faq">{t(copy.faq)}</h3>
      <div className="faq">
        {faqs[id]?.map(({ ask, answer }) => (
          <details key={ask.en}>
            <summary>{t(ask)}</summary>
            <p className="case__text">{t(answer)}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
