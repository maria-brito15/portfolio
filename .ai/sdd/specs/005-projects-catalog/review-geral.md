# 005 Projects catalog, revisão geral (spec)
**Data:** 2026-11-22 · **Revisor:** agente com contexto novo · **Escopo:** `requirements.md` v1.0, `design.md` v0.1 (+ "Decisões da Duda"), `tasks.md` v1.0, contra `AGENTS.md`, `.ai/steering/*`, 002, 003 e o código atual. Nenhum código, spec ou `.status` foi alterado. `.status` lido: `tasks:approved`.

## Estado da implementação
```
Claim:     nenhuma tarefa da 005 foi implementada
Command:   test -e src/catalog; test -e src/components/catalog; test -e src/pages/Projects.tsx; test -e src/pages/ProjectDetail.tsx; test -e src/content/rubric.content.ts; test -e src/content/projectCatalog.content.ts   (cada um)
Exit code: 1 (todos: nenhum existe)
Summary:   sem evidence.md nesta pasta; git log só traz o commit de specs (f3cca2f); `git grep pattern -- src/data/routes.ts` exit 1 (sem rota-padrão).
Verdict:   PASS (coerente com "ainda não implementada")
```
```
Claim:     o gate G0 ("003 fechada") do tasks.md reflete o estado real
Command:   git log --oneline | grep 003 ; cat .ai/sdd/specs/003-content-migration/.status ; ls src/content/projects.content.ts
Exit code: 0
Summary:   003 tem código e `evidence.md` de fechamento (commit 1895a04 "evidencia de fechamento (T6.1)"); `.status` da 003 continua `tasks:approved` (T6.2 aguarda a Duda); `projects.content.ts` existe e está no registro. O tasks.md da 005 diz "003 `.status` é `design:approved` (sem tasks.md)", o que está desatualizado.
Verdict:   FAIL -> spec fix needed: 005/tasks.md, "Readiness Check" (G0) e "Lacunas" G0; 005/design.md, "Contrato esperado da 003" ("o design dela não existe")
```

## Achados por FR e NFR (revisão de especificação)
Cobertura FR → design → tarefa conferida linha a linha contra `tasks.md` "Coverage". "Verdict" aqui é de **especificação** (rastreável, verificável, sem contradição); execução fica para a implementação.

| ID | Design | Tarefas | Verificação definida | Verdict (spec) | Observação |
| --- | --- | --- | --- | --- | --- |
| FR-001 | TD-009, V-01/05 | T1.3, T3.2, T4.1 | vitest order + Projects | PASS | |
| FR-002 | TD-009 | T1.3, T4.1 | order.test | PASS | |
| FR-003 | TD-001/010 | T1.4, T4.2 | filters.test | PASS | TD-010 esconde stack com <2 projetos: o "Validação" do requirements usa `stack=react,java`; ver Gap G-08 |
| FR-004 | TD-002/012 | T4.2, T5.1 | Projects.test + e2e | PASS | |
| FR-005 | TD-001 | T1.4, T4.2, T5.1 | filters.test | PASS | |
| FR-006 | TD-003/012 | T3.2, T4.3 | ProjectDetail.test | PASS | |
| FR-007 | TD-003/004 | T2.1, T2.2, T4.4 | routes/prerender test | FAIL parcial | nenhuma tarefa testa a **troca de idioma em execução** no detalhe (`pathInLang`/`LanguageContext` recebem slug); só `equivalentPath`. G-04 |
| FR-008 | TD-005/006 | T1.1, T1.8, T3.1, T4.1, T4.3 | schema + RubricExplainer | PASS | |
| FR-009 | TD-006/007 | T1.2, T1.6 | score.test (tabela + 10^4 combinações) | PASS | cobertura exemplar |
| FR-010 | TD-006/007 | T1.1, T1.2, T1.6 | idem | PASS | |
| FR-011 | TD-008 | T1.5 | Cover.test | PASS | não afirma "6 blocos" (003 migrou 3 capturas do EcoShop): correto |
| FR-012 | TD-012 | T1.1, T4.3, T5.1 | schema `demo` https; teste de `rel` | PASS | |
| FR-013 | TD-002/012 | T4.2, T5.1 | e2e teclado | PASS | |
| FR-014 | TD-002/003 | T2.2, T4.1, T4.4 | prerender.test + checkDist | PASS | |
| FR-015 | TD-003 | T2.1, T4.4 | routes.test | PASS | |
| NFR-001 | TD-011 | T0.1, T1.4, T5.2, T5.3 | measureBundle + prova | FAIL parcial | G-05 (pipeline de medição) |
| NFR-002 | Segurança | T1.4, T4.2, T5.1 | filters.test + e2e | PASS | |
| NFR-003 | TD-007/012 | T1.6, T4.2, T5.1, T5.3 | axe, 390 px | PASS | |
| TD-014 | tabela de remoção | T4.5 | `git grep` exit 1 | PASS | |

