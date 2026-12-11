import { render, screen, waitFor, within } from '@testing-library/react';
import { academics } from '../content/academics.content';
import { experienceGroups } from '../content/experiences.content';
import { projects } from '../content/projects.content';
import type { ContentAcademics } from '../content/schema/academics';
import { ui } from '../i18n/ui';
import { LanguageProvider } from '../i18n/LanguageContext';
import { RouterProvider } from '../router';
import { renderApp } from '../test/helpers';
import { semesterAverage } from '../utils/academics';
import { AcademicsView, type AcademicsContent } from './Academics';

const real: AcademicsContent = { academics, projects, experienceGroups };

function renderFixture(content: AcademicsContent, path = '/academico') {
  window.history.replaceState(null, '', path);

  return render(
    <RouterProvider>
      <LanguageProvider>
        <AcademicsView content={content} />
      </LanguageProvider>
    </RouterProvider>,
  );
}

const withSemesters = (semesters: ContentAcademics['semesters']): AcademicsContent => ({
  ...real,
  academics: { ...academics, semesters },
});

const format = (value: number, lang: 'pt' | 'en') =>
  lang === 'pt' ? value.toFixed(1).replace('.', ',') : value.toFixed(1);

// O `useDocumentMeta` carrega o módulo de SEO sob demanda: espera-se o título para o teste não terminar
// antes do import (senão o executor do Vite já fechou).
async function openPage(path: string) {
  const view = renderApp(path);

  await waitFor(() => expect(document.title).not.toBe(''));

  return view;
}

describe.each([
  ['pt', '/academico'],
  ['en', '/en/academics'],
] as const)('acadêmico (%s)', (lang, path) => {
  const a = ui[lang].academics;

  it('tem um h1 e as quatro seções, com a frase da escala (Q-D3)', async () => {
    await openPage(path);
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1, name: a.title })).toBeInTheDocument();
    expect(
      [a.sections.programs, a.sections.timeline, a.sections.years, a.sections.courses].map(
        (name) => screen.getByRole('region', { name }).id,
      ),
    ).toEqual(['formacao-academica', 'trajetoria', 'por-ano', 'disciplinas']);
    expect(screen.getByText(a.gradeScale)).toBeInTheDocument();
  });

  it('formação com o estado em texto e linha do tempo em lista ordenada', async () => {
    await openPage(path);

    const programs = screen.getByRole('region', { name: a.sections.programs });

    expect(within(programs).getByText(a.programDone(2026))).toBeInTheDocument();
    expect(within(programs).getByText(a.programOngoing(2029))).toBeInTheDocument();

    const timeline = screen.getByRole('region', { name: a.sections.timeline });
    const items = within(within(timeline).getByRole('list')).getAllByRole('listitem');

    expect(items.map((li) => li.firstChild!.textContent)).toEqual(
      academics.timeline.map((m) => String(m.year)),
    );
  });

  it('uma tabela por semestre com <caption>, cabeçalhos das quatro colunas e média calculada do conteúdo', async () => {
    await openPage(path);

    const region = screen.getByRole('region', { name: a.sections.courses });
    const tables = within(region).getAllByRole('table');

    expect(tables).toHaveLength(academics.semesters.length);
    for (const table of tables) {
      expect(table.querySelector('caption')).not.toBeNull();
      expect(
        within(table)
          .getAllByRole('columnheader')
          .map((th) => th.textContent),
      ).toEqual([a.courseCols.name, a.courseCols.hours, a.courseCols.modality, a.courseCols.grade]);
    }

    // Spec 017: semestre concluído sem disciplinas informadas não tem média (teste próprio abaixo).
    const closed = academics.semesters.filter((s) => !s.inProgress && s.courses.length > 0);

    expect(closed.length).toBeGreaterThan(0);
    for (const s of closed) {
      const table = tables.find((t) => within(t).queryByText(s.courses[0].name[lang]))!;
      const expected = a.average(format(semesterAverage(s.courses)!, lang), s.courses.length);

      expect(within(table).getByText(expected)).toBeInTheDocument();
    }
  });

  it('horas e modalidade ausentes mostram "—" nas linhas', async () => {
    await openPage(path);

    const first = academics.semesters[0].courses[0];
    const table = within(screen.getByRole('region', { name: a.sections.courses }))
      .getAllByRole('table')
      .find((t) => within(t).queryByText(first.name[lang]))!;
    const cells = within(within(table).getAllByRole('row')[1]).getAllByRole('cell');

    expect(cells).toHaveLength(4);
    expect(cells[1]).toHaveTextContent('—');
    expect(cells[2]).toHaveTextContent('—');
    expect(cells[3]).toHaveTextContent(String(first.grade));
  });

  it('semestre em andamento: selo em texto, sem média, com a nota de rodapé', async () => {
    await openPage(path);

    const current = academics.semesters.find((s) => s.inProgress)!;
    const table = within(screen.getByRole('region', { name: a.sections.courses }))
      .getAllByRole('table')
      .find((t) => within(t).queryByText(a.emptySemester))!;

    expect(table.querySelector('caption')).toHaveTextContent(current.label[lang]);
    expect(within(table).getByText(a.inProgress)).toBeInTheDocument();
    expect(table.textContent).not.toMatch(/média|average/i);
  });

  it('spec 018: 02/2026 traz as 6 disciplinas do conteúdo e a média calculada', async () => {
    await openPage(path);

    const s = academics.semesters.find((x) => x.id === '2026-2')!;
    const table = within(screen.getByRole('region', { name: a.sections.courses }))
      .getAllByRole('table')
      .find((t) => t.querySelector('caption')?.textContent?.startsWith(s.label[lang]))!;
    const names = within(table)
      .getAllByRole('row')
      .slice(1, -1)
      .map((row) => within(row).getAllByRole('cell')[0]!.textContent);

    expect(s.inProgress).toBeUndefined();
    expect(names).toEqual(s.courses.map((c) => c.name[lang]));
    expect(names).toHaveLength(6);
    expect(within(table).getByText(a.average(format(77.8, lang), 6))).toBeInTheDocument();
  });

  it('nenhuma barra de progresso', async () => {
    const { container } = await openPage(path);

    expect(screen.queryByRole('progressbar')).toBeNull();
    expect(container.querySelector('.ac-fill, .ac-bar, .ac-track')).toBeNull();
  });
});

