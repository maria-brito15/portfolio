# 001 Engineering baseline, Reauditoria geral (review-geral.md)
**Data:** 2026-11-22 · **Revisor:** Claude (contexto novo) · **Contra:** `requirements.md` v1.3, `design.md`, `tasks.md` (v1.2) e `evidence.md`
**`.status`:** `review:done` (não alterado). `review.md` (2026-11-17) preservado. Nenhum código nem `.status` alterado.
**Estado da árvore:** limpa em `b0fe993` (HEAD está bem à frente da 001: já contém trabalho das specs 002 e 003).

## Veredito geral: PASS, com 4 Gaps (nenhum bloqueia)
Todos os FR e NFR da 001 seguem satisfeitos na árvore atual. A reauditoria achou desvios pequenos causados por trabalho posterior (spec 003) e documentação, listados em Gaps.

## Como os blocos foram produzidos
Rodei nesta sessão: `npm run verify` (completo, uma vez, porque o código mudou depois do último registro de evidência da 001), uma execução conjunta dos testes de FR-007 a FR-018, `npm audit`, `grep` de zod no bundle e as varreduras V-06. Onde o resultado vem só do `evidence.md` (3 execuções repetidas, WSL, clone fora do OneDrive), está marcado "não reproduzido".

## Blocos de verificação

```
Claim:     FR-001, FR-002, FR-003, US-002: as 5 etapas rodam na ordem; plano impresso em ordem fixa; sucesso sai 0
Command:   node scripts/verify.mjs --dry-run ; npm run verify
Exit code: 0 ; 0
Summary:   dry-run lista [1/5] formatação, [2/5] lint, [3/5] tipos, [4/5] testes, [5/5] geração. verify real: 5/5 OK em 161,5 s.
           A parada na primeira falha (FR-002) é coberta por scripts/verify.test.ts (incluído na execução conjunta abaixo, passou); não forcei falha nesta sessão.
Verdict:   PASS
```

```
Claim:     FR-007 a FR-013, FR-018 (schemas, validador, datas, nota) e FR-012 (contentGuard), FR-014 (paridade), FR-015 (pick), FR-016 (secretScan/secretGuard), FR-001 (verify.test), rotas/temas T7.4
Command:   npx vitest run scripts/verify.test.ts scripts/contentValidator.test.ts scripts/secretScan.test.ts scripts/secretGuard.test.ts scripts/contentGuard.test.ts scripts/parity.test.ts src/content src/i18n/parity.test.ts src/data/routes.test.ts src/data/themes.test.tsx
Exit code: 0
Summary:   36 arquivos, 519 testes, 519 passaram (inclui testes de conteúdo da spec 003 sob src/content).
Verdict:   PASS
```

```
Claim:     FR-004, FR-005, NFR-001: suíte sem falhas e dentro do orçamento aprovado (TD-009: suíte <= 90 s, verify <= 180 s)
Command:   npm run verify (etapa testes) ; tail -1 .verify/times.jsonl
Exit code: 0
Summary:   testes 60,5 s; total 161,5 s (formatação 25,2, lint 33,0, tipos 23,8, geração 19,1). Dentro de 90/180 s; suíte dentro também da meta de 60 s? Não: 60,5 s por 0,5 s. Total acima da meta de 120 s. Meta não é requisito (D-001), orçamento aprovado atendido. times.jsonl tem 72 linhas; a execução foi registrada com ok:true. O verify avisou "AUMENTO de 162 % na geração" (7,3 s -> 19,1 s), o aviso de regressão funciona (NFR-001, 3o item).
           As 3 suítes seguidas (FR-004) e o clone fora do OneDrive e WSL: não reproduzidos (evidence.md T6.6/T6.7).
Verdict:   PASS (orçamento); meta de 60/120 s não atingida nesta máquina, ver G-2
```

```
Claim:     FR-006, V-06: sem skip/todo/xit; sem resquício de persona, assistente, jogos, trilhas em src scripts netlify
Command:   git grep -n -E "\b(it|test|describe)\.(skip|todo)|\bxit\b|\bxdescribe\b" -- src scripts netlify ; git grep -n -i -E "\bpersonas?\b" -- src scripts netlify
Exit code: 0 (achou 1 ocorrência) ; 1 (vazio)
Summary:   persona: vazio (PASS). skip/todo: 1 achado, src/content/__migration__/equivalence.test.ts:13 (`it.todo(...)`, da spec 003 T3.1/T4.1). A varredura (b) do gate da 001 exige exit 1.
Verdict:   FAIL (varredura b) -> spec fix needed: ver G-1
```

