// Spec 006, T5.2 (FR-006, FR-008, V-08, V-13): o projeto e o caso se ligam por UM campo (`caseStudy`
// do projeto, 003); o link só existe quando há caso; a troca de idioma leva de uma URL do caso à
// outra; o dado do caso não é copiado para o projeto.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { act, render, screen } from '@testing-library/react';
import { catalogProjects } from '../catalog/projectView';
import LanguageSwitch from '../components/shell/LanguageSwitch';
import { caseByProject, caseByRoute, cases } from '../content/cases';
import { projects } from '../content/projects.content';
import { routeById } from '../data/routes';
import { LanguageProvider } from '../i18n/LanguageContext';
import { RouterProvider, useRouter } from '../router';
import type { Lang } from '../types';
import CaseStudy from './CaseStudy';
import { ProjectView } from './ProjectDetail';

vi.mock('../hooks/useDocumentMeta', () => ({ useDocumentMeta: () => {} }));

const kase = cases[0]!;
const route = routeById(kase.route)!;
const PT_READ = 'Ler o estudo de caso';
const EN_READ = 'Read the case study';

function detail(id: string, lang: Lang) {
  const project = catalogProjects().find((p) => p.id === id)!;
  const path = lang === 'pt' ? `/projetos/${id}` : `/en/projects/${id}`;

  window.history.replaceState(null, '', path);

  return render(
    <RouterProvider initial={path}>
      <LanguageProvider>
        <ProjectView project={project} />
      </LanguageProvider>
    </RouterProvider>,
  );
}

describe('ligação projeto e caso (T5.2)', () => {
  it('o detalhe do projeto do caso mostra "Ler o estudo de caso" apontando para o endereço do caso', () => {
    detail('whatsapp-dispatcher', 'pt');

    const link = screen.getByRole('link', { name: PT_READ });

    expect(link).toHaveAttribute('href', route.path);
    expect(link).toHaveAttribute('href', '/estudos-de-caso/whatsapp-dispatcher');
  });

  it('no EN o link leva ao endereço em inglês do mesmo caso', () => {
    detail('whatsapp-dispatcher', 'en');

    expect(screen.getByRole('link', { name: EN_READ })).toHaveAttribute('href', route.enPath);
    expect(route.enPath).toBe('/en/case-studies/whatsapp-dispatcher');
  });

  it('um projeto sem caso NÃO mostra o link (FR-006)', () => {
    const semCaso = projects.find((p) => p.caseStudy === undefined)!;

    expect(caseByProject(semCaso.id)).toBeUndefined();
    detail(semCaso.id, 'pt');
    expect(screen.queryByRole('link', { name: PT_READ })).toBeNull();
  });

  it('o `caseStudy` do projeto é igual ao endereço da rota do caso (fonte única da ligação)', () => {
    const project = projects.find((p) => p.id === kase.project)!;

    expect(project.caseStudy).toBe(route.path);
    expect(caseByRoute(kase.route)).toBe(kase);
    expect(caseByProject(project.id)).toBe(kase);
  });

  it('o dado do caso não foi copiado para o projeto', () => {
    const project = projects.find((p) => p.id === kase.project)!;
    const projectText = JSON.stringify(project);

    // nenhum texto do caso (uma decisão, um trecho do resumo, uma seção) dentro do conteúdo do projeto.
    // O selo do projeto é campo da 003 (já existia), não cópia do caso.
    expect(projectText).not.toContain((kase.summary.pt[0] as string).slice(0, 60));
    expect(projectText).not.toContain(kase.sections[1]!.title.pt);
    expect(projectText).not.toContain(kase.decisions[0]!.decision.pt);
    expect(project).not.toHaveProperty('decisions');
    expect(project).not.toHaveProperty('sections');
  });

  it('`ProjectDetail` não importa o caso nem `caseByProject` (TD-009: o texto do caso fica fora do chunk dele)', () => {
    const source = readFileSync(join(__dirname, 'ProjectDetail.tsx'), 'utf8');

    expect(source).not.toMatch(
      /caseByProject|caseByRoute|content\/cases|whatsapp-dispatcher\.content/,
    );
  });
});

describe('troca de idioma no caso (V-13)', () => {
  function Path() {
    return <p data-testid="path">{useRouter().path}</p>;
  }

  function open(path: string) {
    window.history.replaceState(null, '', path);

    return render(
      <RouterProvider>
        <LanguageProvider>
          <LanguageSwitch />
          <Path />
          <CaseStudy />
        </LanguageProvider>
      </RouterProvider>,
    );
  }

  it('PT -> EN: o seletor leva à outra URL do caso e a página mostra o mesmo caso em EN', () => {
    open(route.path);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(kase.title.pt);
    expect(screen.getByText(kase.badge.pt)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'EN' })).toHaveAttribute('href', route.enPath);

    act(() => screen.getByRole('link', { name: 'EN' }).click());

    expect(screen.getByTestId('path')).toHaveTextContent(route.enPath);
    expect(screen.getByText(kase.badge.en)).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 2 })[1]).toHaveTextContent(
      kase.sections[0]!.title.en,
    );
  });

  it('EN -> PT: volta ao endereço de hoje do caso', () => {
    open(route.enPath);
    expect(screen.getByRole('link', { name: 'PT' })).toHaveAttribute('href', route.path);

    act(() => screen.getByRole('link', { name: 'PT' }).click());

    expect(screen.getByTestId('path')).toHaveTextContent(route.path);
    expect(screen.getByText(kase.badge.pt)).toBeInTheDocument();
  });

  it('as duas URLs resolvem o MESMO caso (mesma rota, mesmo dado)', () => {
    for (const path of [route.path, route.enPath]) {
      const { unmount } = open(path);

      expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(15);
      unmount();
    }
  });
});
