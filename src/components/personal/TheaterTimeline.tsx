import { theater, type TheaterData } from '../../data/personal/theater';
import { formatDay, groupByYearOf } from '../../data/personal/review';
import { useLanguage } from '../../i18n/LanguageContext';
import { usePersonalText } from '../../i18n/usePersonalText';
import AttributionFooter from './AttributionFooter';
import EditorialSection from './EditorialSection';
import { Empty } from './States';

// Teatro (CL-24): linha do tempo por ano, da peça mais recente à mais antiga, com a data, o
// título, companhia, local e cidade (só o que a Duda informou) e uma nota curta. Peça sem data
// vai ao fim, no grupo "Sem data". Lê `data/personal/theater.ts` direto (sem carregando nem erro).
export default function TheaterTimeline({
  data = theater,
  hideEmpty = false,
}: {
  data?: TheaterData;
  // A página já mostra outras seções (vivências…): sem peças, não repete "nada registrado".
  hideEmpty?: boolean;
}) {
  const { lang } = useLanguage();
  const p = usePersonalText();
  const text = p.theater;

  return (
    <>
      {data.visits.length === 0
        ? !hideEmpty && <Empty>{text.empty}</Empty>
        : groupByYearOf(data.visits, (v) => v.date).map((group) => (
            <EditorialSection
              key={group.key}
              title={group.key === 'undated' ? text.undated : group.key}
            >
              <ol className="pe-entries pe-entries--dated">
                {group.items.map((visit) => {
                  const where = [visit.company, visit.venue, visit.city].filter(Boolean);

                  return (
                    <li key={visit.id}>
                      <span className="pe-num">
                        {visit.date ? formatDay(visit.date, lang) : ''}
                      </span>
                      <div>
                        <p className="pe-entry-title">{visit.title}</p>
                        <p className="pe-entry-meta">
                          {where.length > 0 && <span>{where.join(' · ')}</span>}
                        </p>
                        {visit.note && (
                          <p className="pe-entry-note">
                            <span className="pe-kicker">{text.note}</span> {visit.note[lang]}
                          </p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </EditorialSection>
          ))}
      <AttributionFooter feed={{ updatedAt: data.updated ?? '', source: 'manual' }} />
    </>
  );
}
