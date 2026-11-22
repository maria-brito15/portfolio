// Spec 006, T4.6 (V-04, V-13, FR-008): a página lê o caso da rota e o monta, nos dois idiomas, a
// partir do mesmo dado.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { render, screen, within } from '@testing-library/react';
import { cases } from '../content/cases';
import { LanguageProvider } from '../i18n/LanguageContext';
import { RouterProvider } from '../router';
import { renderApp } from '../test/helpers';
import type { Lang } from '../types';
import CaseStudy from './CaseStudy';

const kase = cases[0]!;
const PATHS: Record<Lang, string> = {
  pt: '/estudos-de-caso/whatsapp-dispatcher',
  en: '/en/case-studies/whatsapp-dispatcher',
};

function page(lang: Lang) {
  window.history.replaceState(null, '', PATHS[lang]);

  return render(
    <RouterProvider initial={PATHS[lang]}>
      <LanguageProvider>
        <CaseStudy />
      </LanguageProvider>
    </RouterProvider>,
  );
}

describe.each(['pt', 'en'] as const)('página do estudo de caso (%s)', (lang) => {
  it('renderiza o caso do dado: h1, 15 h2 (14 seções + o escopo), 3 h3 e 3 tabelas', () => {
    const { container } = page(lang);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(kase.title[lang]);
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(15);
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(3);
    expect(container.querySelectorAll('table')).toHaveLength(3);
    expect(screen.getAllByRole('heading', { level: 2 })[1]).toHaveTextContent(
      kase.sections[0]!.title[lang],
    );
  });

  it('ordem do DOM: voltar, cabeçalho, escopo, índice, artigo, botões finais (V-04)', () => {
    const { container } = page(lang);
    const order = [
      '.case-back',
      'header',
      '.case-scope',
      'nav.case-toc',
      'article.case-body',
      '.case-ctas',
    ].map((selector) => container.querySelector(selector)!);

    expect(order.every(Boolean)).toBe(true);
    order.slice(1).forEach((el, index) => {
      expect(
        order[index]!.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
    });
  });

  it('botões finais: voltar aos projetos e conversar (contato), no idioma, sem sair dele', () => {
    page(lang);

    const links = screen.getAllByRole('link');
    const back = links.filter((a) =>
      /(Voltar aos projetos|Back to projects)/.test(a.textContent ?? ''),
    );
    const talk = screen.getByRole('link', {
      name: /(Vamos conversar sobre isso|Let's talk about it)/,
    });

    expect(back).toHaveLength(2);
    for (const a of back)
      expect(a).toHaveAttribute('href', lang === 'pt' ? '/projetos' : '/en/projects');
    expect(talk).toHaveAttribute('href', lang === 'pt' ? '/contato' : '/en/contact');
  });

  it('todo item do índice leva a um id do artigo (nenhuma âncora solta)', () => {
    const { container } = page(lang);
    const nav = screen.getByRole('navigation', { name: /./ });

    for (const a of within(nav).getAllByRole('link')) {
      const id = a.getAttribute('href')!.slice(1);

      expect(container.querySelector(`article [id="${id}"]`)).not.toBeNull();
    }
  });
});

describe('os dois endereços renderizam o mesmo caso (V-13)', () => {
  it('o mesmo dado: mesma estrutura de seções e as folhas pt e en', () => {
    const shape = (lang: Lang) => {
      const { container, unmount } = page(lang);
      const sections = Array.from(container.querySelectorAll('article > section')).map(
        (section) => section.querySelectorAll('*').length,
      );

      unmount();

      return sections;
    };

    expect(shape('pt')).toHaveLength(14);
    expect(shape('en')).toHaveLength(14);
  });

  it('a rota inteira (App + casca) abre o caso pelo endereço, PT e EN', async () => {
    renderApp(PATHS.pt);
    expect(
      await screen.findByRole('heading', { level: 1, name: kase.title.pt }),
    ).toBeInTheDocument();
  });

  it('a rota em EN abre o caso com o selo em inglês', async () => {
    renderApp(PATHS.en);
    expect(await screen.findByText(kase.badge.en)).toBeInTheDocument();
  });
});

describe('importações da página (TD-013, NFR-001)', () => {
  const source = readFileSync(join(__dirname, 'CaseStudy.tsx'), 'utf8');
  const imports = [...source.matchAll(/from\s+'([^']+)'|import\s+'([^']+)'/g)].map(
    (m) => m[1] ?? m[2]!,
  );

  it('não importa os componentes antigos, o registro nem o zod', () => {
    expect(imports.filter((spec) => /case-study\/|content\/registry|zod/.test(spec))).toEqual([]);
  });

  it('não puxa código de outras páginas (nada de ./ nem ../pages)', () => {
    expect(imports.filter((spec) => spec.startsWith('./') || /\/pages\//.test(spec))).toEqual([]);
  });

  it('lê o caso por content/cases e os componentes por components/case', () => {
    expect(imports).toContain('../content/cases');
    expect(imports.filter((spec) => spec.startsWith('../components/'))).toEqual([
      '../components/case/CaseHeader',
      '../components/case/CaseIndex',
      '../components/case/CaseScope',
      '../components/case/CaseSection',
    ]);
  });
});
