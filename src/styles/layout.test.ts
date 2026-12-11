import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// Spec 016 (T1.2, D-001, D-002, §4, §7): os tokens de layout, tipografia, movimento e camadas existem
// numa fonte só (tokens.css), e as peças de página (layout.css) leem deles em vez de números soltos.
const read = (file: string) =>
  readFileSync(join(process.cwd(), 'src', 'styles', file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const tokens = read('tokens.css');
const layout = read('layout.css');
const root = tokens.slice(tokens.indexOf(':root'), tokens.indexOf('}', tokens.indexOf(':root')));
const value = (name: string) => root.match(new RegExp(`${name}:\\s*([^;]+);`))?.[1].trim();

describe('tokens da 016', () => {
  it.each([
    ['--fs-display'],
    ['--fs-title'],
    ['--fs-section'],
    ['--fs-sub'],
    ['--fs-card'],
    ['--fs-lead'],
    ['--fs-body'],
    ['--fs-small'],
    ['--fs-caption'],
    ['--fs-meta'],
  ])('a escala de tipo tem %s', (name) => {
    expect(value(name)).toBeTruthy();
  });

  it('o corpo tem no mínimo 16px e os títulos grandes respondem à largura da tela', () => {
    expect(value('--fs-body')).toBe('1rem');
    for (const name of ['--fs-display', '--fs-title', '--fs-section', '--fs-lead'])
      expect(value(name), name).toMatch(/^clamp\(/);
  });

  it('as larguras de página vão da leitura à vitrine, em ordem', () => {
    const rem = (name: string) => Number.parseFloat(value(name) ?? 'NaN');
    const widths = ['--w-read', '--w-page', '--w-wide', '--w-feature'].map(rem);

    expect(widths.every(Number.isFinite)).toBe(true);
    expect([...widths].sort((a, b) => a - b)).toEqual(widths);
    expect(value('--page-gutter')).toMatch(/^clamp\(/);
    expect(value('--section-gap')).toMatch(/^clamp\(/);
  });

  it('o movimento tem durações e curva nomeadas, e o deslocamento do cartaz é pequeno', () => {
    for (const name of ['--dur-fast', '--dur-base', '--dur-slow', '--ease-out'])
      expect(value(name), name).toBeTruthy();
    expect(value('--dur-slow')).toMatch(/^\d{2,3}ms$/);
    expect(Number.parseInt(value('--dur-slow')!, 10)).toBeLessThanOrEqual(400);
    expect(value('--lift')).toBe('-4px');
  });

  it('as camadas têm ordem: cabeçalho < oferta de idioma < sobreposições', () => {
    const z = (name: string) => Number(value(name));

    expect(z('--z-header')).toBeLessThan(z('--z-offer'));
    expect(z('--z-offer')).toBeLessThan(z('--z-overlay'));
  });

  it('os alvos de toque e as proporções de imagem são tokens', () => {
    expect(value('--control-h')).toBe('44px');
    expect(value('--ratio-poster')).toBe('2 / 3');
    expect(value('--ratio-portrait')).toBe('4 / 5');
  });

  it('os papéis semânticos apontam para a paleta da 015, sem cor nova', () => {
    const aliases = [
      '--action',
      '--link',
      '--focus',
      '--rating',
      '--tech',
      '--attention',
      '--line',
    ];

    for (const name of aliases) expect(value(name), name).toMatch(/^var\(--[a-z-]+\)$/);
  });
});

describe('layout.css', () => {
  it('lê larguras, respiro e movimento dos tokens, sem medidas soltas de página', () => {
    expect(layout).toMatch(/max-width:\s*var\(--w-page\)/);
    expect(layout).toMatch(/max-width:\s*var\(--w-wide\)/);
    expect(layout).toMatch(/var\(--page-gutter\)/);
    expect(layout).toMatch(/var\(--section-gap\)/);
    // Medida de leitura em `ch` é permitida; largura de página em rem ou px, não.
    expect(layout.replace(/@media[^{]*/g, '')).not.toMatch(/max-width:\s*[\d.]+(?:rem|px)/);
  });

  it('a entrada de página só acontece em navegação no cliente, nunca na primeira carga', () => {
    expect(layout).toMatch(/html\[data-nav\] main#conteudo > \*\s*\{[^}]*animation:\s*page-in/);
    expect(layout).not.toMatch(/^main#conteudo > \*\s*\{[^}]*animation/m);
  });
});
