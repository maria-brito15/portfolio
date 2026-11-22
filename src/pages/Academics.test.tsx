import { render, screen, within } from '@testing-library/react';
import type { ReactNode } from 'react';
import { academics as content } from '../content/academics.content';
import { experienceGroups } from '../content/experiences.content';
import { projects } from '../content/projects.content';
import type { ContentAcademics } from '../content/schema/academics';
import { LanguageProvider } from '../i18n/LanguageContext';
import { RouterProvider } from '../router';
import { metaSettled, renderApp as renderRoute } from '../test/helpers';
import { semesterAverage } from '../utils/academics';
import { AcademicsView, type AcademicsData } from './Academics';

const REAL: AcademicsData = { academics: content, projects, experienceGroups };

function Providers({ children }: { children: ReactNode }) {
  return (
    <RouterProvider>
      <LanguageProvider>{children}</LanguageProvider>
    </RouterProvider>
  );
}

function renderView(academics: ContentAcademics, path = '/academico') {
  window.history.replaceState(null, '', path);

  return render(<AcademicsView data={{ ...REAL, academics }} />, { wrapper: Providers });
}

// Só as páginas inteiras carregam o módulo do <head> (ver `metaSettled`).
let usedApp = false;
const renderApp = (path: string) => {
  usedApp = true;

  return renderRoute(path);
};

afterEach(async () => {
  if (usedApp) await metaSettled();
  usedApp = false;
});

const tableOf = (semesterId: string) => {
  const semester = content.semesters.find((s) => s.id === semesterId)!;

  return screen.getByRole('table', {
    name: new RegExp(`^${semester.label.pt.replace('/', '\\/')} · `),
  });
};

describe('acadêmico: tabelas por semestre e média (spec 007, T2.3)', () => {
  it('a média de cada semestre concluído é a da função pura sobre o conteúdo, em PT (vírgula)', () => {
    renderApp('/academico');

    for (const semester of content.semesters.filter((s) => !s.inProgress)) {
      const average = semesterAverage(semester.courses);
      const shown = (average as number).toFixed(1).replace('.', ',');
      const table = tableOf(semester.id);

      expect(
        within(table).getByText(`média ${shown} · ${semester.courses.length} disciplinas`),
      ).toBeInTheDocument();
    }
  });

  it('em inglês a média usa ponto', () => {
    renderApp('/en/academics');

    const first = content.semesters.find((s) => !s.inProgress)!;
    const shown = (semesterAverage(first.courses) as number).toFixed(1);

    expect(
      screen.getByText(`average ${shown} · ${first.courses.length} courses`),
    ).toBeInTheDocument();
  });

  it('as colunas Horas, Modalidade e Nota estão sempre presentes e o ausente vira "—"', () => {
    renderApp('/academico');

    const table = tableOf('2025-1');

    expect(
      within(table)
        .getAllByRole('columnheader')
        .map((h) => h.textContent),
    ).toEqual(['Disciplina', 'Horas', 'Modalidade', 'Nota']);

    const rows = within(table).getAllByRole('row').slice(1, -1);

    expect(rows).toHaveLength(content.semesters[0]!.courses.length);
    for (const row of rows) {
      const cells = within(row).getAllByRole('cell');

      // O conteúdo não tem horas nem modalidade em nenhuma disciplina: os dois mostram "—".
      expect(cells[1]).toHaveTextContent('—');
      expect(cells[2]).toHaveTextContent('—');
      expect(cells[3]).not.toHaveTextContent('—');
    }
  });

  it('o semestre atual mostra "em andamento", sem média, com a nota de rodapé', () => {
    renderApp('/academico');

    const current = content.semesters.find((s) => s.inProgress)!;
    const table = tableOf(current.id);

    expect(within(table).queryByText(/média/)).toBeNull();
    expect(
      within(table).getByText('Nenhuma disciplina concluída ainda neste semestre.'),
    ).toBeVisible();
    expect(screen.getByText('em andamento')).toBeInTheDocument();
  });

  it('cada tabela tem <caption> (semestre · curso) e cabeçalhos de coluna', () => {
    renderApp('/academico');

    const tables = content.semesters.map((s) => tableOf(s.id));

    expect(tables).toHaveLength(content.semesters.length);
    for (const table of tables) {
      expect(table.querySelector('caption')).not.toBeNull();
      expect(within(table).getAllByRole('columnheader')).toHaveLength(4);
    }
  });

  it('a frase da escala (Q-D3) aparece, em PT e em EN', () => {
    renderApp('/academico');
    expect(screen.getByText('só disciplinas aprovadas · nota de 0 a 100')).toBeInTheDocument();
  });

  it('a frase da escala em inglês', () => {
    renderApp('/en/academics');
    expect(screen.getByText('approved courses only · grade from 0 to 100')).toBeInTheDocument();
  });

  it('nenhuma barra de progresso nem totais de carga (TD-008)', () => {
    renderApp('/academico');
    expect(screen.queryByRole('progressbar')).toBeNull();
    expect(document.querySelector('.ac-fill, .ac-bar, .ac-track')).toBeNull();
    expect(document.body.textContent).not.toMatch(/Carga horária:/);
  });

  it('um só <h1> e as quatro seções com os ids que o terminal usa', () => {
    renderApp('/academico');
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    for (const id of ['formacao-academica', 'trajetoria', 'por-ano', 'disciplinas'])
      expect(document.getElementById(id), id).not.toBeNull();
  });

  it('formação em texto: "cursado até 2026" e "em andamento · previsão 2029"', () => {
    renderApp('/academico');

    const programs = document.getElementById('formacao-academica')!;

    expect(within(programs).getByText('cursado até 2026')).toBeInTheDocument();
    expect(within(programs).getByText('em andamento · previsão 2029')).toBeInTheDocument();
  });

  it('a linha do tempo é uma lista ordenada do conteúdo', () => {
    renderApp('/academico');

    const items = within(document.getElementById('trajetoria')!).getAllByRole('listitem');

    expect(items.map((li) => li.querySelector('strong')!.textContent)).toEqual(
      content.timeline.map((mark) => String(mark.year)).sort(),
    );
  });

  it('atividades por ano: ano mais recente primeiro; dentro do ano, o mês mais recente e o sem mês por último', () => {
    renderApp('/academico');

    const years = within(document.getElementById('por-ano')!).getAllByRole('heading', { level: 3 });

    expect(years.map((h) => h.textContent)).toEqual(['2026', '2025']);

    const periods = (name: RegExp) =>
      within(screen.getByRole('table', { name }))
        .getAllByRole('row')
        .slice(1)
        .map((row) => within(row).getAllByRole('cell').at(-1)!.textContent);

    const y2026 = periods(/: 2026$/);

    expect(y2026.slice(0, 3)).toEqual(['02/2026', '01/2026', '01/2026']);
    expect(y2026.at(-1)).toMatch(/2026/);
    expect(periods(/: 2025$/)[0]).toBe('02/2025');
  });
});

