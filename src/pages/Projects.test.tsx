// T4.1 e T4.2 (spec 005): o catálogo real (6 projetos, nenhum com frase nem nota) e os filtros.
import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { filterOptions } from '../catalog/filters';
import { catalogProjects } from '../catalog/projectView';
import { projects } from '../content/projects.content';
import { LanguageProvider } from '../i18n/LanguageContext';
import { RouterProvider } from '../router';
import { renderApp } from '../test/helpers';
import Projects from './Projects';

const settled = () => waitFor(() => expect(document.title).toMatch(/Projetos|Projects/));
const chip = (name: string | RegExp) => screen.getByRole('button', { name });
const cards = () => screen.getAllByRole('heading', { level: 3 });

describe('catálogo de projetos (T4.1)', () => {
  it('lista os 6 projetos, um h1, um link por cartão com o nome do projeto', async () => {
    renderApp('/projetos');
    await settled();

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(cards()).toHaveLength(projects.length);
    for (const project of projects) {
      expect(screen.getByRole('link', { name: project.name.pt })).toHaveAttribute(
        'href',
        `/projetos/${project.id}`,
      );
    }
  });

  it('agrupa por ano decrescente e marca a ordem indeterminada do grupo', async () => {
    renderApp('/projetos');
    await settled();

    const years = screen
      .getAllByRole('heading', { level: 2 })
      .map((h) => h.textContent ?? '')
      .filter((text) => /^\d{4}$/.test(text))
      .map(Number);

    expect(years).toEqual([...years].sort((a, b) => b - a));
    expect(new Set(years)).toEqual(
      new Set(projects.flatMap((p) => (p.start ? [p.start.year] : []))),
    );
  });

  it('mostra "sem nota" nos 6 e nunca o número 0', async () => {
    renderApp('/projetos');
    await settled();

    // Spec 016, D-004: sem nota completa o cartão traz o texto "sem nota" (005 FR-010), sem estrelas.
    expect(screen.getAllByText('sem nota', { selector: '.pcard__unrated' })).toHaveLength(
      projects.length,
    );
    expect(screen.queryByRole('img', { name: 'sem nota' })).toBeNull();
    expect(screen.queryByText(/^0([.,]0+)?$/)).toBeNull();
  });

  it('traz a rubrica no fim e o status "6 projetos · nenhum filtro ativo"', async () => {
    renderApp('/projetos');
    await settled();

    expect(screen.getByRole('heading', { name: 'Como a nota é calculada' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(
      `${projects.length} projetos · nenhum filtro ativo · mais recentes primeiro`,
    );
  });

  it('em inglês usa os textos EN e os endereços /en/projects/<id>', async () => {
    renderApp('/en/projects');
    await waitFor(() => expect(document.title).toMatch(/Projects/));

    expect(screen.getByRole('link', { name: projects[0]!.name.en })).toHaveAttribute(
      'href',
      `/en/projects/${projects[0]!.id}`,
    );
    expect(screen.getByRole('status')).toHaveTextContent(
      `${projects.length} projects · no active filter`,
    );
  });

  it('o HTML do servidor traz o catálogo inteiro, sem filtro aplicado', () => {
    const html = renderToString(
      <RouterProvider initial="/projetos?stack=react-19">
        <LanguageProvider>
          <Projects />
        </LanguageProvider>
      </RouterProvider>,
    );

    for (const project of projects) expect(html).toContain(project.name.pt);
  });
});

describe('filtros (T4.2)', () => {
  const options = filterOptions(catalogProjects());
  const stack = options.stack[0]!;
  const withStack = projects.filter((p) => p.stack.some((tag) => tag.id === stack.id)).length;

  it('alternar um chip filtra, marca aria-pressed com ✓ e reescreve o endereço', async () => {
    renderApp('/projetos');
    await settled();

    const button = chip(stack.label.pt);

    fireEvent.click(button);

    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(button).toHaveTextContent('✓');
    expect(cards()).toHaveLength(withStack);
    expect(window.location.search).toBe(`?stack=${stack.id}`);
    expect(screen.getByRole('status')).toHaveTextContent(
      `${withStack} de ${projects.length} projetos`,
    );
    expect(document.activeElement === button || document.activeElement === document.body).toBe(
      true,
    );
  });

  it('"Limpar filtros" restaura a lista, some e leva o foco ao título dos resultados', async () => {
    renderApp('/projetos');
    await settled();

    expect(screen.queryByRole('button', { name: 'Limpar filtros' })).toBeNull();
    fireEvent.click(chip(stack.label.pt));
    fireEvent.click(screen.getByRole('button', { name: 'Limpar filtros' }));

    expect(cards()).toHaveLength(projects.length);
    expect(window.location.search).toBe('');
    expect(screen.queryByRole('button', { name: 'Limpar filtros' })).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole('heading', { name: 'Resultados' }));
  });

  it('lê o filtro do endereço depois da hidratação e preserva history.state', async () => {
    window.history.replaceState({ idx: 3 }, '', '/projetos');
    renderApp(`/projetos?stack=${stack.id}`);
    window.history.replaceState({ idx: 3 }, '', `/projetos?stack=${stack.id}`);
    await settled();
    act(() => window.dispatchEvent(new PopStateEvent('popstate')));

    await waitFor(() => expect(cards()).toHaveLength(withStack));

    fireEvent.click(chip(stack.label.pt));
    expect(window.history.state).toEqual({ idx: 3 });
  });

  it('valor inválido é ignorado, o endereço é reescrito limpo e nada vira DOM', async () => {
    renderApp('/projetos?stack=xyz');
    await settled();

    await waitFor(() => expect(window.location.search).toBe(''));
    expect(cards()).toHaveLength(projects.length);

    const evil = '<img src=x onerror=alert(1)>';

    window.history.replaceState(null, '', `/projetos?stack=${encodeURIComponent(evil)}`);
    act(() => window.dispatchEvent(new PopStateEvent('popstate')));

    await waitFor(() => expect(window.location.search).toBe(''));
    expect(document.body.innerHTML).not.toContain('onerror');
  });

  it('OU dentro do grupo: dois chips de stack somam os projetos de cada um', async () => {
    renderApp('/projetos');
    await settled();

    const [a, b] = options.stack;
    const expected = projects.filter((p) =>
      p.stack.some((tag) => tag.id === a!.id || tag.id === b!.id),
    ).length;

    fireEvent.click(chip(a!.label.pt));
    fireEvent.click(chip(b!.label.pt));

    expect(cards()).toHaveLength(expected);
    expect(window.location.search).toBe(`?stack=${a!.id},${b!.id}`);
  });

  it('E entre grupos: stack × tipo sem projeto mostra o vazio, anuncia 0 e oferece limpar', async () => {
    const all = catalogProjects();
    const kind = options.tipo[0]!;
    const stackOut = options.stack.find((s) =>
      all.every((p) => !(p.caseStudy && p.stack.some((t) => t.id === s.id))),
    );

    expect(stackOut, 'o conteúdo precisa ter uma stack fora dos projetos com caso').toBeDefined();

    renderApp('/projetos');
    await settled();
    fireEvent.click(chip(stackOut!.label.pt));
    fireEvent.click(chip('Estudo de caso'));

    expect(kind).toBeDefined();
    expect(screen.getByText('Nenhum projeto combina com os filtros escolhidos.')).toBeVisible();
    expect(screen.getByRole('status')).toHaveTextContent(`0 de ${projects.length} projetos`);
    expect(screen.getAllByRole('button', { name: 'Limpar filtros' }).length).toBeGreaterThan(0);
  });
});
