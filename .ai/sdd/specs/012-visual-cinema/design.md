# 012 Visual cinema — Design
**Versão:** 1.0 · **Data:** 2026-12-10 · **Entrada:** `requirements.md` v1.0.

## Requirements Mapping
| Requisito | Decisão | Verificação |
| --- | --- | --- |
| FR-001 | TD-001 | `boot.test.ts`, `themes.test.tsx` |
| FR-002 | TD-002 | `contrast.test.ts` |
| FR-003, FR-004 | TD-003 | `catalog.css` lido, e2e do catálogo (sem rolagem horizontal) |
| FR-005 | TD-004 | `ProjectDetail.test.tsx` |
| FR-006 | TD-005 | CSS lido |
| FR-007 | TD-005 | CSS lido |
| NFR-001 a NFR-003 | TD-002 | `styles.test.ts`, `npm run verify` |

## Technical Decisions
### TD-001: Escuro como padrão no boot
`resolveTheme` devolve a escolha gravada válida; sem ela, `'dark'`. O campo `systemDark` continua na entrada (o boot ainda o lê) mas deixa de decidir. O CSS sem `data-theme` (sem JavaScript) segue o sistema, para não reescrever a estrutura de `tokens.css` que a matriz de contraste e a impressão leem.

### TD-002: Paleta escura
| Token | Valor | Razão (fundo / superfície) |
| --- | --- | --- |
| `--bg` | `#0c0b0a` | base |
| `--surface` | `#181614` | base |
| `--text` | `#f2eee8` | 17,02 / 15,61 |
| `--text-muted` | `#a8a29a` | 7,77 / 7,13 |
| `--accent` | `#ff6b6b` | 7,09 / 6,50 |
| `--on-accent` | `#0c0b0a` | 7,09 sobre o acento |
| `--control-border` | `#7f786f` | 4,51 / 4,14 |
| `--divider` | `#2a2623` | só decoração |
Texto `#f2eee8` sobre os tons escuros das capas: 9,69; 6,74; 8,08; 8,19. A faixa decorativa escura troca o primeiro tom pelo acento. O botão primário (`.btn`) passa de `--warn` (amarelo no escuro, perto do selo do IMDb) para `--accent`, com `--on-accent` por cima (par já na matriz).

### TD-003: Grade de pôsteres
`.catalog__grid` 6/4/3/2 colunas (1280/1024/640 px). Pôster com borda fina e raio pequeno; `:hover` e `:focus-within` do cartão aplicam contorno no acento e `translateY(-2px)`, anulado sob `prefers-reduced-motion`. O resumo do cartão fica com 3 linhas (`line-clamp`) e o texto completo continua no DOM e no detalhe.

### TD-004: Backdrop do detalhe
`ProjectDetail` marca `data-tone` (de `coverTone`) no `article`; um `div.pdetail__backdrop` `aria-hidden`, logo depois da trilha (breadcrumb), pinta a faixa com `--cover-N`. O cabeçalho sobe sobre ela com margem negativa só no pôster; título e textos ficam abaixo da faixa, sobre `--bg` (par já na matriz).

### TD-005: Tipografia de cartaz
`h1` do detalhe e do caso em 2,6 rem (2 rem até 639 px), peso 600, `letter-spacing: -0.02em`. `h2` de seção em Plex Mono, caixa alta, `letter-spacing: 0.08em`, com divisor. Resumo do caso: borda esquerda de 3 px no acento, corpo maior.
