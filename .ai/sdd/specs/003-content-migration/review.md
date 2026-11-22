# 003 Content migration, Review (revisão geral, 2026-11-22)
**Revisor:** Claude (contexto novo; não viu a implementação). **`.status` lido:** `tasks:approved` (não alterado). **Base:** `requirements.md` v1.0 + emendas, `design.md`, `tasks.md`, `evidence.md`, AGENTS.md e `.ai/steering/*`. Código não editado.

## Veredito
**PASS com ressalvas de documentação.** Os 8 arquivos de conteúdo existem, estão registrados, validados e cobertos por equivalência; os 8 módulos antigos estão byte a byte intactos; a suíte e o `verify` passam. Nenhum FAIL de código. As ressalvas são lacunas de texto de spec (cabeçalhos e uma frase do tasks.md), listadas em Gaps. T6.2 (apagar `__migration__/`) não rodou, como previsto: depende da Duda.

## Execução desta revisão
```
Claim:     Testes de conteúdo (schemas, conteúdo real, equivalência, referências, importadores, paridade, registro, custo, rotas, SEO) passam
Command:   npx vitest run --project unit src/content scripts/contentValidator.test.ts src/data/routes.test.ts src/data/seo.test.ts
Exit code: 0
Summary:   30 arquivos, 444 testes passaram
Verdict:   PASS
```
```
Claim:     Os 8 módulos antigos não foram alterados pela 003 (hashes iguais aos da T1.1)
Command:   git hash-object src/data/{projects.tsx,experiences.ts,academics.ts,resume.ts,skillTimeline.ts,profile.ts,now.ts,uses.ts}
Exit code: 0
Summary:   8 hashes idênticos aos de evidence.md (0435ccaa, 07804e66, 065f44fc, d04f8240, 6d547dfd, 08ea8572, 2e6ad2d5, 465993b2)
Verdict:   PASS
```
```
Claim:     A feature está pronta: npm run verify completo
Command:   npm run verify (2 execuções)
Exit code: 1 ; 0
Summary:   1ª: falhou na etapa 5 (geração) após 16,4 s: "pré-render de /curriculo: sem <h1>" / ERR_MODULE_NOT_FOUND em .prerender/assets/Resume-*.js, total 168,5 s. Ocorreu enquanto outros revisores rodavam builds no mesmo diretório (há review-geral.md novos de 005 a 009), o que é compatível com colisão na pasta .prerender. 2ª, no mesmo código: 129 arquivos, 1671 testes, suíte 50,1 s, geração 13,1 s, total 149,6 s (orçamento 180 s)
Verdict:   PASS (com a observação do flake em Gaps G-05)
```
```
Claim:     Nenhum marcador [..] / texto de exemplo em conteúdo migrado (FR-012)
Command:   grep de colchetes com letra em src/content/*.content.ts + withNoPlaceholders via registry.test/parity (dentro dos 444 testes)
Exit code: 0
Summary:   nenhuma ocorrência em texto; validação do registro real sem problema
Verdict:   PASS
```
```
Claim:     Datas sem mês inventado (FR-009; 001 FR-013)
Command:   grep -n month src/content/{projects,experiences}.content.ts, comparado a date/period em src/data/projects.tsx e experiences.ts
Exit code: 0
Summary:   projetos: meses 2025-01, 2025-02, 2026-10 (com dateLabel "out/2026") e versões 2025-02 e 2026-01, iguais ao antigo; 3 projetos só com ano 2026; experiências: mês só onde o rótulo mostra MM/AAAA (02/2026, 01/2025, 01/2026 x2, 02/2025); "2º semestre de 2026" e "2025–2026" só com ano. Regra cruzada do schema e fatia de equivalência passam
Verdict:   PASS
```
```
Claim:     Conteúdo não importa zod nem é importado por páginas (NFR-001, TD-002)
Command:   grep import em src/content/*.content.ts (sem "import type") + importers.test.ts
Exit code: 0
Summary:   nenhum import de valor nos *.content.ts; importers.test.ts passa (dentro dos 444)
Verdict:   PASS
```