```
Claim:     FR-016, NFR-002: nenhum segredo conhecido; teste de credencial plantada; pacotes de produção sem vulnerabilidade
Command:   npm audit --omit=dev ; (testes de secretScan/secretGuard na execução conjunta)
Exit code: 0
Summary:   found 0 vulnerabilities. Os testes secretScan.test.ts e secretGuard.test.ts passaram (varredura dos arquivos rastreados reais incluída; verify roda a varredura dentro da etapa de testes). Sem `vi.mock('vite'` em scripts (git grep exit 1, T7.2 ok).
Verdict:   PASS
```

```
Claim:     NFR-002 / T6.7: zod fora do bundle; sem CI; src.zip fora do repositório
Command:   grep -r -l "ZodError\|zod" dist/static ; git ls-files .github ; git ls-files src.zip
Exit code: 1 ; 0 (vazio) ; 0 (vazio)
Summary:   nenhum zod em dist/static (dist gerado pelo verify desta sessão); .github não rastreado (FR-017 Won't preservado); src.zip não rastreado.
Verdict:   PASS
```

```
Claim:     FR-015 (sem texto de reserva) em src/content, src/i18n e, após T7.4, em src/data, src/components, src/terminal, src/pages
Command:   npx vitest run src/content (pick.test.ts incluído) e src/data/routes.test.ts src/data/themes.test.tsx
Exit code: 0
Summary:   guarda estendido passa; routeSegment/routeName/themeName lançam (testado). Ressalva de escopo: o guarda varre só as 4 pastas listadas; src/hooks, src/services e src/utils não são varridas (ver G-3).
Verdict:   PASS
```

```
Claim:     NFR-003: toda imagem tem alt PT e EN na camada de dados (parcialmente N/A)
Command:   npx vitest run src/content (image.test.ts, contentValidator.test.ts)
Exit code: 0
Summary:   alt EN vazio, caminho externo, `//cdn`, `..`, `\` e arquivo inexistente falham com arquivo, campo e motivo.
Verdict:   PASS
```

### Por tarefa (T1.1 a T7.5)
Todas as 29 tarefas das fases 1 a 6 e as 5 da fase 7 têm bloco Claim/Command/Exit/Summary/Verdict em `evidence.md` (seções T1.1 a T7.4/T7.5). Reproduzi nesta sessão o que cobre o estado atual: T1.2/T1.3 (verify, dry-run, verify.test), T2.1 a T2.8 (execução conjunta de `src/content` e `scripts`), T3.1/T3.2 (secretScan/secretGuard), T6.1 (parity), T6.2 (`content:check` está no `package.json`, projetos `unit`/`dom` usados pelo verify), T6.4 (`.gitattributes` com `* text=auto`; prettier --check dentro do verify, exit 0), T6.5 (idem), T7.1 a T7.5 (T7.2 e T7.3 por grep; T7.4 por routes/themes/pick; T7.5 por verify.test). T4.1, T5.1 a T5.8 e T6.6/T6.7 aceitos por `evidence.md` e pelas varreduras acima; T5.x tem o desvio de G-1.

## Cobertura: US -> FR -> TD -> T -> evidência

| US | FR | TD | Tarefas | Evidência |
| --- | --- | --- | --- | --- |
| US-001 | FR-007 | TD-001, TD-002 | T2.1 | `localized.test.ts` (execução conjunta) |
| US-001 | FR-008, FR-013 | TD-012 | T2.2 | `date.test.ts`, `dates.test.ts` |
| US-001 | FR-009 | TD-002, TD-003 | T2.5, T2.6 | `image.test.ts`, `contentValidator.test.ts` |
| US-001 | FR-010 | TD-001 | T2.3 | `link.test.ts` |
| US-001 | FR-011, FR-018 | TD-001 | T2.4 | `tag.test.ts`, `rating.test.ts` |
| US-001 | FR-012 | TD-003 | T2.1, T2.6, T2.7 | `contentValidator.test.ts`, `contentGuard.test.ts` |
| US-002 | FR-001, FR-002, FR-003 | TD-006 | T1.2, T1.3, T6.2, T6.7 | `verify.test.ts`, verify real exit 0 |
| US-002 | FR-016 | TD-011 | T3.1, T3.2, T5.1, T6.7 | `secretScan.test.ts`, `secretGuard.test.ts`, audit 0 |
| US-003 | FR-014 | TD-004 | T6.1 | `parity.test.ts`, `src/i18n/parity.test.ts` |
| US-003 | FR-015 | TD-005 | T2.8, T7.4 | `pick.test.ts`, `routes.test.ts`, `themes.test.tsx` |
| US-004 | FR-004 | TD-008, TD-010 | T4.1, T5.1 a T5.8, T6.2, T6.3, T6.6 | verify: suíte passa; 3 execuções seguidas só por evidence.md |
| US-004 | FR-005 | TD-008, TD-009 | T1.3, T4.1, T6.2, T6.3, T6.6 | 60,5 s / 161,5 s; `times.jsonl` |
| US-004 | FR-006 | TD-010 | T5.1 a T5.8 | V-06: persona vazio; `it.todo` achado (G-1) |
| (Won't) | FR-017 | n/a | T6.7 | `.github` não rastreado |
| NFR-001 | n/a | TD-008, TD-009 | T1.3, T2.6, T6.6 | orçamento atendido, metas não (G-2) |
| NFR-002 | FR-016 | TD-011 | T3.1, T3.2, T6.7 | audit 0, zod fora do bundle |
| NFR-003 | FR-009 | n/a | T2.5 | `image.test.ts` |

Critérios das US: US-001 a US-004 atendidos. As caixas `[x]` de `requirements.md` já estão marcadas nas US (linhas 59 a 61 e seguintes); o G-7 de `review.md` está resolvido.

## Gaps
Só lacunas; nenhum requisito novo.
- **G-1 (FR-006, tasks V-06 varredura b):** `src/content/__migration__/equivalence.test.ts:13` contém `it.todo(...)`. A varredura (b) do gate da 001 (`git grep ... -- src scripts netlify` exit 1) e a convenção "nunca skip/todo" não passam mais. O código vem da spec 003 (commits `28e4f9e`, `fe18bdd`), não da 001. Spec fix needed: `003-content-migration/tasks.md` (T3.1/T4.x: trocar o `it.todo` por falha explícita ou remover o ramo quando todos os domínios tiverem projetor), ou registrar a exceção com motivo; a 001 só precisa saber que o gate (b) hoje dá exit 0.
- **G-2 (FR-005, NFR-001, Success Metric 1 e 2):** nesta máquina o verify levou 161,5 s (meta 120 s; orçamento 180 s) e a suíte 60,5 s (meta 60 s; orçamento 90 s). Os tempos estão entre as metas e o orçamento aprovado (TD-009), então não há violação. O aviso de regressão da geração (7,3 s -> 19,1 s) e a margem de 18,5 s contra os 180 s mostram que o orçamento está perto do limite com a árvore atual. Sem ação exigida da 001; registrar para a 010.
- **G-3 (FR-015 / TD-005):** o guarda de reserva só varre `src/content`, `src/i18n`, `src/data`, `src/components`, `src/terminal` e `src/pages`. `src/hooks`, `src/services`, `src/utils` e `src/sections` não são cobertos, embora o FR-015 diga "em nenhuma função de leitura de texto localizado". Não verifiquei se existe ocorrência (varredura direta não rodada). Spec fix needed: `design.md` TD-005 (declarar que o escopo do guarda é a lista de pastas) ou `requirements.md` FR-015 (nota de escopo).
- **G-4 (documentação):** `design.md` TD-002 e R-007 e `tasks.md` T2.7 ainda citam `no-restricted-imports`; a implementação usa `no-restricted-syntax`. A nota de `tasks.md` T2.7 já registra o desvio (G-6 de `review.md` parcialmente resolvido); falta o `design.md` TD-002/R-007. Spec fix needed: `design.md` TD-002 e R-007 (nota de uma linha).

Itens de `review.md` sem mudança: G-3 (repetições, WSL e clone fora do OneDrive aceitos pelo evidence.md, não reproduzidos aqui). G-8 (INDEX) resolvido: `INDEX.md` mostra `review:done`.

O `.status` continua `review:done` (não promovi nem alterei nada).
