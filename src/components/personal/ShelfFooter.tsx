import { formatDay } from '../../content/dates';
import { useLanguage } from '../../i18n/LanguageContext';
import { usePersonalText } from '../../i18n/usePersonalText';

// Rodapé da prateleira (substitui o rodapé antigo de fontes): "Atualizado em" vem da maior `editadoEm`
// dos itens (`latestEdit`, TD-008), nunca do relógio; o link `perfil` (já `https` no schema) abre
// com `rel="noopener noreferrer"`. Sem itens não há data; sem `perfil` não há link vazio.
export default function ShelfFooter({
  editadoEm,
  perfil,
  perfilLabel,
}: {
  editadoEm?: string;
  perfil?: string;
  perfilLabel: string;
}) {
  const { lang } = useLanguage();
  const p = usePersonalText();
  const when = editadoEm === undefined ? '' : formatDay(editadoEm, lang);

  if (when === '' && perfil === undefined) return null;

  return (
    <footer className="pe-foot">
      {when !== '' && <p>{`${p.shelf.updated} ${when}`}</p>}
      {perfil !== undefined && (
        <p>
          <a href={perfil} target="_blank" rel="noopener noreferrer">
            {perfilLabel}
          </a>
        </p>
      )}
    </footer>
  );
}
