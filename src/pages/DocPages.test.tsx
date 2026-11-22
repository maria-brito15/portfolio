import { screen, within } from '@testing-library/react';
import { metaSettled, renderApp } from '../test/helpers';

// Currículo e acadêmico compartilham a casca `DocPage` (índice lateral numerado e `main`). Os testes de
// conteúdo ficam em `Resume.test.tsx` e `Academics.test.tsx` (spec 007, T2.2 e T2.3); aqui só o que as
// duas páginas têm em comum, pelas rotas reais, nos dois idiomas.
afterEach(metaSettled);

describe.each([
  ['/curriculo', 'pt'],
  ['/en/resume', 'en'],
  ['/academico', 'pt'],
  ['/en/academics', 'en'],
])('página de documento %s', (path, lang) => {
  it('tem um só <h1> e o índice lateral com um link por seção', () => {
    renderApp(path);
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);

    const toc = screen.getByRole('complementary', {
      name: lang === 'pt' ? 'Seções desta página' : 'Sections on this page',
    });
    const links = within(toc).getAllByRole('link');

    expect(links.length).toBeGreaterThanOrEqual(4);
    for (const link of links) {
      const id = link.getAttribute('href')!.slice(1);

      expect(document.getElementById(id), id).not.toBeNull();
    }
  });
});