describe('acadêmico: casos de borda com conteúdo de teste', () => {
  const program = {
    id: 'p',
    institution: 'Instituição',
    degree: { pt: 'Curso', en: 'Degree' },
    start: 2025,
    end: 2029,
  };
  const base: ContentAcademics = { programs: [program], timeline: [], years: [], semesters: [] };
  const course = (pt: string, extra: Record<string, unknown> = {}) => ({
    name: { pt, en: pt },
    ...extra,
  });

  it('semestre concluído com disciplina sem nota: média só das lançadas e rodapé conta todas as linhas', () => {
    renderView({
      ...base,
      semesters: [
        {
          id: '2025-1',
          label: { pt: '01/2025', en: '01/2025' },
          program: 'p',
          courses: [course('A', { grade: 80 }), course('B', { grade: 85 }), course('C')],
        },
      ],
    });
    expect(screen.getByText('média 82,5 · 3 disciplinas')).toBeInTheDocument();
    expect(within(screen.getByRole('table')).getAllByRole('cell').slice(-1)[0]).toHaveTextContent(
      'média 82,5 · 3 disciplinas',
    );
  });

  it('semestre concluído sem nenhuma nota: "média — · N disciplinas" (nunca 0)', () => {
    renderView({
      ...base,
      semesters: [
        {
          id: '2025-1',
          label: { pt: '01/2025', en: '01/2025' },
          program: 'p',
          courses: [course('A'), course('B')],
        },
      ],
    });
    expect(screen.getByText('média — · 2 disciplinas')).toBeInTheDocument();
  });

  it('horas e modalidade presentes aparecem; modalidade traduzida', () => {
    renderView(
      {
        ...base,
        semesters: [
          {
            id: '2025-1',
            label: { pt: '01/2025', en: '01/2025' },
            program: 'p',
            courses: [course('A', { hours: 60, modality: 'hibrida', grade: 90 })],
          },
        ],
      },
      '/en/academics',
    );

    const cells = within(screen.getByRole('table')).getAllByRole('cell');

    expect(cells.map((c) => c.textContent).slice(0, 4)).toEqual(['A', '60', 'Hybrid', '90']);
  });

  it('semestre em andamento com disciplinas: sem média e sem rodapé', () => {
    renderView({
      ...base,
      semesters: [
        {
          id: '2026-2',
          label: { pt: '02/2026', en: '02/2026' },
          program: 'p',
          inProgress: true,
          courses: [course('A', { grade: 70 })],
        },
      ],
    });
    expect(screen.queryByText(/média/)).toBeNull();
    expect(screen.getByText('em andamento')).toBeInTheDocument();
  });

  it('sem semestres, a seção de disciplinas some', () => {
    renderView(base);
    expect(document.getElementById('disciplinas')).toBeNull();
  });
});
