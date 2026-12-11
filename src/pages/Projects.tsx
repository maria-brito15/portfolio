import { useEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import { catalogProjects } from '../catalog/projectView';
import {
  EMPTY_FILTERS,
  applyFilters,
  filterOptions,
  hasActiveFilters,
  parseFilters,
  serializeFilters,
  toggleFilter,
  type FilterKey,
  type FilterState,
} from '../catalog/filters';
import { groupByYear } from '../catalog/order';
import Filters from '../components/catalog/Filters';
import ProjectCard from '../components/catalog/ProjectCard';
import RubricExplainer from '../components/catalog/RubricExplainer';
import { StarSymbols } from '../components/catalog/Stars';
import { rubric } from '../content/rubric.content';
import { routeById } from '../data/routes';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useLanguage } from '../i18n/LanguageContext';
import { catalogText } from '../i18n/catalogText';
import PageHead from '../components/ui/PageHead';
import '../styles/catalog.css';

// Catálogo de projetos (spec 005, FR-001 a FR-005, FR-008, FR-014). O HTML do servidor já traz a lista
// completa; os filtros são aprimoramento. O estado É a query do endereço, lida por
// `useSyncExternalStore`: no servidor e na hidratação vale `''` (lista completa, igual nos dois) e
// só depois da hidratação o React lê `location.search` (TD-002). O endereço é reescrito na forma
// canônica por `replaceState`, sem navegar (a página não rola ao topo), e nada é guardado.
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener('popstate', listener);

  return () => {
    listeners.delete(listener);
    window.removeEventListener('popstate', listener);
  };
}

function writeQuery(state: FilterState, options: ReturnType<typeof filterOptions>) {
  const url = `${window.location.pathname}${serializeFilters(state, options)}${window.location.hash}`;

  window.history.replaceState(window.history.state, '', url);
  listeners.forEach((listener) => listener());
}

const readSearch = () => window.location.search;
const serverSearch = () => '';

export default function Projects() {
  const { lang } = useLanguage();
  const text = catalogText[lang];
  const all = useMemo(() => catalogProjects(), []);
  const options = useMemo(() => filterOptions(all), [all]);
  const search = useSyncExternalStore(subscribe, readSearch, serverSearch);
  const state = useMemo(() => parseFilters(search, options), [search, options]);
  const resultsTitle = useRef<HTMLHeadingElement>(null);

  useDocumentMeta('projetos');

  // Spec 005, TD-002: o filtro por CSS do boot (`#catalog-prefilter`) só vale até a página aplicar o
  // filtro do endereço; depois disso sai, e quem manda é o estado da página (chips, limpar).
  useEffect(() => {
    if (search === readSearch()) document.getElementById('catalog-prefilter')?.remove();
  }, [search]);

  // Endereço fora da forma canônica (valor inválido, ordem trocada): reescreve sem navegar.
  useEffect(() => {
    if (search !== serializeFilters(parseFilters(search, options), options))
      writeQuery(parseFilters(search, options), options);
  }, [search, options]);

  const apply = (next: FilterState) => writeQuery(next, options);
  const toggle = (group: FilterKey, value: string) =>
    apply(toggleFilter(state, group, value, options));
  const clear = () => {
    apply(EMPTY_FILTERS);
    resultsTitle.current?.focus();
  };

  const active = hasActiveFilters(state);
  const shown = useMemo(() => applyFilters(all, state), [all, state]);
  const groups = useMemo(() => groupByYear(shown), [shown]);
  const status = active
    ? `${text.countSome(shown.length, all.length)} · ${text.sortedNote}`
    : `${text.countAll(all.length)} · ${text.noFilter} · ${text.sortedNote}`;

  return (
    <section className="sec catalog" aria-labelledby="projetos-title">
      <StarSymbols />
      <PageHead
        id="projetos-title"
        kicker={text.kicker}
        title={routeById('projetos')?.label[lang]}
        meta={<span className="catalog__count">{text.countAll(all.length)}</span>}
      />
      <Filters
        options={options}
        state={state}
        lang={lang}
        text={text}
        onToggle={toggle}
        onClear={clear}
      />
      <p role="status" className="catalog__status">
        {status}
      </p>
      <h2 ref={resultsTitle} tabIndex={-1} className="catalog-sr">
        {text.resultsTitle}
      </h2>
      {shown.length === 0 ? (
        <div className="catalog__empty">
          <p>{text.empty}</p>
          <button type="button" className="cfilters__clear" onClick={clear}>
            {text.clear}
          </button>
        </div>
      ) : (
        groups.map((group) => {
          // Spec 017: o grupo `null` é o dos projetos sem data, sempre o último.
          const key = group.year === null ? 'sem-data' : String(group.year);

          return (
            <section key={key} className="catalog__year" aria-labelledby={`ano-${key}`}>
              <div className="catalog__yearhead">
                <h2 id={`ano-${key}`}>{group.year ?? text.undated}</h2>
                {group.indeterminate && (
                  <span className="catalog__note">
                    {group.year === null
                      ? text.orderUndeterminedUndated
                      : text.orderUndetermined(group.year)}
                  </span>
                )}
              </div>
              <ul className="catalog__grid">
                {group.items.map((project) => (
                  <ProjectCard key={project.id} project={project} lang={lang} text={text} />
                ))}
              </ul>
            </section>
          );
        })
      )}
      <RubricExplainer rubric={rubric} lang={lang} text={text} />
    </section>
  );
}
