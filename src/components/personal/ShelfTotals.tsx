import type { ShelfTotals as Totals } from '../../data/personal/shelf';
import { useLanguage } from '../../i18n/LanguageContext';
import { usePersonalText } from '../../i18n/usePersonalText';

// Totais da prateleira, vindos de `shelfTotals` (nada digitado, nada de relógio). Enquanto o
// histórico não é declarado completo, todo número leva "itens registrados" (TD-007); com
// `historicoCompleto: true`, "N filmes"/"N livros". Sem nota, a média não aparece (nunca 0).
export default function ShelfTotals({
  totals,
  historicoCompleto,
  kind,
}: {
  totals: Totals;
  historicoCompleto: boolean;
  kind: 'films' | 'books';
}) {
  const { lang } = useLanguage();
  const p = usePersonalText();
  const label = (n: number) =>
    historicoCompleto
      ? kind === 'films'
        ? p.shelf.films(n)
        : p.shelf.books(n)
      : p.shelf.logged(n);
  const media =
    totals.media === undefined
      ? undefined
      : lang === 'pt'
        ? totals.media.toFixed(1).replace('.', ',')
        : totals.media.toFixed(1);

  return (
    <ul className="pe-totals">
      <li>{label(totals.total)}</li>
      {totals.anoRecente !== undefined && (
        <li>{p.shelf.inYear(label(totals.noAnoRecente), totals.anoRecente)}</li>
      )}
      {media !== undefined && (
        <li>{`${p.shelf.average} ${media} · ${p.shelf.averageOf(totals.comNota)}`}</li>
      )}
    </ul>
  );
}