describe('acadêmico: semestres de teste (fixtures)', () => {
  const courseTable = () =>
    within(
      screen.getByRole('region', { name: /Disciplinas e notas|Courses and grades/ }),
    ).getByRole('table');
  const course = (name: string, grade?: number) => ({
    name: { pt: name, en: name },
    ...(grade === undefined ? {} : { grade }),
  });
  const semester = (
    id: string,
    courses: ContentAcademics['semesters'][number]['courses'],
    inProgress?: boolean,
  ) => ({
    id,
    label: { pt: id, en: id },
    program: 'cc',
    ...(inProgress ? { inProgress } : {}),
    courses,
  });

  it('concluído com disciplina sem nota: média só das lançadas e rodapé conta todas as linhas', () => {
    renderFixture(
      withSemesters([semester('2025-1', [course('A', 90), course('B'), course('C', 81)])]),
    );

    const table = courseTable();

    expect(within(table).getByText('média 85,5 · 3 disciplinas')).toBeInTheDocument();
    expect(within(within(table).getAllByRole('row')[2]).getAllByRole('cell')[3]).toHaveTextContent(
      '—',
    );
  });

  it('em inglês, a média usa ponto e "courses"', () => {
    renderFixture(
      withSemesters([semester('2025-1', [course('A', 90), course('B', 81)])]),
      '/en/academics',
    );
    expect(screen.getByText('average 85.5 · 2 courses')).toBeInTheDocument();
  });

  it('concluído sem nenhuma nota: média "—", nunca 0', () => {
    renderFixture(withSemesters([semester('2025-1', [course('A'), course('B')])]));
    expect(screen.getByText('média — · 2 disciplinas')).toBeInTheDocument();
    expect(screen.queryByText(/média 0/)).toBeNull();
  });

  it('nota 0 lançada aparece como 0, não como "—"', () => {
    renderFixture(withSemesters([semester('2025-1', [course('A', 0)])]));
    expect(
      within(within(courseTable()).getAllByRole('row')[1]).getAllByRole('cell')[3],
    ).toHaveTextContent('0');
    expect(screen.getByText('média 0,0 · 1 disciplina')).toBeInTheDocument();
  });

  it('spec 017: concluído sem disciplinas tem texto próprio, sem selo e sem média', () => {
    renderFixture(withSemesters([semester('2025-1', [])]));

    const a = ui.pt.academics;
    const table = courseTable();

    expect(within(table).getByText(a.closedSemesterNoCourses)).toBeInTheDocument();
    expect(within(table).queryByText(a.inProgress)).toBeNull();
    expect(within(table).queryByText(a.emptySemester)).toBeNull();
    expect(table.textContent).not.toMatch(/média/);
  });

  it('em andamento com disciplinas já lançadas não mostra média', () => {
    renderFixture(withSemesters([semester('2026-2', [course('A', 90)], true)]));
    expect(screen.getByText('em andamento')).toBeInTheDocument();
    expect(screen.queryByText(/média/)).toBeNull();
  });
});
