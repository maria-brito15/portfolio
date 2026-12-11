# 004 Profile home — Design
**Versão:** 1.0 · **Data:** 2026-12-10 · **Entrada:** `requirements.md` v1.0, e a home já refeita nas specs 013 e 014.

## Requirements Mapping
| Requisito | Decisão | Verificação |
| --- | --- | --- |
| FR-001, FR-011 | TD-001 | `Workspace.test.tsx`, e2e `site` (2 cliques) |
| FR-002 | TD-001 | `Workspace.test.tsx` |
| FR-003 a FR-006, FR-014 | TD-002 | `homeLayout.test.ts`, `Workspace.test.tsx` |
| FR-007, FR-008 | TD-003 | `homeData.test.ts` |
| FR-009, FR-010 | TD-003 | `homeData.test.ts`, `Workspace.test.tsx` |
| FR-012 | TD-004 | ordem dos blocos em `homeLayout.ts` |
| FR-013, FR-015 | 013/014 já entregam: pré-render, PT/EN, `useDocumentMeta('home')` | e2e `shell` e `site` |

## Technical Decisions
### TD-001: Cabeçalho
O destaque da 013 ganha a foto (`contact.photo`, com `alt`, `width` e `height`). As chamadas passam a ser "Ver projetos", "Currículo" e "Contato" (dado em `homeLayout.ts`). O terminal sai da home e fica em `/terminal`.

### TD-002: Quatro destaques
`HOME.blocks` traz `projects: ['juno', 'sammy', 'ecoshop', 'financeapp']`. Um teste confere que a lista é igual aos quatro primeiros `featuredProjects` do currículo, sem o currículo entrar no pacote da home.

### TD-003: Números e atividade, funções puras
`src/data/homeData.ts`:
- `homeNumbers` conta projetos, estudos de caso (projetos com `caseStudy`), filmes e livros; contagem zero é omitida.
- `recentActivity` devolve até 5 projetos na ordem do catálogo (`groupByYear` da 005), cada um com tipo, data, título, link e a marca de ordem indeterminada do ano.

Os dois blocos moram no mesmo chunk sob demanda da prateleira (014), para o código do catálogo não entrar no 1º acesso.

### TD-004: Ordem
Perfil, destaques, números, atividade, acesso rápido (com `/pessoal` quando no ar), GitHub.
