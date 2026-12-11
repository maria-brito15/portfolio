// Página "Sobre mim" (016 v2, D-113): abre nos dois idiomas, tem um único h1 e, sem texto da Duda,
// mostra o aviso "em construção" em vez de inventar conteúdo.
import { screen } from '@testing-library/react';
import { renderApp } from '../test/helpers';
import { about, aboutHasContent } from '../content/about.content';
import { isDraft } from '../data/routeStatus';
import { HOME } from '../data/homeLayout';

describe('página Sobre mim', () => {
  it.each([
    ['/sobre-mim', 'Sobre mim', 'Em construção'],
    ['/en/about-me', 'About me', 'Under construction'],
  ])('%s abre com um único h1 e o estado certo', (path, title, draft) => {
    renderApp(path);

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(title);
    if (aboutHasContent()) {
      expect(screen.getAllByRole('heading', { level: 2 }).length).toBeGreaterThanOrEqual(
        about.sections.length,
      );
    } else {
      expect(screen.getByText(`${draft}.`)).toBeInTheDocument();
    }
  });

  it('é rascunho (fora do sitemap) enquanto não tem texto', () => {
    expect(isDraft('sobre-mim')).toBe(!aboutHasContent());
  });

  it('a abertura da home leva até ela', () => {
    expect(HOME.secondary.map((a) => a.route)).toContain('sobre-mim');
  });

  it('o /sobre antigo continua fora da tabela (redireciona ao currículo, spec 007 T3.1)', async () => {
    const { findPageByPath } = await import('../data/routes');

    expect(findPageByPath('/sobre')).toBeUndefined();
    expect(findPageByPath('/sobre-mim')?.id).toBe('sobre-mim');
    expect(findPageByPath('/en/about-me')?.id).toBe('sobre-mim');
  });
});
