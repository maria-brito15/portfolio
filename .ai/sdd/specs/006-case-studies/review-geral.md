# 006 Case studies, revisão geral (spec)
**Data:** 2026-11-22 · **Revisor:** agente com contexto novo · **Escopo:** `requirements.md` v1.0, `design.md` v0.1 (+ §14.1), `tasks.md` v1.0, contra `AGENTS.md`, `.ai/steering/*`, 002, 003, 005 e o código atual. Nenhum código, spec ou `.status` foi alterado. `.status` lido: `tasks:approved`.

## Estado da implementação
```
Claim:     nenhuma tarefa da 006 foi implementada; os componentes antigos continuam intactos (pré-condição da T1.1)
Command:   test -e src/components/case; test -e src/content/cases; test -e src/hooks/useCurrentSection.ts   (cada um); wc -l src/pages/case-study/*
Exit code: 1, 1, 1 (não existem); wc 0
Summary:   `WhatsAppDispatcherPt.tsx` 1233 linhas e `...En.tsx` 1154 (total 2387, batem com o design); sem evidence.md; sem dourado em `src/content/__fixtures__/` (só `example.fixture.ts`).
Verdict:   PASS (coerente com "ainda não implementada")
```
```
Claim:     o conteúdo do caso atual bate com os números do design/tarefas (14 h2, 3 h3, 3 tabelas, 14 "Em termos técnicos")
Command:   grep -c "<h2" / "<h3" / "<table" / "Em termos técnicos" em src/pages/case-study/WhatsAppDispatcherPt.tsx ; grep -c "<h2" ...En.tsx
Exit code: 0
Summary:   h2 = 15 (PT e EN), h3 = 3, table = 3, "Em termos técnicos" = 14. Dos 15 `h2`, um é "Escopo deste material" (`id="scope-title"`) e 14 são seções. O tasks.md T1.1 exige "contagens batem com o código antigo: 14 `h2`" e T5.1/T5.3 exigem "14 `h2`"; o dourado de h2 teria 15.
Verdict:   FAIL -> spec fix needed: 006/design.md §6/§9.1 e 006/tasks.md T1.1, T4.4, T5.1, T5.3 (dizer em que nível fica o título "Escopo deste material" na página nova e contar h2 coerente com o dourado)
```
```
Claim:     o estado das dependências em outras specs é o descrito (003 e 005 sem tasks.md)
Command:   ls .ai/sdd/specs/003-content-migration .ai/sdd/specs/005-projects-catalog ; git log --oneline | grep 003 ; grep -n "caseStudy" src/content/projects.content.ts
Exit code: 0
Summary:   003 tem tasks.md e está implementada (commit 1895a04, T6.1); 005 tem tasks.md. `projects.content.ts` tem `id: 'whatsapp-dispatcher'` e `caseStudy: '/estudos-de-caso/whatsapp-dispatcher'` (caminho interno).
Verdict:   FAIL -> spec fix needed: 006/tasks.md "Dependências externas", "Readiness Check" e TL-001 (IDs T da 003 e da 005 já existem; 003 não está mais "sem código")
```

## Achados por FR e NFR (revisão de especificação)
| ID | Tarefas | Verificação definida | Verdict (spec) | Observação |
| --- | --- | --- | --- | --- |
| FR-001 | T2.1-T2.3, T3.1-T3.2, T4.1, T6.1 | schema + `content:check` + grep | PASS | `npm run content:check` existe (`package.json`) |
| FR-002 | T2.2, T4.3, T5.4 | Tables.test + axe | PASS | |
| FR-003 | T2.2, T4.4, T4.6 | CaseParts.test (dl antes do 1º h2) | PASS com ressalva | contagem de h2 (ver acima) |
| FR-004 | T4.4, T4.5, T4.7, T5.4 | hook test, state.test, e2e | PASS | `[aria-current]` é testado só em T4.7, mas o claim aparece em T4.5 (ordem de rastreio) |
| FR-005 | T4.6, T4.7, T5.4 | e2e 390 px | PASS | "Should" tratado como Must nos testes: aceitável |
| FR-006 | T2.2, T2.3, T5.2 | cases.test, caseLink.test | FAIL parcial | G-02: contradiz o uso do campo `caseStudy` na 005 |
| FR-007 | T1.1, T3.1, T3.2, T5.1 | dourado + equivalência | FAIL parcial | G-01 (h2), G-06 (como rodar `.mts`) |
| FR-008 | T2.3, T4.6, T5.2 | routes inalterado + caseLink | PASS | "redirecionar o antigo" fica vazio por decisão 3; correto |
| FR-009 | T4.6, T5.3 | `renderRoute` + checkDist | PASS | |
| NFR-001 | T4.6, T5.3, T5.4 | measureBundle | FAIL parcial | G-04 |
| NFR-002 | T4.2, T5.3 | grep `dangerouslySetInnerHTML` | PASS | |
| NFR-003 | T4.3, T4.4, T4.7, T5.4 | axe, tabela, foco | PASS | |
| US-001..003 | via FR | | PASS | |

