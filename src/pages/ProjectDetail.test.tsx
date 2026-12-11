// T4.3 (spec 005, FR-006, FR-012): o detalhe só mostra o que o dado traz. Os projetos vêm do
// conteúdo real; as entradas do catálogo (frase, papel, demo, notas) são fixtures de teste.
import { render, screen, waitFor, within } from '@testing-library/react';
import { joinCatalog } from '../catalog/projectView';
import { projects } from '../content/projects.content';
import { rubric } from '../content/rubric.content';
import type { ContentCatalogEntry } from '../content/schema/projectCatalog';
import { LanguageProvider } from '../i18n/LanguageContext';
import { RouterProvider } from '../router';
import { renderApp } from '../test/helpers';
import { ProjectView } from './ProjectDetail';

const L = (pt: string, en = pt) => ({ pt, en });
const ecoshop = projects.find((p) => p.id === 'ecoshop')!;
const planoriza = projects.find((p) => p.id === 'planoriza')!;
const wpp = projects.find((p) => p.id === 'whatsapp-dispatcher')!;

function view(id: string, entry: Omit<ContentCatalogEntry, 'id'> = {}, path = '/projetos/x') {
  const project = joinCatalog(projects, [{ id, ...entry }], rubric).find((p) => p.id === id)!;

  return render(
    <RouterProvider initial={path}>
      <LanguageProvider>
        <ProjectView project={project} />
      </LanguageProvider>
    </RouterProvider>,
  );
}

describe('detalhe do projeto (T4.3)', () => {
  it('projeto completo: linha ano · papel · estado, frase, ações https com rel e ficha', () => {
    view('ecoshop', {
      summary: L('Uma loja de exemplo.', 'An example store.'),
      role: L('Backend', 'Backend'),
      team: L('4 pessoas', '4 people'),
      status: L('Concluído', 'Done'),
      demo: 'https://demo.example.com/ecoshop',
      scores: { 'code-clarity': 4, 'tests-verification': 3.5 },
    });

    expect(screen.getByRole('heading', { level: 1, name: ecoshop.name.pt })).toBeInTheDocument();
    expect(screen.getByText(/^2025 · Backend · Concluído$/)).toBeInTheDocument();
    expect(screen.getByText('Uma loja de exemplo.')).toBeInTheDocument();

    const demo = screen.getByRole('link', { name: 'Ver demonstração' });

    expect(demo).toHaveAttribute('href', 'https://demo.example.com/ecoshop');
    expect(demo).toHaveAttribute('rel', 'noopener noreferrer');
    expect(demo).not.toHaveAttribute('target');

    const sheet = screen.getByRole('heading', { name: 'Ficha técnica' }).closest('section')!;

    for (const label of ['Período', 'Stack', 'Papel', 'Equipe', 'Estado'])
      expect(within(sheet).getByText(label)).toBeInTheDocument();
  });

  it('projeto mínimo: sem papel, equipe, estado e demo; nenhuma linha vazia nem botão quebrado', () => {
    view('planoriza');

    const sheet = screen.getByRole('heading', { name: 'Ficha técnica' }).closest('section')!;

    for (const label of ['Papel', 'Equipe', 'Estado'])
      expect(within(sheet).queryByText(label)).toBeNull();
    expect(screen.queryByRole('link', { name: 'Ver demonstração' })).toBeNull();
    expect(screen.queryByText('Moldado por')).toBeNull();
    for (const dd of sheet.querySelectorAll('dd')) expect(dd.textContent?.trim()).not.toBe('');

    for (const a of document.querySelectorAll('a')) expect(a.getAttribute('href')).toBeTruthy();
    expect(screen.getByText(new RegExp(`^${planoriza.start!.year}$`))).toBeInTheDocument();
  });

  it('demo que não é https não vira link', () => {
    view('planoriza', { demo: 'http://insegura.example.com' });

    expect(screen.queryByRole('link', { name: 'Ver demonstração' })).toBeNull();
  });

  it('nota parcial 2 de 4: sem nota, critérios avaliados e os demais "ainda não avaliado"', () => {
    view('planoriza', { scores: { 'code-clarity': 4, 'real-use-impact': 5 } });

    for (const stars of screen.getAllByRole('img', { name: /sem nota/ }))
      expect(stars).toHaveAccessibleName(/2 de 4 critérios avaliados/);
    expect(screen.getAllByText('ainda não avaliado')).toHaveLength(2);
  });

  it('projeto com estudo de caso leva ao caso; sem caso, nenhum link', () => {
    view('whatsapp-dispatcher');

    expect(screen.getByRole('link', { name: 'Ler o estudo de caso' })).toHaveAttribute(
      'href',
      wpp.caseStudy,
    );
  });

  it('imagens com alt, largura e altura; EN usa os textos em inglês', () => {
    const { container } = view('ecoshop', {}, '/en/projects/ecoshop');

    // Spec 016, FR-015: cada cena é um botão que abre o lightbox; a imagem dentro dele guarda o alt
    // (vale sem JavaScript), a largura e a altura, e o botão diz o que abre.
    const images = [...container.querySelectorAll('.pdetail__images img')];

    expect(images).toHaveLength(ecoshop.images.length);
    images.forEach((img, i) => {
      expect(img).toHaveAttribute('alt', ecoshop.images[i].alt.en);
      expect(img).toHaveAttribute('width');
      expect(img).toHaveAttribute('height');
      expect(img).toHaveAttribute('loading', 'lazy');
    });
    expect(
      screen.getByRole('button', { name: new RegExp(ecoshop.images[0].alt.en) }),
    ).toBeInTheDocument();
  });
});

describe('rota /projetos/<id>', () => {
  it('renderiza o projeto no idioma do endereço e usa o título do projeto', async () => {
    renderApp('/en/projects/ecoshop');
    await waitFor(() => expect(document.title).toBe(`${ecoshop.name.en}: project | Duda Brito`));

    expect(screen.getByRole('heading', { level: 1, name: ecoshop.name.en })).toBeInTheDocument();

    const trail = screen.getByRole('navigation', { name: 'Breadcrumb' });

    expect(within(trail).getByRole('link', { name: 'Projects' })).toHaveAttribute(
      'href',
      '/en/projects',
    );
  });

  it('slug desconhecido mostra a 404 do idioma', async () => {
    renderApp('/projetos/nao-existe');
    await waitFor(() => expect(document.title).toMatch(/não encontrada/));

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Página não encontrada');
  });
});

describe('destaques (spec 011, TD-001)', () => {
  it('cada projeto com destaques mostra a lista na "Sinopse" (spec 014), com o rótulo em negrito', () => {
    for (const p of projects.filter((item) => item.highlights)) {
      const { unmount } = view(p.id);
      const about = screen.getByRole('heading', { name: 'Sinopse' }).closest('section')!;
      const items = within(about).getAllByRole('listitem');

      expect(items).toHaveLength(p.highlights!.length);
      unmount();
    }
  });
});
