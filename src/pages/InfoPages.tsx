// Páginas /agora e /setup (spec 007, FR-015, TD-011): título, descrição e o corpo (ou o aviso "em
// construção"). Rota, rótulo e descrição vêm de routes.ts; o corpo vem do conteúdo da 003
// (`now.content.ts`, `uses.content.ts`). O estado de rascunho segue em routeStatus.ts (módulos antigos).
import type { ReactNode } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { routeById } from '../data/routes';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { ui } from '../i18n/ui';
import { now } from '../content/now.content';
import { uses } from '../content/uses.content';
import type { Lang } from '../types';

function DraftNotice({ lang }: { lang: Lang }) {
  return (
    <p className="draft-note">
      <strong>{ui[lang].draft.title}.</strong> {ui[lang].draft.text}
    </p>
  );
}

const updatedLine = (updated: string | undefined, lang: Lang) =>
  updated ? (
    <p className="t-dim">
      {lang === 'pt' ? 'atualizado em ' : 'updated on '}
      {updated}
    </p>
  ) : null;

function NowContent({ lang }: { lang: Lang }) {
  if (now.items.length === 0) return <DraftNotice lang={lang} />;

  return (
    <div>
      <dl className="t-kv">
        {now.items.map((item) => (
          <div key={item.label.pt}>
            <dt>{item.label[lang]}</dt>
            <dd>{item.text[lang]}</dd>
          </div>
        ))}
      </dl>
      {updatedLine(now.updated, lang)}
    </div>
  );
}

function UsesContent({ lang }: { lang: Lang }) {
  if (uses.groups.length === 0) return <DraftNotice lang={lang} />;

  return (
    <div>
      {uses.groups.map((group) => (
        <div key={group.title.pt} className="t-group">
          <p className="t-dim"># {group.title[lang]}</p>
          <dl className="t-kv">
            {group.items.map((item) => (
              <div key={item.name}>
                <dt>{item.name}</dt>
                <dd>{item.note?.[lang] ?? ''}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
      {updatedLine(uses.updated, lang)}
    </div>
  );
}

function InfoPage({ routeId, body }: { routeId: string; body: (lang: Lang) => ReactNode }) {
  const { lang } = useLanguage();
  const route = routeById(routeId);

  useDocumentMeta(routeId);

  return (
    <>
      <section className="sec info-page">
        <h1>{route?.label[lang]}</h1>
        <p className="t-dim">{route?.desc?.[lang]}</p>
        {body(lang)}
      </section>
    </>
  );
}

export const Now = () => <InfoPage routeId="agora" body={(lang) => <NowContent lang={lang} />} />;
export const Uses = () => <InfoPage routeId="setup" body={(lang) => <UsesContent lang={lang} />} />;
