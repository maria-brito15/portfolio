import type { ProjectDate } from '../types';
import {
  EMPTY_FILTERS,
  MIN_PROJECTS_PER_STACK_FILTER,
  applyFilters,
  filterOptions,
  hasActiveFilters,
  parseFilters,
  serializeFilters,
  toggleFilter,
  type FilterProject,
} from './filters';

// Projetos de EXEMPLO (não é conteúdo real). `react` e `java` aparecem 2 vezes; `rara` só 1.
const tag = (id: string) => ({ id, label: { pt: id.toUpperCase(), en: id.toUpperCase() } });
const proj = (
  name: string,
  year: number,
  stack: string[],
  caseStudy?: string,
): FilterProject & { name: string } => ({
  name,
  start: { year } as ProjectDate,
  stack: stack.map(tag),
  ...(caseStudy ? { caseStudy } : {}),
});

const SAMPLE = [
  proj('a', 2026, ['react', 'ts'], '/estudos-de-caso/a'),
  proj('b', 2026, ['java', 'rara']),
  proj('c', 2025, ['react', 'java']),
  proj('d', 2025, ['ts']),
];
const OPTIONS = filterOptions(SAMPLE);
const names = (list: { name: string }[]) => list.map((p) => p.name);

describe('filterOptions', () => {
  it('stack só com etiquetas usadas por 2 ou mais projetos, na ordem de aparição', () => {
    expect(MIN_PROJECTS_PER_STACK_FILTER).toBe(2);
    expect(OPTIONS.stack.map((o) => o.id)).toEqual(['react', 'ts', 'java']);
  });

  it('ano: decrescente e só com 2 ou mais anos; tipo só se alguns têm caso e outros não', () => {
    expect(OPTIONS.ano).toEqual(['2026', '2025']);
    expect(OPTIONS.tipo).toEqual(['estudo-de-caso']);
    expect(filterOptions([proj('x', 2026, ['react']), proj('y', 2026, ['react'])]).ano).toEqual([]);
    expect(filterOptions([proj('x', 2026, [], '/c'), proj('y', 2025, [], '/d')]).tipo).toEqual([]);
    expect(filterOptions([proj('x', 2026, []), proj('y', 2025, [])]).tipo).toEqual([]);
  });
});

describe('parseFilters (tabela do Data Model)', () => {
  const parse = (search: string) => parseFilters(search, OPTIONS);
  const canonical = (search: string) => serializeFilters(parse(search), OPTIONS);

  it('vazio: nenhum filtro e endereço sem query', () => {
    expect(parse('')).toEqual(EMPTY_FILTERS);
    expect(canonical('')).toBe('');
  });

  it.each([
    ['?stack=react', '?stack=react'],
    ['?stack=react,java&ano=2026', '?stack=react,java&ano=2026'],
    ['?stack=java,react', '?stack=react,java'], // ordem canônica
    ['?stack=xyz', ''],
    ['?stack=react,xyz', '?stack=react'],
    ['?stack=react,react', '?stack=react'],
    ['?ano=abc', ''],
    ['?ano=20266', ''],
    ['?tipo=estudo-de-caso', '?tipo=estudo-de-caso'],
    ['?foo=bar&stack=react', '?stack=react'],
    ['?stack=__proto__,constructor', ''],
    ['?stack=hasOwnProperty,toString', ''],
    ['?stack=<img onerror=x>', ''],
    ['?stack=rara', ''], // etiqueta usada 1 vez não é filtro
  ])('%s vira "%s"', (search, expected) => {
    expect(canonical(search)).toBe(expected);
  });

  it('5 000 caracteres: só vale id exato dentro do corte; senão ignora', () => {
    expect(canonical(`?stack=${'a'.repeat(5000)}`)).toBe('');
    expect(canonical(`?stack=${'a'.repeat(5000)},react`)).toBe('');
    expect(canonical(`?stack=react,${'x,'.repeat(30)}java`)).toBe('?stack=react');
    expect(canonical('?stack=react&' + 'z=1&'.repeat(1000))).toBe('?stack=react');
  });

  it('nenhum valor do endereço aparece na saída além de ids da lista', () => {
    const state = parse('?stack=<script>alert(1)</script>,react&ano=2026&tipo=x');

    expect(state).toEqual({ stack: ['react'], ano: ['2026'], tipo: [] });
  });
});