## Checagem estrutural
```
Claim:     contagem e tamanho das tarefas (23 tarefas, 73 h, 1 a 4 h cada)
Command:   soma manual das estimativas de tasks.md (T0.1 4 | T1.1-1.9: 3,3,3,4,3,3,2,3,2 | T2.1-2.2: 4,4 | T3.1-3.3: 2,3,1 | T4.1-4.5: 4,4,4,3,3 | T5.1-5.3: 4,4,3)
Exit code: n/a (leitura)
Summary:   23 tarefas, 73 h; todas entre 1 e 4 h; todas têm Requisito, Dependências, Critérios e Verificação; IDs T0.1..T5.3 sem buraco; dependências em ordem (nenhum ciclo).
Verdict:   PASS
```
```
Claim:     comandos de verificação citados existem no repositório
Command:   ls src/i18n/parity.test.ts src/styles/{state,contrast,styles}.test.ts scripts/{prerender,measureBundle,checkDist,serveDist}.test.ts scripts/{measureBundle,lighthouseRun,inpRun,checkDist}.mjs e2e playwright.config.ts ; grep -n '"verify"\|"prova"' package.json
Exit code: 0
Summary:   todos existem. `e2e/catalog.e2e.ts` é novo (esperado). Projetos do Playwright são `site` e `shell`.
Verdict:   PASS
```
```
Claim:     o ambiente da medição bate com o que T5.1/T5.2 assumem
Command:   grep -n "dist-prova\|PAGES\|argv" scripts/measureBundle.mjs scripts/lighthouseRun.mjs scripts/inpRun.mjs ; grep -n '"prova"' package.json
Exit code: 0
Summary:   `measureBundle.mjs` tem `PAGES = ['_prova.html','en/_prova.html']` fixo e default `dist-prova`; `lighthouseRun`/`inpRun` servem `dist-prova` fixo; o script `prova` do package.json não passa argumento. As tarefas (T5.2) falam em medir `dist` e em `npm run prova` (T5.3) sem editar `package.json`.
Verdict:   FAIL -> spec fix needed: 005/tasks.md T5.2 (Arquivos prováveis: incluir `package.json`; dizer `dist` ou `dist-prova`) e design.md TD-011/V-10
```

## Contradições com steering e outras specs
- **Rotas só em `routes.ts`, conteúdo em `src/content/`, PT/EN, sem dado inventado:** respeitados. T3.1 a T3.3 bloqueadas por conteúdo da Duda; propostas marcadas. PASS.
- **`importers.test.ts` da 003** (`src/content/importers.test.ts`): proíbe qualquer arquivo fora de `src/content/` de importar (não `import type`) `projects.content`, `registry` ou `schema/*`. O adaptador `src/catalog/projectView.ts` (T1.7, T4.1) e `Projects.tsx` precisam importar `projects.content`, `rubric.content` e `projectCatalog.content` no navegador. Sem editar essa lista, o `verify` falha na T4.1. Nenhuma tarefa nem o design cita o teste. -> spec fix needed: 005/tasks.md T1.7 ou T4.1 (acrescentar a atualização de `importers.test.ts`/`NEW_FILES` e o arquivo em "Arquivos prováveis") e design.md "Arquivos que esta spec ... ajusta".
- **Header/estado dos documentos:** `design.md` diz "Status: draft, v0.1", "Perguntas (aberta)" e "design:draft" na seção Confirm, mas `tasks.md` e o `.status` tratam o design como aprovado (DQ aceitas). `tasks.md` também abre com "Status: draft". Inconsistência de cabeçalho, não de decisão. -> spec fix needed: 005/design.md (cabeçalho e "Confirm before building" item 4) e 005/tasks.md (cabeçalho).
- **Contrato da 003 no design:** supõe `name` texto simples, `date`, `description` "ou estrutura da marcação". Real (`src/content/schema/project.ts`): `name: Localized`, `start`, `description` com `**negrito**` (RichText), `caseStudy` caminho interno, `images` com 3 do EcoShop. O tasks.md (L-A, R-004) já avisa e delega ao adaptador; falta só a "linha de correção" prometida na T0.1. Já divergente, tratado. PASS com ressalva.
- **006 depende do mesmo ponto:** 005 usa o campo `caseStudy` do projeto (003) para o link e o filtro "tipo"; a 006 (TD-009, T5.2) afirma que a 005 usa `caseByProject` e que o projeto "não guarda cópia do endereço". Ver G-02.

