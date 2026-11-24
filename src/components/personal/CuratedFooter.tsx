import { formatSyncDate } from '../../data/personal/curation';
import { useLanguage } from '../../i18n/LanguageContext';
import { usePersonalText } from '../../i18n/usePersonalText';

// Rodapé de música e teatro (curadoria manual, sem fonte externa): "Atualizado em: <dia> · via
// curadoria da Duda", só a data (sem hora). Sem `updatedAt` legível, fica só "via curadoria da Duda".
export default function CuratedFooter({ updatedAt }: { updatedAt: string }) {
  const { lang } = useLanguage();
  const text = usePersonalText().footer;
  const when = formatSyncDate(updatedAt, lang, 'UTC', false);

  return (
    <footer className="pe-foot">
      <p>
        {when && `${text.updated}: ${when} · `}
        {text.via} {text.sources.manual}
      </p>
    </footer>
  );
}