## Checagem estrutural
```
Claim:     contagem e tamanho das tarefas (18 tarefas, 58 h, 1 a 4 h cada)
Command:   soma manual das estimativas (T1.1 3 | T2.1-2.3 3,3,3 | T3.1-3.2 4,4 | T4.1-4.7 2,4,3,3,2,4,4 | T5.1-5.4 4,3,3,4 | T6.1 3)
Exit code: n/a (leitura)
Summary:   18 tarefas, soma = 59 h (cabeçalho do tasks.md e INDEX.md dizem 58 h). Todas entre 1 e 4 h; todas com Requisito, Dependências, Critérios e Verificação; IDs sem buraco; sem ciclo.
Verdict:   FAIL -> spec fix needed: 006/tasks.md cabeçalho (58 h vs 59 h) e .ai/sdd/INDEX.md (linha da 006)
```
```
Claim:     arquivos e comandos citados nas verificações existem
Command:   ls src/content/__fixtures__ src/i18n/parity.test.ts scripts/parity.test.ts src/styles/{state,contrast,styles}.test.ts src/test/setup.ts scripts/{prerender,checkDist,measureBundle,lighthouseRun}.* ; grep -n '"content:check"\|"build:prova"' package.json ; grep -n "tsx\|ts-node\|vite-node\|engines" package.json
Exit code: 0 (arquivos e scripts existem); `tsx`/`ts-node`/`vite-node` ausentes
Summary:   `jsdom` é devDependency (confirmado). Não há executor de TypeScript/JSX para os scripts `scripts/freezeCaseGolden.mts` e `scripts/migrateCase.mts`: o Node (`>=20.19`) não importa `.tsx` com JSX; nenhuma tarefa diz como rodá-los (os demais scripts são `.mjs` ou testes vitest).
Verdict:   FAIL -> spec fix needed: 006/design.md TD-005/§9.1 e 006/tasks.md T1.1 e T3.1 (como o gerador/congelador é executado, p.ex. dentro de vitest, já que rodam uma vez)
```
```
Claim:     a medição do chunk do caso (T5.3/T5.4) é possível com os scripts atuais
Command:   grep -n "PAGES\|dist-prova\|argv" scripts/measureBundle.mjs scripts/lighthouseRun.mjs
Exit code: 0
Summary:   `measureBundle.mjs` mede só `_prova.html`/`en/_prova.html`; `lighthouseRun.mjs` abre só a `/_prova`. `dist-prova` contém as rotas reais (prerenderPaths inclui todas), mas o script não as mede. T5.3 roda `measureBundle.mjs dist-prova` e T5.4 `lighthouseRun.mjs` sem URL. Quem estende os scripts é a 005 (T5.2), que a 006 não lista como dependência nesses pontos (TL-003 só questiona o build de prova).
Verdict:   FAIL -> spec fix needed: 006/tasks.md T5.3, T5.4 e "Dependências externas" (depender de 005/T5.2 ou estender os scripts aqui)
```