## Evidência por tarefa (reexecutada pelos testes acima; blocos originais em `evidence.md`)
| Tarefa | Claim | Comando de verificação (resumo) | Exit | Veredito |
| --- | --- | --- | --- | --- |
| T1.1 | Linha de base registrada | hashes batem (acima); tempos em evidence.md | 0 | PASS |
| T1.2 | parseRich, plainText, RichTextSchema | `rich.test.ts`, `schema/rich.test.ts` (dentro dos 444) | 0 | PASS |
| T1.3 | CalendarDate, withNoPlaceholders | `calendarDate.test.ts`, `placeholder.test.ts` | 0 | PASS |
| T2.1 | Schema de projeto (sem rating/variant/icon) | `project.test.ts` | 0 | PASS |
| T2.2 | Schema de experiência | `experience.test.ts` | 0 | PASS |
| T2.3 | Schema do acadêmico (nota sem teto) | `academics.test.ts` | 0 | PASS |
| T2.4 | Competências e currículo | `skills.test.ts`, `resume.test.ts` | 0 | PASS |
| T2.5 | Contato, agora, setup | `contact.test.ts`, `now.test.ts` | 0 | PASS |
| T3.1 | Arcabouço de equivalência | `__migration__/projectors.test.ts` | 0 | PASS |
| T4.1 a T4.5 | 8 domínios migrados, equivalência 24 testes | `__migration__/equivalence.test.ts`; hashes dos módulos antigos | 0 | PASS |
| T5.1 | Referências, etiquetas, importadores | `references.test.ts`, `importers.test.ts` | 0 | PASS |
| T5.2 | Paridade e registro (9 entradas) | `migration.parity.test.ts`, `registry.test.ts` | 0 | PASS |
| T5.3 | Custo ≤ 5 s | `contentCost.test.ts`; evidence.md registra 209 a 719 ms (não remedido aqui) | 0 | PASS |
| T6.1 | Fechamento | `verify` 2ª execução exit 0; V-14 verde | 0 | PASS com ressalva (G-01, G-05) |
| T6.2 | Descartar `__migration__/` | não executada; aguarda a Duda | n/a | PENDENTE (esperado) |

## Evidência por FR e NFR
| ID | Veredito | Evidência |
| --- | --- | --- |
| FR-001 | PASS | `projects.content.ts` (6 projetos), equivalência de projetos, 3 capturas do EcoShop (D1) |
| FR-002 | PASS | `rating` recusado pelo schema (`project.test.ts`); nenhum projeto com nota |
| FR-003 | PASS | 7 experiências em 3 grupos, contagem lida do módulo antigo |
| FR-004 | PASS | 17 disciplinas, nota sem teto, sem `hours`/`modality` (conteúdo real não os contém) |
| FR-005 | PASS | skills com `since` só junto de `source`; resume normalizado, destaques por id |
| FR-006 | PASS | contato com `mailto:`/https e foto 768x768 com alt PT/EN |
| FR-007 | PASS | now 1 item com `updated`; uses `{groups: []}`; `routes.test.ts`/`seo.test.ts` verdes |
| FR-008 | PASS | equivalência 8 domínios; descarte pendente da Duda (T6.2) |
| FR-009 | PASS | ver bloco de datas acima |
| FR-010 | PASS | `migration.parity.test.ts` (8 arquivos, EN removido em cópia) |
| FR-011 | PASS | `registry.test.ts`: 9 entradas; arquivo sem registro recusado |
| FR-012 | PASS | `placeholder.test.ts` e registro real válido |
| NFR-001 | PASS | validação real 209 a 719 ms (evidence.md); `importers.test.ts`; chunks comparados por nome e tamanho em evidence.md (não remedidos aqui; o build passou) |
| NFR-002 | PASS | varredura de segredos roda dentro do `verify` (exit 0); contatos já eram públicos |
| NFR-003 | PASS | alt PT/EN exigido por `ImageSchema`; `validateAll` real sem problema. Medição Lighthouse/axe N/A (só dados, sem tela) |

