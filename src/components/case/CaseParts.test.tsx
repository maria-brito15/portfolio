// Spec 006, T4.4 (V-04, V-05): cabeçalho, escopo, seção e índice, com o caso real, nos dois idiomas.
import { render, screen, within } from '@testing-library/react';
import { cases } from '../../content/cases';
import type { Lang } from '../../types';
import { CaseHeader } from './CaseHeader';
import { CaseIndex } from './CaseIndex';
import { CaseScope } from './CaseScope';
import { CaseSection } from './CaseSection';

const kase = cases[0]!;

// A mesma ordem de DOM que a página terá: cabeçalho, escopo, índice, artigo.
function Parts({ lang }: { lang: Lang }) {
  return (
    <main>
      <CaseHeader data={kase} lang={lang} />
      <CaseScope data={kase} lang={lang} />
      <CaseIndex sections={kase.sections} lang={lang} />
      <article>
        {kase.sections.map((section) => (
          <CaseSection
            key={section.id[lang]}
            section={section}
            decisions={kase.decisions}
            lang={lang}
          />
        ))}
      </article>
    </main>
  );
}

describe.each(['pt', 'en'] as const)('partes do caso (%s)', (lang) => {
  it('cabeçalho: selo, h1 e resumo vêm do dado', () => {
    render(<Parts lang={lang} />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(kase.title[lang]);
    expect(screen.getByText(kase.badge[lang])).toBeInTheDocument();
  });

  it('escopo: a lista de definição vem antes do primeiro h2 do artigo (V-04)', () => {
    const { container } = render(<Parts lang={lang} />);
    const dl = container.querySelector('aside.case-scope dl')!;
    const firstArticleH2 = container.querySelector('article h2')!;

    expect(dl.querySelectorAll('dt')).toHaveLength(3);
    expect(dl.querySelectorAll('dd')).toHaveLength(3);
    expect(
      dl.compareDocumentPosition(firstArticleH2) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    // o título do escopo é um h2 ligado ao aside
    expect(screen.getByRole('complementary', { name: /./ })).toBe(
      container.querySelector('aside.case-scope'),
    );
  });

  it('índice: nav com lista ordenada, 14 âncoras com o rótulo atual, depois do escopo e antes do artigo', () => {
    const { container } = render(<Parts lang={lang} />);
    const nav = screen.getByRole('navigation');
    const links = within(nav).getAllByRole('link');

    expect(nav.querySelector('ol')).not.toBeNull();
    expect(links).toHaveLength(14);
    expect(links.map((a) => a.textContent)).toEqual(kase.sections.map((s) => s.tocLabel[lang]));
    expect(
      container.querySelector('aside.case-scope')!.compareDocumentPosition(nav) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      nav.compareDocumentPosition(container.querySelector('article')!) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('todo href="#x" do índice tem elemento com id="x" no artigo (V-05)', () => {
    const { container } = render(<Parts lang={lang} />);
    const article = container.querySelector('article')!;

    for (const a of container.querySelectorAll('nav a')) {
      const id = a.getAttribute('href')!.slice(1);

      expect(article.querySelector(`[id="${id}"]`), `âncora #${id}`).not.toBeNull();
    }

    // e as âncoras são as do idioma, não as do outro
    const other: Lang = lang === 'pt' ? 'en' : 'pt';
    const ids = new Set(kase.sections.map((s) => s.id[lang]));

    for (const section of kase.sections) {
      if (!ids.has(section.id[other])) {
        expect(container.querySelector(`[id="${section.id[other]}"]`)).toBeNull();
      }
    }
  });

  it('hierarquia h1 > h2 > h3 sem saltos; 15 h2 (14 seções + o escopo)', () => {
    render(<Parts lang={lang} />);

    const levels = screen.getAllByRole('heading').map((h) => Number(h.tagName[1]));

    expect(levels[0]).toBe(1);
    expect(levels.filter((l) => l === 1)).toHaveLength(1);
    expect(levels.filter((l) => l === 2)).toHaveLength(15);
    expect(levels.filter((l) => l === 3)).toHaveLength(3);
    levels.forEach((level, index) => {
      if (index > 0) expect(level - levels[index - 1]!).toBeLessThanOrEqual(1);
    });
  });

  it('cada seção é uma região nomeada pelo seu h2; a de decisões traz a tabela de decisões', () => {
    const { container } = render(<Parts lang={lang} />);
    const sections = container.querySelectorAll('article > section');

    expect(sections).toHaveLength(14);
    for (const section of sections) {
      const h2 = section.querySelector('h2')!;

      expect(section.getAttribute('aria-labelledby')).toBe(h2.id);
    }
    expect(container.querySelectorAll('article table')).toHaveLength(3);
    expect(
      within(
        container.querySelector(`[id="${kase.sections[11]!.id[lang]}"]`)!.closest('section')!,
      ).getByRole('table'),
    ).toBeInTheDocument();
  });
});
