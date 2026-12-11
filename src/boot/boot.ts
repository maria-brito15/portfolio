// Módulo de boot (spec 002, TD-011 e TD-012): as regras de tema e de idioma que rodam num script
// inline no <head>, antes do primeiro desenho (FR-005), e também nos componentes e nos testes.
//
// REGRAS DESTE ARQUIVO
// - SEM imports: `bootSource()` monta o texto do script com `Function.prototype.toString`, e uma
//   função serializada não leva consigo nada que estava fora dela.
// - Cada função é AUTOCONTIDA: constantes ficam dentro dela e nenhuma chama outra do módulo.
// - `bootSource()` só é chamado pelo plugin do Vite (Node); não pode entrar no bundle do cliente.
//
// O script lê o armazenamento sob try/catch (FR-006) e marca no <html>: `data-theme`, a classe
// `js`, `style.colorScheme` e `data-lang-offer` (a faixa de idioma, que nunca redireciona).

export type BootTheme = 'light' | 'dark';

export interface ThemeInput {
  // valor gravado em `portfolio-theme` (qualquer coisa: só 'light' e 'dark' valem) ou null
  stored: unknown;
  // `matchMedia('(prefers-color-scheme: dark)').matches`
  systemDark: boolean;
}

export interface LanguageOfferInput {
  path: string;
  // valor gravado em `portfolio-lang` ('pt' ou 'en') ou null
  storedLang: unknown;
  // `portfolio-lang-offer === 'dismissed'`
  dismissed: boolean;
  // `navigator.languages`, na ordem de preferência
  navigatorLangs: readonly string[];
  // false quando ler o armazenamento lançou erro: a escolha e a dispensa não podem ser lidas
  storageOk: boolean;
  // a rota sem casca (o terminal, FR-041) nunca mostra a faixa
  bare?: boolean;
}

// Tabela "Resolução do tema": a escolha gravada vale se for válida; senão, o escuro (spec 012,
// FR-001, que substitui o FR-003 da 002 com JavaScript). `systemDark` continua na entrada, mas não
// decide mais; sem JavaScript, o CSS ainda segue `prefers-color-scheme` (spec 012, TD-001).
export function resolveTheme(input: ThemeInput): BootTheme {
  const valid = ['light', 'dark'];

  if (typeof input.stored === 'string' && valid.indexOf(input.stored) !== -1) {
    return input.stored as BootTheme;
  }

  return 'dark';
}

// Tabela "Resolução do idioma": devolve true quando a faixa que oferece o inglês deve aparecer.
// Nunca redireciona. Sob `/en` ou `/en/...` o endereço manda (EN, sem faixa); uma escolha gravada
// ou a dispensa vencem a preferência do navegador; com o armazenamento bloqueado nada disso pode ser
// lido, então a faixa volta em toda visita em que o navegador prefere o inglês (FR-026).
export function languageOffer(input: LanguageOfferInput): boolean {
  const path = input.path;

  if (input.bare) return false;
  if (path === '/en' || path.indexOf('/en/') === 0) return false;

  if (input.storageOk) {
    if (input.storedLang === 'pt' || input.storedLang === 'en') return false;
    if (input.dismissed) return false;
  }

  const first = input.navigatorLangs.length > 0 ? String(input.navigatorLangs[0]) : '';
  const primary = first.toLowerCase().split('-')[0];

  return primary === 'en';
}

/**
 * Spec 005, TD-002 (saída aprovada pela Duda em 2026-12-10): CSS que aplica, antes do primeiro
 * desenho, o filtro de um link do catálogo (`/projetos?stack=redis`), para a lista não encolher na
 * frente do visitante depois da hidratação (CLS). Lê só `stack`, `ano` e `tipo`; aceita só valores
 * `[a-z0-9-]` (nenhum texto do endereço vira CSS livre). Fora do catálogo ou sem filtro: `''`.
 * Os cartões trazem `data-stack`, `data-ano` e `data-tipo` (ProjectCard). Mesma regra da página:
 * OU dentro do grupo, E entre grupos.
 */
export interface CatalogAllowed {
  stack: string[];
  ano: string[];
  tipo: string[];
}