## Cobertura US → FR → TD → T → evidência
| US | FR | TD | Tarefas | Evidência |
| --- | --- | --- | --- | --- |
| US-001 | FR-001, 002, 003, 004, 005, 006, 007, 011 | TD-001 a 008, 010, 012, 014 | T1.2, T1.3, T2.1 a T2.5, T4.1 a T4.5, T5.1 | testes de schema, `registry.test.ts`, `references.test.ts` |
| US-002 | FR-008, 009, 012 | TD-009, 011 | T1.3, T3.1, T4.x, T6.1 | `equivalence.test.ts` (24), `placeholder.test.ts`, hashes dos antigos |
| US-003 | FR-010 | TD-004 | T5.2 | `migration.parity.test.ts` |
| NFR-001 | | TD-002, TD-013 | T5.1, T5.3, T6.1 | `contentCost.test.ts`, `importers.test.ts` |

## Checagens pedidas
- **Tipado e validado em `src/content/`:** sim, 8 schemas em `src/content/schema/`, todos no registro.
- **Paridade PT/EN:** testada nos 8 arquivos; `uses` é vazio, então o teste usa cópia com item de exemplo (declarado).
- **Nada inventado:** mês, carga horária, modalidade, nota de projeto e `since` sem fonte ficam ausentes. Único dado novo: alt das capturas do EcoShop e da foto, ambos com origem declarada (D1 e `photoAlt` de `portfolio.tsx`).
- **Referências entre arquivos:** `references.test.ts` (ids de `years[]`, `featuredProjects[]`, etiquetas); só no `verify`, por decisão D6.

## Gaps (só lacunas; nenhum requisito novo)
- **G-01** (spec fix needed: `tasks.md`, T6.1, critério V-14 e linha "Verificação"): diz que `/agora` e `/setup` "continuam rascunho". `evidence.md` T6.1 mostra que só `/setup` é rascunho; `/agora` já estava publicado. O texto do tasks.md segue errado; `requirements.md` FR-007 está correto (fala só da lista de setup vazia).
- **G-02** (spec fix needed: `design.md` cabeçalho e `tasks.md` cabeçalho): ambos dizem "Status: draft, versão 0.1", mas o `.status` é `tasks:approved` e requirements diz "approved v1.0". O `.status` é a fonte de verdade, mas o cabeçalho engana quem lê o arquivo.
- **G-03** (spec fix needed: `requirements.md`, Success Metrics): as 5 caixas seguem `[ ]` e os critérios de aceitação das US também; `evidence.md` marca como cumpridas. Falta refletir no documento (ou a Duda decide fechar só no `review:done`).
- **G-04** (spec fix needed: `design.md` §6.5 e §10 V-15): a correção de `TODO` (só maiúsculas, achada na T5.2) mudou a regra de `withNoPlaceholders`, mas o design ainda cita o padrão sem essa distinção. A emenda está só em `evidence.md`.
- **G-05** (verificação): o `verify` falhou uma vez nesta revisão (pré-render de `/curriculo`, módulo não encontrado em `.prerender/`) e passou na repetição sem mudança de código. Provável colisão com builds paralelos de outras revisões no mesmo diretório; não é falha da 003, mas fica registrado. Também em `evidence.md` T6.1 a 1ª execução estourou o orçamento (226,7 s) por carga; nesta revisão a 2ª execução ficou em 149,6 s.
- **G-06** (pendência da Duda, não é falha): T6.2 (apagar `src/content/__migration__/`) e as 4 pendências do fim de `evidence.md` (aprovar fechamento, aceitar FR-015 da 007, confirmar e-mail de serviços, regra de orçamento com máquina ociosa) seguem abertas. `.status` não promovido para `review:done`.
