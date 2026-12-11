import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '../test/helpers';

describe('currículo', () => {
  it('tem as seções numeradas no índice e o botão de imprimir', async () => {
    const user = userEvent.setup();
    const print = vi.spyOn(window, 'print').mockImplementation(() => {});

    renderApp('/curriculo');

    const toc = screen.getByRole('complementary', { name: 'Seções desta página' });

    expect(
      within(toc)
        .getAllByRole('link')
        .map((a) => a.getAttribute('href')),
    ).toEqual([
      '#sobre',
      '#projetos-em-destaque',
      '#experiencias',
      '#competencias',
      '#formacao',
      '#reconhecimentos',
    ]);
    await user.click(screen.getByRole('button', { name: /Imprimir/ }));
    expect(print).toHaveBeenCalled();
    print.mockRestore();
  });

  it('funciona em inglês e pelo endereço /en/resume', () => {
    renderApp('/en/resume');
    expect(screen.getByRole('heading', { level: 2, name: /Technical skills/ })).toBeInTheDocument();
  });
});

describe('acadêmico', () => {
  it('mostra formação, linha do tempo e atividades por ano', () => {
    renderApp('/academico');
    expect(
      screen.getByRole('heading', { level: 1, name: 'Trajetória acadêmica' }),
    ).toBeInTheDocument();
    expect(
      within(document.getElementById('formacao-academica')!).getByText(
        'Bacharelado em Engenharia de Software',
      ),
    ).toBeInTheDocument();
    expect(
      within(document.getElementById('trajetoria')!).getByText('Previsão de conclusão'),
    ).toBeInTheDocument();

    const years = within(document.getElementById('por-ano')!).getAllByRole('table');

    expect(years).toHaveLength(2);
    // anos do mais recente ao mais antigo
    expect(within(years[0]).getByText(/Monitoria/)).toBeInTheDocument();
    expect(within(years[1]).getByText('Planoriza')).toBeInTheDocument();
  });

  it('lista os semestres com disciplinas e notas do conteúdo; reprovações não entram', () => {
    renderApp('/academico');

    const grades = document.getElementById('disciplinas')!;

    // Spec 017: 01/2027 (em andamento) e 02/2026 (concluído, sem disciplinas) também têm tabela.
    expect(within(grades).getAllByRole('table')).toHaveLength(5);
    expect(within(grades).getByText('Desenvolvimento de Interfaces Web')).toBeInTheDocument();
    expect(within(grades).queryByText('Cálculo II')).toBeNull();
    expect(within(grades).queryByText('Linguagens de Programação')).toBeNull();
    expect(within(grades).queryByText('Arquitetura de Computadores I')).toBeNull();
    expect(within(grades).getByText('em andamento')).toBeInTheDocument();
    expect(within(grades).getAllByText('Nota')).toHaveLength(5);
    expect(within(grades).getAllByText('Horas')).toHaveLength(5);
    expect(within(grades).getAllByText('Modalidade')).toHaveLength(5);
  });
});

describe('acadêmico: ordem decrescente', () => {
  const periods = (table: HTMLElement) =>
    within(table)
      .getAllByRole('row')
      .slice(1)
      .map((row) => within(row).getAllByRole('cell').at(-1)!.textContent);

  it('mostra primeiro o ano mais recente e, dentro dele, o mês mais recente', () => {
    renderApp('/academico');

    const [y2026, y2025] = within(document.getElementById('por-ano')!).getAllByRole('table');

    expect(periods(y2026).slice(0, 3)).toEqual(['07/2026 – atual', '02/2026', '01/2026']);
    expect(periods(y2026).at(-1)).toMatch(/2026/); // sem mês, por último
    expect(periods(y2025)[0]).toBe('02/2025');

    const all = [...periods(y2026), ...periods(y2025)];

    expect(all.indexOf('02/2025')).toBeGreaterThan(all.indexOf('01/2026'));
  });

  it('lista o semestre mais recente primeiro em Disciplinas e notas', () => {
    renderApp('/academico');

    const labels = within(document.getElementById('disciplinas')!)
      .getAllByRole('table')
      .map((t) => t.querySelector('caption')!.firstChild!.textContent);

    expect(labels).toEqual(['01/2027', '02/2026', '01/2026', '02/2025', '01/2025']);
  });
});