export function catalogFilterCss(path: string, search: string, allowed: CatalogAllowed): string {
  if (!/^\/(en\/projects|projetos)\/?$/.test(path)) return '';
  if (search.length < 2 || search.length > 2000) return '';

  const keys = ['stack', 'ano', 'tipo'];
  const groups: string[] = [];
  const chips: string[] = [];
  const pairs = search.slice(1).split('&');

  for (let k = 0; k < keys.length; k++) {
    const values: string[] = [];

    for (let i = 0; i < pairs.length; i++) {
      const eq = pairs[i]!.indexOf('=');
      const name = eq < 0 ? pairs[i]! : pairs[i]!.slice(0, eq);

      if (name !== keys[k]) continue;

      const raw = eq < 0 ? [] : decodeURIComponent(pairs[i]!.slice(eq + 1)).split(',');

      for (let j = 0; j < raw.length && values.length < 20; j++) {
        // Só valor que vira chip (o mesmo que a página aceita); o resto é ignorado, como na página.
        const list = (allowed as unknown as Record<string, string[]>)[keys[k]!] || [];

        if (/^[a-z0-9-]{1,40}$/.test(raw[j]!) && list.indexOf(raw[j]!) >= 0) {
          values.push('[data-' + keys[k] + '~="' + raw[j] + '"]');
          chips.push('.cfilters__chip[data-filter="' + keys[k] + ':' + raw[j] + '"]');
        }
      }
    }
    if (values.length) groups.push(':is(' + values.join(',') + ')');
  }
  if (!groups.length) return '';

  const match = 'li.pcard' + groups.join('');
  const chip = ':is(' + chips.join(',') + ')';

  // As regras do chip repetem `.cfilters__chip[aria-pressed='true']` de `catalog.css`.
  return (
    '.catalog__grid>li.pcard:not(' +
    groups.join('') +
    '){display:none}.catalog__year:not(:has(' +
    match +
    ')){display:none}' +
    chip +
    '{border-color:var(--accent);border-width:2px;font-weight:700;text-decoration:underline;text-underline-offset:3px}' +
    chip +
    ' .cfilters__check{display:inline}.cfilters__clear[hidden]{display:inline-block}'
  );
}

// Texto do script inline. Cada função entra como declaração e o corpo lê o armazenamento.
export function bootSource(
  catalogAllowed: CatalogAllowed = { stack: [], ano: [], tipo: [] },
): string {
  return [
    '(function () {',
    resolveTheme.toString(),
    languageOffer.toString(),
    catalogFilterCss.toString(),
    'var root = document.documentElement;',
    'var storageOk = true;',
    'var stored = null;',
    'var storedLang = null;',
    'var dismissed = false;',
    'try {',
    "  stored = localStorage.getItem('portfolio-theme');",
    "  storedLang = localStorage.getItem('portfolio-lang');",
    "  dismissed = localStorage.getItem('portfolio-lang-offer') === 'dismissed';",
    '} catch (e) {',
    '  storageOk = false;',
    '}',
    'var systemDark = false;',
    'try {',
    "  systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;",
    '} catch (e) {}',
    'var theme = resolveTheme({ stored: stored, systemDark: systemDark });',
    "root.setAttribute('data-theme', theme);",
    'root.style.colorScheme = theme;',
    "root.classList.add('js');",
    'var langs = [];',
    'try {',
    '  langs = Array.prototype.slice.call(navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language]);',
    '} catch (e) {}',
    'var offer = false;',
    'try {',
    '  offer = languageOffer({',
    '    path: location.pathname,',
    '    storedLang: storedLang,',
    '    dismissed: dismissed,',
    '    navigatorLangs: langs,',
    '    storageOk: storageOk,',
    "    bare: root.getAttribute('data-shell') === 'bare',",
    '  });',
    '} catch (e) {}',
    "if (offer) root.setAttribute('data-lang-offer', '');",
    'try {',
    '  var catalogCss = catalogFilterCss(location.pathname, location.search, ' +
      JSON.stringify(catalogAllowed) +
      ');',
    '  if (catalogCss) {',
    "    var catalogStyle = document.createElement('style');",
    "    catalogStyle.id = 'catalog-prefilter';",
    '    catalogStyle.textContent = catalogCss;',
    '    document.head.appendChild(catalogStyle);',
    '  }',
    '} catch (e) {}',
    '})();',
  ].join('\n');
}