describe('applyFilters', () => {
  it('sem filtro devolve todos', () => {
    expect(names(applyFilters(SAMPLE, EMPTY_FILTERS))).toEqual(['a', 'b', 'c', 'd']);
  });

  it('OU dentro do grupo, E entre grupos', () => {
    expect(names(applyFilters(SAMPLE, { ...EMPTY_FILTERS, stack: ['react', 'java'] }))).toEqual([
      'a',
      'b',
      'c',
    ]);
    expect(names(applyFilters(SAMPLE, { stack: ['react'], ano: ['2025'], tipo: [] }))).toEqual([
      'c',
    ]);
    expect(names(applyFilters(SAMPLE, { stack: [], ano: [], tipo: ['estudo-de-caso'] }))).toEqual([
      'a',
    ]);
    expect(
      names(applyFilters(SAMPLE, { stack: ['java'], ano: ['2026'], tipo: ['estudo-de-caso'] })),
    ).toEqual([]);
  });

  it('ano filtra pelo ano mesmo sem mês', () => {
    expect(names(applyFilters(SAMPLE, { stack: [], ano: ['2025'], tipo: [] }))).toEqual(['c', 'd']);
  });

  it('50 projetos de fixture: corretude e passada única (sem laço quadrático)', () => {
    const many = Array.from({ length: 50 }, (_, i) =>
      proj(`p${i}`, 2020 + (i % 7), [`t${i % 5}`, `u${i % 3}`], i % 4 === 0 ? '/c' : undefined),
    );
    const options = filterOptions(many);
    const state = parseFilters('?stack=t1,u2&ano=2023,2024', options);
    const started = performance.now();
    const result = applyFilters(many, state);
    const elapsed = performance.now() - started;
    const expected = many.filter(
      (p) =>
        p.stack.some((t) => t.id === 't1' || t.id === 'u2') &&
        (p.start?.year === 2023 || p.start?.year === 2024),
    );

    expect(result).toEqual(expected);
    expect(result.length).toBeGreaterThan(0);
    expect(elapsed).toBeLessThan(200);
  });
});

describe('toggleFilter e hasActiveFilters', () => {
  it('liga e desliga mantendo a ordem canônica', () => {
    let state = toggleFilter(EMPTY_FILTERS, 'stack', 'java', OPTIONS);

    state = toggleFilter(state, 'stack', 'react', OPTIONS);
    expect(state.stack).toEqual(['react', 'java']);
    expect(hasActiveFilters(state)).toBe(true);
    state = toggleFilter(toggleFilter(state, 'stack', 'react', OPTIONS), 'stack', 'java', OPTIONS);
    expect(hasActiveFilters(state)).toBe(false);
  });

  it('valor desconhecido nunca entra', () => {
    expect(toggleFilter(EMPTY_FILTERS, 'stack', 'xyz', OPTIONS).stack).toEqual([]);
  });
});

// Spec 017 (TD-001): projeto sem data não cria ano e não passa em filtro de ano.
describe('projeto sem data', () => {
  const undated = { name: 'u', stack: [tag('react')] } as FilterProject & { name: string };
  const withUndated = [...SAMPLE, undated];
  const options = filterOptions(withUndated);

  it('os anos saem só dos projetos com data', () => {
    expect(options.ano).toEqual(['2026', '2025']);
  });

  it('filtro de ano deixa o sem data de fora; sem filtro de ano, ele aparece', () => {
    expect(names(applyFilters(withUndated, parseFilters('?ano=2025', options)))).toEqual([
      'c',
      'd',
    ]);
    expect(names(applyFilters(withUndated, parseFilters('?stack=react', options)))).toContain('u');
  });
});