## Gaps (só lacunas; nenhum requisito novo)
| ID | Lacuna | Onde corrigir (spec fix needed) |
| --- | --- | --- |
| G-01 | G0 e "Contrato esperado da 003" desatualizados: a 003 está implementada (evidência T6.1) e tem design; o `.status` da 003 segue `tasks:approved` e a 005 não diz qual estado destrava G0 (fechada = `review:done`? T6.2 pendente da Duda?) | 005/tasks.md "Readiness Check" e "Lacunas" G0; 005/design.md "Contrato esperado da 003" |
| G-02 | Fonte da ligação projeto ↔ caso: 005 (T1.4 filtro `tipo`, T4.3 link) lê `caseStudy` do projeto; 006 (TD-009, T5.2) exige `caseByProject` na página do projeto. Duas fontes; e `caseByProject` importaria `cases.ts` + o texto do caso (2.500 a 3.000 linhas) para o chunk de `ProjectDetail`, contra o limite de 8 KB (+6 KB compartilhado, TD-011) | 005/design.md TD-005/TD-012 e 005/tasks.md T4.3 (dizer qual campo manda); alinhar com 006/design.md TD-009 |
| G-03 | `importers.test.ts` (003) bloqueia a importação de conteúdo por páginas; nenhuma tarefa o atualiza (ver acima) | 005/tasks.md T1.7/T4.1 |
| G-04 | FR-007 "a troca de idioma leva ao mesmo projeto": sem teste de runtime (`pathInLang`, `LanguageContext`, seletor) com slug; T2.1 só cobre `equivalentPath` e `hreflang` | 005/tasks.md T2.1 (consumidores) ou T5.1 (e2e do seletor no detalhe) |
| G-05 | Medição: `measureBundle.mjs` fixa `PAGES`/`dist-prova`; `lighthouseRun.mjs` e `inpRun.mjs` servem `dist-prova`; T5.2 mede `dist` e T5.3 roda `npm run prova` (cadeia do package.json inalterada); `e2e` do catálogo diz "sobre `dist` via `serveDist`" mas o projeto `shell` usa o build de prova | 005/tasks.md T5.2/T5.3; 005/design.md TD-011, V-06, V-10 |
| G-06 | Seção "Arquivos que esta spec remove ou substitui" no design não lista `importers.test.ts`, `registry.test.ts` (lista fixa de 9 arquivos, a atualizar em T3.1/T3.2), `package.json` | 005/design.md "Arquivos que esta spec remove ou substitui" |
| G-07 | NFR-001 "filtrar em ≤ 200 ms com 50 projetos" só tem cobertura indireta (aceita pela Duda, DQ-010): registrado como limitação, sem medição de tempo | já declarado em T5.3; manter a ressalva |
| G-08 | Validação do requirements usa `stack=react,java` e `stack=react`, mas TD-010 (aceito, DQ-009) só mostra stack usada por >= 2 projetos; com o conteúdo real é preciso conferir se React/Java passam do limite. Se não passarem, a tabela de exemplos do requirements não vale no conteúdo real | 005/requirements.md "Validação" (nota) ou T1.4 (usar ids que existem em ≥ 2 projetos) |
| G-09 | T3.2 diz "os 6 projetos"/"lista de ids `['ecoshop', ...]`" fixa; o requirements/design chamam de "6" em vários pontos (contagem é dado) | baixo; manter o teste do conteúdo real como única fonte |

## Veredito
**Spec 005: APROVÁVEL COM RESSALVAS (nenhuma implementação para revisar).** Cobertura FR/NFR → tarefa completa, tarefas de 1 a 4 h, 73 h conferidas, verificação por tarefa presente. Bloqueios reais de execução: G-01 (gate G0 desatualizado), G-02 (conflito com 006) e G-03 (`importers.test.ts` quebra o `verify` na T4.1). `.status` não foi alterado; `review:done` só com confirmação da Duda.
