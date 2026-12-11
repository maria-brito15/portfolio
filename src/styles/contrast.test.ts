// FR-007 e TD-003: contraste dos tokens, lidos de tokens.css nos dois temas, por uma matriz de pares
// permitidos. Um par fora da matriz falha (Achados 4 e 5 do design: acento e borda de controle
// sobre os tons escuros). Texto normal 4,5:1; componentes (borda de controle) 3:1.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const css = readFileSync(join(process.cwd(), 'src/styles/tokens.css'), 'utf8');

function tokens(block: string): Record<string, string> {
  return Object.fromEntries(
    [...block.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{3,6})\b/g)].map(([, name, hex]) => [name, hex]),
  );
}

const blockOf = (re: RegExp) => css.match(re)?.[1] ?? '';
const rootBlock = blockOf(/\n:root\s*\{([\s\S]*?)\n\}/);
const darkBlock = blockOf(/\[data-theme='dark'\]\s*\{([\s\S]*?)\n\}/);
const mediaBlock = blockOf(/:root:not\(\[data-theme\]\)\s*\{([\s\S]*?)\n {2}\}/);
const printBlock = blockOf(/@media print\s*\{\s*:root,\s*\[data-theme\]\s*\{([\s\S]*?)\n {2}\}/);

const light = tokens(rootBlock);
const darkOverrides = tokens(darkBlock);
const dark = { ...light, ...darkOverrides };

const luminance = (hex: string) => {
  let h = hex.slice(1);

  if (h.length === 3) h = [...h].map((c) => c + c).join('');

  const [r, g, b] = [0, 2, 4]
    .map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);

  return (hi + 0.05) / (lo + 0.05);
};

const PASTELS = ['tone-peach', 'tone-lilac', 'tone-mint', 'tone-lemon', 'tone-sky', 'tone-pink'];
const DARK_TONES = ['tone-dark-1', 'tone-dark-2', 'tone-dark-3', 'tone-dark-4'];
const DECO = ['deco-1', 'deco-2', 'deco-3', 'deco-4', 'deco-5'];
const BASE_FG = ['text', 'text-muted', 'accent', 'control-border', 'on-accent', 'divider', 'bg'];

// Matriz de pares permitidos: [primeiro plano, fundo, piso de contraste]. O que não está aqui é
// proibido. Pastéis valem no tema claro; tons escuros no escuro, só com --text por cima.
const ALLOWED: Record<'light' | 'dark', [string, string, number][]> = {
  light: [
    ['text', 'bg', 4.5],
    ['text', 'surface', 4.5],
    ['text-muted', 'bg', 4.5],
    ['text-muted', 'surface', 4.5],
    ['accent', 'bg', 4.5],
    ['accent', 'surface', 4.5],
    ['on-accent', 'accent', 4.5],
    ['control-border', 'bg', 3],
    ['control-border', 'surface', 3],
    ...PASTELS.flatMap((tone): [string, string, number][] => [
      ['text', tone, 4.5],
      ['text-muted', tone, 4.5],
      ['accent', tone, 4.5],
      ['control-border', tone, 3],
    ]),
  ],
  dark: [
    ['text', 'bg', 4.5],
    ['text', 'surface', 4.5],
    ['text-muted', 'bg', 4.5],
    ['text-muted', 'surface', 4.5],
    ['accent', 'bg', 4.5],
    ['accent', 'surface', 4.5],
    ['on-accent', 'accent', 4.5],
    ['control-border', 'bg', 3],
    ['control-border', 'surface', 3],
    ...DARK_TONES.map((tone): [string, string, number] => ['text', tone, 4.5]),
  ],
};

const themes: ['light' | 'dark', Record<string, string>][] = [
  ['light', light],
  ['dark', dark],
];

// Falha se o par não está na matriz do tema (a guarda que o CSS e os componentes devem respeitar).
function assertAllowed(theme: 'light' | 'dark', fg: string, bg: string) {
  const pair = ALLOWED[theme].find(([f, b]) => f === fg && b === bg);

  if (!pair) throw new Error(`par proibido no tema ${theme}: --${fg} sobre --${bg}`);

  return pair[2];
}

