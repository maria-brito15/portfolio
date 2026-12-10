// Spec 005, TD-002 (saída aprovada pela Duda em 2026-12-10): pré-filtro do catálogo por CSS no boot.
import { catalogFilterCss } from './boot';

const allowed = { stack: ['typescript', 'redis'], ano: ['2026', '2025'], tipo: ['estudo-de-caso'] };

describe('catalogFilterCss', () => {
  it('fora do catálogo ou sem filtro não gera nada', () => {
    expect(catalogFilterCss('/sobre', '?stack=typescript', allowed)).toBe('');
    expect(catalogFilterCss('/projetos/ecoshop', '?stack=typescript', allowed)).toBe('');
    expect(catalogFilterCss('/projetos', '', allowed)).toBe('');
    expect(catalogFilterCss('/projetos', '?', allowed)).toBe('');
  });

  it('OU dentro do grupo, E entre grupos, nos dois idiomas', () => {
    const css = catalogFilterCss('/en/projects', '?stack=typescript,redis&ano=2026', allowed);

    expect(css).toContain(
      'li.pcard:not(:is([data-stack~="typescript"],[data-stack~="redis"]):is([data-ano~="2026"])){display:none}',
    );
    expect(css).toContain('.cfilters__chip[data-filter="stack:redis"]');
    expect(css).toContain('.cfilters__clear[hidden]{display:inline-block}');
    expect(catalogFilterCss('/projetos', '?tipo=estudo-de-caso', allowed)).toContain(
      '[data-tipo~="estudo-de-caso"]',
    );
  });

  it('valor que não vira chip é ignorado, como na página (nada some antes da hidratação)', () => {
    expect(catalogFilterCss('/projetos', '?stack=react', allowed)).toBe('');
    expect(catalogFilterCss('/projetos', '?stack=react,redis', allowed)).not.toContain('react');
    expect(catalogFilterCss('/projetos', '?outra=redis', allowed)).toBe('');
  });

  it('nenhum texto do endereço vira CSS livre', () => {
    for (const search of [
      '?stack="]{x}',
      '?stack=%22%5D%7Bdisplay%3Anone%7D',
      '?stack=<img onerror=x>',
      `?stack=${'a'.repeat(3000)}`,
    ]) {
      expect(catalogFilterCss('/projetos', search, { ...allowed, stack: [search.slice(7)] })).toBe(
        '',
      );
    }
  });
});
