# 016 — Auditoria do estado atual
**Data:** 2026-12-11 · Checkout: `main` em `0e53660` (com `roadmap-personas-site.md` apagado e o prompt da 016 não rastreado, ambos da Duda).

## Como foi feito
- Servidor de desenvolvimento (`vite --port 5199`), Chrome via Playwright, rotas de `src/data/routes.ts`.
- 21 rotas × 1440×900 e 390×844 × escuro e claro, página inteira. Versões reduzidas em `baseline/` (escuro completo; claro só home e projetos, para não pesar o repositório).
- Console: **0 erros** em todas as capturas. `scrollWidth` igual à largura em todas (sem rolagem horizontal).

## Verificações de base
| Comando | Exit | Resultado |
|---|---|---|
| `npx tsc --noEmit` | 0 | sem erro |
| `npx vitest run` | 0 | 172 arquivos, 2114 testes, 12 s |
| `npx eslint . --max-warnings 0` | 1 | 4 erros, **todos** em `.github/modernize/.runtime/agent-hooks/guardModernizeDelegation.mjs`, arquivo local ignorado pelo git (não é do projeto) |
| `npx prettier --check .` | 1 | mesmo arquivo local, único aviso |
Daqui em diante lint e Prettier rodam com `--ignore-pattern .github/modernize` / sobre os arquivos do projeto, e o motivo fica registrado.

## Achados por página
| Rota | Achado |
|---|---|
| Todas | Contêiner diferente por página (`.sec` 1000 px; `.pdetail` 64 rem; `.doc`; `.contact`; `.pe-page`); borda esquerda do conteúdo varia entre 88 e 260 px em 1440 px |
| Casca | Cabeçalho não fixo; rodapé centralizado de créditos sem navegação nem contato |
| `/` | Hero em coluna de 800 px, foto em avatar redondo, metade direita vazia; prateleira com 4 pôsteres pequenos; acesso rápido em cartões genéricos; links do acesso rápido sempre em PT (bug) |
| `/projetos` | Cinco estrelas vazias + "sem nota" em todos os 12 cartões (nenhum tem nota); filtros num painel cinza; metadados mono de 0,75 rem |
| `/projetos/:slug` | Faixa de destaque estreita; texto ocupa 60 % da largura; capturas sem lightbox |
| Estudo de caso | Página muito longa (19 000 px em 1440) com boa estrutura de índice; tipografia pequena |
| `/curriculo` | Denso, mas organizado; imprime bem (testes de impressão verdes) |
| `/academico`, `/contato`, `/github` | Funcionais, cada um com largura e alinhamento próprios |
| `/pessoal` e subpáginas | Estado vazio correto ("A estante ainda será preenchida."), sem composição |
| `/servicos` | Visual de outra geração: emojis, pílulas, título com destaque verde |
| `/agora`, `/setup` | Corretas (em construção / foco), mas sem cabeçalho de página |
| 404 | Boa mensagem; composição centralizada solta |
| `/terminal` | Funcional |

## CSS
5 907 linhas em 15 folhas. Classes sem nenhum consumidor em `src/` (varredura por nome, descontando classes montadas dinamicamente): `sections.css` 59, `responsive.css` 23, `resume.css` 7, `services.css` 5, `ui.css` 6. Blocos "spec 015" no fim de `catalog.css` e `shell.css` sobrescrevem regras anteriores.