// Varre o CSS: toda regra com `color: var(--x)` e fundo `var(--tone-*)` precisa de um par permitido
// em algum tema. (Hoje nenhuma regra usa --tone-*: as páginas novas é que passam a usar.)
function pairsInCss(source: string): [string, string][] {
  const pairs: [string, string][] = [];

  for (const [, body] of source.matchAll(/\{([^{}]*)\}/g)) {
    const fg = body.match(/(?:^|[;\s])color:\s*var\(--([\w-]+)\)/)?.[1];
    const bg = body.match(
      /background(?:-color)?:\s*var\(--(tone-(?:peach|lilac|mint|lemon|sky|pink|dark-\d))\)/,
    )?.[1];

    if (fg && bg) pairs.push([fg, bg]);
  }

  return pairs;
}

describe('contraste dos tokens (FR-007, TD-003)', () => {
  it('lê os tokens dos dois temas', () => {
    for (const [name, theme] of themes) {
      for (const token of ['bg', 'surface', ...BASE_FG, ...PASTELS, ...DARK_TONES]) {
        expect(theme[token], `${name}: --${token}`).toMatch(/^#[0-9a-f]{3,6}$/i);
      }
    }
    expect(dark.accent).not.toBe(light.accent);
    expect(dark.bg).not.toBe(light.bg);
  });

  it.each(themes)('tema %s: cada par permitido passa o piso e bate com o design', (name, theme) => {
    for (const [fg, bg, floor] of ALLOWED[name]) {
      const value = ratio(theme[fg], theme[bg]);

      expect(value, `--${fg} sobre --${bg}: ${value.toFixed(2)}:1`).toBeGreaterThanOrEqual(floor);
    }
  });

  // Tema escuro: paleta da spec 012 (TD-002).
  it('as razões calculadas batem com as do design (amostra)', () => {
    const near = (a: string, b: string, expected: number) =>
      expect(ratio(a, b)).toBeCloseTo(expected, 1);

    near(light['text'], light['bg'], 16.82);
    near(light['text-muted'], light['bg'], 6.62);
    near(light['accent'], light['bg'], 7.5);
    near(light['control-border'], light['bg'], 4.17);
    near(light['on-accent'], light['accent'], 7.98);
    near(dark['text'], dark['bg'], 17.02);
    near(dark['text-muted'], dark['bg'], 7.77);
    near(dark['accent'], dark['bg'], 7.09);
    near(dark['control-border'], dark['bg'], 4.51);
    near(light['accent'], light['tone-pink'], 5.98);
    near(dark['text'], dark['tone-dark-2'], 6.74);
  });

  it('o design proíbe acento e borda de controle sobre os tons escuros (Achados 4 e 5)', () => {
    for (const tone of DARK_TONES) {
      // os valores reais ficam abaixo do piso, então a matriz precisa deixá-los de fora
      expect(ratio(dark.accent, dark[tone]), `accent/${tone}`).toBeLessThan(4.5);
      expect(ratio(dark['control-border'], dark[tone]), `control-border/${tone}`).toBeLessThan(3);
      expect(() => assertAllowed('dark', 'accent', tone)).toThrow(/proibido/);
      expect(() => assertAllowed('dark', 'control-border', tone)).toThrow(/proibido/);
      expect(assertAllowed('dark', 'text', tone)).toBe(4.5);
    }
  });

  it('um par fora da matriz falha (provado com pares plantados)', () => {
    expect(() => assertAllowed('light', 'divider', 'bg')).toThrow(/proibido/);
    expect(() => assertAllowed('light', 'text', 'tone-dark-1')).toThrow(/proibido/);
    expect(() => assertAllowed('dark', 'text', 'tone-peach')).toThrow(/proibido/);
    expect(pairsInCss('.x { color: var(--accent); background: var(--tone-dark-2); }')).toEqual([
      ['accent', 'tone-dark-2'],
    ]);
  });

  it('nenhuma regra do CSS usa um par fora da matriz', () => {
    const dir = join(process.cwd(), 'src', 'styles');
    const files = [
      'base.css',
      'ui.css',
      'sections.css',
      'services.css',
      'shell.css',
      'catalog.css',
    ];
    const everyPair = (fg: string, bg: string) =>
      (['light', 'dark'] as const).some((theme) =>
        ALLOWED[theme].some(([f, b]) => f === fg && b === bg),
      );

    for (const file of files) {
      for (const [fg, bg] of pairsInCss(readFileSync(join(dir, file), 'utf8'))) {
        expect(everyPair(fg, bg), `${file}: --${fg} sobre --${bg}`).toBe(true);
      }
    }
  });

  // Spec 005 (TD-008): os alias `--cover-N` do catalog.css apontam para um tom do tema certo, e o
  // texto da capa é sempre --text com pelo menos 4,5:1.
  it('capas do catálogo: cada --cover-N aponta para um tom do tema e o --text passa 4,5:1', () => {
    const catalog = readFileSync(join(process.cwd(), 'src/styles/catalog.css'), 'utf8');
    const covers = (block: string) =>
      Object.fromEntries(
        [...block.matchAll(/--(cover-\d):\s*var\(--([\w-]+)\)/g)].map(([, name, tone]) => [
          name,
          tone,
        ]),
      );
    const blockAfter = (selector: string) =>
      catalog.slice(catalog.indexOf(selector)).match(/\{([\s\S]*?)\}/)?.[1] ?? '';
    const lightCovers = covers(blockAfter(':root {'));
    const darkCovers = covers(blockAfter("[data-theme='dark'] {"));
    const systemDark = covers(blockAfter(':root:not([data-theme]) {'));

    expect(Object.keys(lightCovers)).toHaveLength(6);
    expect(darkCovers).toEqual(systemDark);

    for (const tone of Object.values(lightCovers)) {
      expect(PASTELS).toContain(tone);
      expect(ratio(light['text'], light[tone]), `claro: --text sobre --${tone}`).toBeGreaterThan(
        4.5,
      );
    }

    for (const tone of Object.values(darkCovers)) {
      expect(DARK_TONES).toContain(tone);
      expect(ratio(dark['text'], dark[tone]), `escuro: --text sobre --${tone}`).toBeGreaterThan(
        4.5,
      );
    }
  });

  // Spec 005 (TD-007): estrelas. Contorno = --control-border e cheia = --accent sobre os fundos de
  // página, nos dois temas.
  it.each(themes)(
    'tema %s: estrelas do catálogo passam o piso sobre --bg e --surface',
    (_, theme) => {
      for (const bg of ['bg', 'surface']) {
        expect(
          ratio(theme['control-border'], theme[bg]),
          `contorno sobre ${bg}`,
        ).toBeGreaterThanOrEqual(3);
        expect(ratio(theme['accent'], theme[bg]), `cheia sobre ${bg}`).toBeGreaterThanOrEqual(3);
      }
    },
  );

  it('as cinco cores decorativas existem nos dois temas (só decoração, sem contraste exigido)', () => {
    for (const [name, theme] of themes) {
      for (const token of DECO)
        expect(theme[token], `${name}: --${token}`).toMatch(/^#[0-9a-f]{6}$/i);
    }
    expect(dark['deco-1']).not.toBe(light['deco-1']);
  });

  it('o bloco escuro do sistema é igual ao bloco `data-theme="dark"`', () => {
    const media = tokens(mediaBlock);

    expect(media).toEqual(darkOverrides);
    expect(Object.keys(media).length).toBeGreaterThan(8);
  });

  it('a impressão usa os mesmos valores do tema claro (ES-09)', () => {
    const print = tokens(printBlock);

    expect(Object.keys(print).length).toBeGreaterThan(8);

    for (const [name, value] of Object.entries(print)) {
      expect(value, `--${name} na impressão`).toBe(light[name]);
    }
  });

  // LEGADO (TD-017): as páginas antigas ainda usam estas cores como texto; elas seguem em 4,5:1
  // sobre o fundo e a superfície nos dois temas, até a spec de cada página trocá-las.
  it.each(themes)('tema %s: cores semânticas legadas têm ≥ 4,5:1 em bg e surface', (_, theme) => {
    for (const name of ['accent-2', 'ok', 'warn', 'err', 'info']) {
      for (const surface of ['bg', 'surface']) {
        const value = ratio(theme[name], theme[surface]);

        expect(value, `--${name} sobre --${surface}: ${value.toFixed(2)}:1`).toBeGreaterThanOrEqual(
          4.5,
        );
      }
    }
  });

  it('campos e mensagem de erro do formulário usam tokens, não cores fixas', () => {
    // Spec 007, T2.5: o formulário saiu de sections.css para contact.css, com o token de controle
    // da 002 (`--control-border`, contraste ≥ 3:1) no lugar do antigo `--border-ui`.
    const css = readFileSync(join(process.cwd(), 'src/styles/contact.css'), 'utf8');
    const form = css.slice(
      css.indexOf('.form-field {'),
      css.indexOf('/* ---------- Sem JavaScript'),
    );

    expect(form.length).toBeGreaterThan(0);
    expect(form).not.toMatch(/#[0-9a-f]{3,6}(?![0-9a-z])/i);
    expect(form).toContain('var(--control-border)');
    expect(form).toContain('var(--err)');
  });

  it('o cálculo detecta um acento fraco (guarda do próprio teste)', () => {
    expect(ratio('#555555', dark.surface)).toBeLessThan(4.5);
    expect(ratio('#ffffff', '#000000')).toBeCloseTo(21, 0);
  });
});

// Spec 008 (T3.1, TD-004, Q-D6): os 6 tons de capa da prateleira mapeiam nos 4 escuros por CSS, em
// personal.css, sem tocar em tokens.css. Texto da capa é sempre --text.
describe('capa da prateleira (008, T3.1)', () => {
  const personal = readFileSync(join(process.cwd(), 'src/styles/personal.css'), 'utf8');
  const TONES = ['peach', 'lilac', 'mint', 'lemon', 'sky', 'pink'];
  const mapping = (block: string) =>
    Object.fromEntries(
      [...block.matchAll(/--shelf-(\w+):\s*var\(--([\w-]+)\)/g)].map(([, tone, token]) => [
        tone,
        token,
      ]),
    );
  const after = (selector: string) =>
    personal.slice(personal.indexOf(selector)).match(/\{([\s\S]*?)\}/)?.[1] ?? '';
  const lightMap = mapping(after(':root {'));
  const darkMap = mapping(after("[data-theme='dark'] {"));
  const systemMap = mapping(after(':root:not([data-theme]) {'));

  it('os 6 tons claros usam os pastéis; os 6 escuros usam só os 4 tons escuros', () => {
    expect(Object.keys(lightMap).sort()).toEqual([...TONES].sort());
    expect(Object.keys(darkMap).sort()).toEqual([...TONES].sort());
    expect(darkMap).toEqual(systemMap);

    for (const tone of TONES) {
      expect(lightMap[tone]).toBe(`tone-${tone}`);
      expect(DARK_TONES).toContain(darkMap[tone]);
    }
    expect(new Set(Object.values(darkMap)).size).toBe(4);
  });

  it('o texto passa de 13:1 no claro e de 6,6:1 no escuro sobre todo tom', () => {
    for (const tone of TONES) {
      const onLight = ratio(light['text'], light[lightMap[tone]]);
      const onDark = ratio(dark['text'], dark[darkMap[tone]]);

      expect(onLight, `claro: --text sobre ${tone}: ${onLight.toFixed(2)}`).toBeGreaterThanOrEqual(
        13,
      );
      // a tabela da 002 arredonda: o pior par (lilac sobre dark-2) é 6,5995, exibido como 6,6
      expect(
        Math.round(onDark * 10) / 10,
        `escuro: --text sobre ${tone}: ${onDark.toFixed(4)}`,
      ).toBeGreaterThanOrEqual(6.6);
      expect(() => assertAllowed('light', 'text', lightMap[tone])).not.toThrow();
      expect(() => assertAllowed('dark', 'text', darkMap[tone])).not.toThrow();
    }
  });

  it('a borda é o --divider da página (decoração) nos dois temas; sem hex nem degradê', () => {
    for (const [, theme] of themes) expect(theme['divider']).toMatch(/^#[0-9a-f]{3,6}$/i);

    const block = personal.slice(
      personal.indexOf('/* ---------- Capa da prateleira'),
      personal.indexOf('/* ---------- Nota, aviso e rodapé'),
    );

    expect(block).toContain('border: 1px solid var(--divider)');
    expect(block).not.toMatch(/#[0-9a-f]{3,6}(?![0-9a-z])/i);
    expect(block).not.toMatch(/gradient/i);
  });

  it('nenhuma regra de personal.css usa um par de tom fora da matriz', () => {
    for (const [fg, bg] of pairsInCss(personal)) {
      expect(
        (['light', 'dark'] as const).some((t) => ALLOWED[t].some(([f, b]) => f === fg && b === bg)),
        `personal.css: --${fg} sobre --${bg}`,
      ).toBe(true);
    }
  });
});