## Contradições com steering e outras specs
- **Rotas, conteúdo, PT/EN, sem dado inventado:** respeitados; rota continua em `routes.ts`, conteúdo em `src/content/cases/`, texto de interface em `ui.ts`, migração sem texto novo. PASS.
- **`importers.test.ts` (003):** só barra `registry`, os 8 `*.content` listados e `schema/*`. `CaseStudy.tsx` importar `cases/whatsapp-dispatcher.content` direto passa; `cases.ts` precisa evitar `registry`/`schema` (a spec já diz isso). PASS. Mas `src/content/cases/` é subpasta: confirmar que o validador (`listContentFiles`, recursivo) e a lista fixa de `registry.test.ts` (9 arquivos) a acompanham; T2.3 cita `registry.test.ts`, OK.
- **Requisitos vs decisão da Duda:** Q-004 do `requirements.md` aprova só marcação "parágrafo, lista, código, ênfase"; os blocos `h3`, `callout`, `tech`, `example`, `terms` foram aceitos apenas em `design.md` §14.1. O requirements aprovado não registra isso. -> spec fix needed: 006/requirements.md Q-004 (nota de emenda com data) ou aceitar §14.1 como registro (decisão da Duda).
- **Conflito com a 005:** ver G-02.
- **Fixtures:** golden com texto real do caso dentro de `src/content/__fixtures__/` (`__fixtures__` hoje só tem exemplo, e a 005 declara "fixture marcada como exemplo, nunca dado dela"). O dourado é cópia de dado dela por desenho (necessário à equivalência); sem conflito de escopo, mas o nome da pasta sugere "exemplo". Baixo.

## Gaps (só lacunas; nenhum requisito novo)
| ID | Lacuna | Onde corrigir (spec fix needed) |
| --- | --- | --- |
| G-01 | "14 `h2`" vs 15 `h2` reais (14 seções + "Escopo deste material"); o dourado e a equivalência (T1.1, T5.1, T5.3, V-12) quebram ou ficam ambíguos; o design põe o escopo em `aside` sem dizer o nível do título | 006/design.md §6 e §9.1; 006/tasks.md T1.1, T4.4, T5.1, T5.3 |
| G-02 | FR-006: a 006 diz que a 005 usa `caseByProject` (TD-009, T5.2) e que o projeto não guarda o endereço, mas a 003 já migrou `caseStudy` no projeto e a 005 o usa (link e filtro "tipo"). Além disso, `caseByProject` na página do projeto importaria o texto do caso no chunk de `ProjectDetail` (limite 8 KB da 005) | 006/design.md TD-009; 006/tasks.md T2.3 e T5.2; alinhar com 005/design.md TD-005 |
| G-03 | Dependências externas obsoletas: 003 implementada e com tasks.md; 005 com tasks.md; IDs devem ser ligados (TL-001) | 006/tasks.md "Dependências externas", "Readiness Check", TL-001 |
| G-04 | Medição de chunk e Lighthouse do caso dependem de `measureBundle`/`lighthouseRun` com páginas por argumento, que só a 005 T5.2 cria; a 006 não declara a dependência | 006/tasks.md T5.3, T5.4 |
| G-05 | Total de horas: 59 h somadas vs 58 h declaradas (tasks.md e INDEX.md) | 006/tasks.md cabeçalho; INDEX.md |
| G-06 | Sem executor definido para `freezeCaseGolden.mts` e `migrateCase.mts` (JSX/TS, sem tsx) | 006/design.md TD-005; 006/tasks.md T1.1, T3.1 |
| G-07 | T1.1 tem "Dependências: nenhuma", mas o dourado precisa renderizar `CaseStudy` com texto de interface e depende do ambiente de teste (`src/test/setup.ts`); implícito. Também `routes.ts`/`useDocumentMeta` são lidos por `CaseStudy` | baixo; explicitar em T1.1 |
| G-08 | Ordem de rastreio: T4.5 afirma que `state.test.ts` confere `[aria-current]`, mas a regra CSS nasce na T4.7 | 006/tasks.md T4.5 (retirar o claim ou mover) |
| G-09 | Requirements Q-004 não registra a ampliação para blocos estruturais (só o design §14.1) | 006/requirements.md Q-004 |

## Veredito
**Spec 006: APROVÁVEL COM RESSALVAS (nenhuma implementação para revisar).** Cobertura FR/NFR → tarefa completa, tarefas de 1 a 4 h, verificação por tarefa presente, ordem "dourado primeiro, remoção por último" correta. Ressalvas que travam execução: G-01 (contagem de `h2` falsa), G-02 (conflito de fonte com a 005 e risco de peso no chunk), G-04 (medição) e G-06 (como rodar os scripts). `.status` não foi alterado; `review:done` só com confirmação da Duda.
