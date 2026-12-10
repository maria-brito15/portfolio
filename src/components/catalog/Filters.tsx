import {
  CASE_STUDY_FILTER,
  FILTER_KEYS,
  hasActiveFilters,
  type FilterKey,
  type FilterOptions,
  type FilterState,
} from '../../catalog/filters';
import type { CatalogText } from '../../i18n/catalogText';
import type { Lang } from '../../types';

// Filtros do catálogo (spec 005, TD-001, TD-002, TD-012): um grupo por filtro, cada opção é um botão
// `aria-pressed` de 44×44 px, com ✓ quando ativo. Aprimoramento: sem JavaScript a seção some
// (`html:not(.js)`) e a lista completa continua no HTML.
interface FiltersProps {
  options: FilterOptions;
  state: FilterState;
  lang: Lang;
  text: CatalogText;
  onToggle: (group: FilterKey, value: string) => void;
  onClear: () => void;
}

const GROUP_LABEL: Record<FilterKey, keyof CatalogText['groups']> = {
  stack: 'stack',
  ano: 'year',
  tipo: 'type',
};

export default function Filters({ options, state, lang, text, onToggle, onClear }: FiltersProps) {
  const groups = FILTER_KEYS.map((key) => ({
    key,
    items:
      key === 'stack'
        ? options.stack.map((option) => ({ value: option.id, label: option.label[lang] }))
        : key === 'ano'
          ? options.ano.map((year) => ({ value: year, label: year }))
          : options.tipo.map((value) => ({
              value,
              label: value === CASE_STUDY_FILTER ? text.caseStudy : value,
            })),
  })).filter((group) => group.items.length > 0);

  if (groups.length === 0) return null;

  return (
    <section className="cfilters" aria-labelledby="filtros-titulo">
      <h2 id="filtros-titulo" className="catalog-sr">
        {text.filtersTitle}
      </h2>
      {groups.map((group) => {
        const labelId = `filtro-${group.key}`;

        return (
          <div key={group.key} className="cfilters__group" role="group" aria-labelledby={labelId}>
            <span id={labelId} className="cfilters__label">
              {text.groups[GROUP_LABEL[group.key]]}
            </span>
            {group.items.map((item) => {
              const pressed = state[group.key].includes(item.value);

              return (
                <button
                  key={item.value}
                  type="button"
                  className="cfilters__chip"
                  aria-pressed={pressed}
                  // Spec 005, TD-002: o boot marca o chip do filtro do endereço antes da hidratação.
                  data-filter={`${group.key}:${item.value}`}
                  onClick={() => onToggle(group.key, item.value)}
                >
                  {/* sempre no HTML e só visível quando ativo: o boot liga antes da hidratação */}
                  <span aria-hidden="true" className="cfilters__check">
                    ✓{' '}
                  </span>
                  {item.label}
                </button>
              );
            })}
          </div>
        );
      })}
      {/* Sempre no HTML, `hidden` sem filtro: o boot o mostra antes da hidratação (TD-002). */}
      <button
        type="button"
        className="cfilters__clear"
        hidden={!hasActiveFilters(state)}
        onClick={onClear}
      >
        {text.clear}
      </button>
    </section>
  );
}
