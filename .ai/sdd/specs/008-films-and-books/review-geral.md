# 008 Films and books: revisão geral (revisão de especificação)
**Data:** 2026-11-22 · **Revisor:** agente com contexto novo · **`.status` lido (não alterado):** `tasks:approved`
**Escopo:** `requirements.md` v1.0, `design.md` v1.0 (com "Decisões da Duda"), `tasks.md` v1.0, contra `AGENTS.md`, `.ai/steering/*`, specs 001, 002, 003, 007 e 009 e o código atual. Nenhum código nem spec foi editado.

## Veredito
**APROVÁVEL COM RESSALVAS (spec fix needed).** Cobertura FR → TD → T → V completa, IDs estáveis, 26 tarefas / 76 h conferidas, todas entre 1 e 4 h, todas com verificação. A spec **não está implementada**. Encontrei 3 comandos de verificação que não podem dar o resultado esperado (G-01, G-02, G-03), 2 contradições entre requirements e decisões da Duda (G-04, G-05) e riscos de ordem entre specs (G-06, G-07).

## Estado da implementação (evidência)
```
Claim:     Nenhuma tarefa da 008 foi implementada
Command:   for f in src/content/films.content.ts src/content/books.content.ts src/content/schema/shelf.ts src/data/personal/shelf.ts scripts/letterboxdCsv.ts scripts/fixtures/shelves500.ts; do test -e $f; echo "$f exit=$?"; done; ls letterboxd-export
Exit code: 0 (o laço); cada test devolveu 1; ls devolveu erro (pasta não existe)
Summary:   os 6 arquivos novos não existem; letterboxd-export/ não existe (PEND-001 aberta, T2.1 bloqueada); o código de API que a spec remove continua todo presente (netlify/functions/personal-*.mts, netlify/personal/*, src/services/integrations, src/hooks/usePersonal.ts, scripts/personalGuard.ts, scripts/hardcoverProbe.mjs, variáveis no .env.example)
Verdict:   PASS (confirmado: não implementada; revisão é só de especificação)
```
```
Claim:     A premissa da T3.3/T3.4 (usePersonalFilms/usePersonalBooks sem uso fora do que sai na tarefa) é falsa até a T3.8
Command:   git grep -n -l "usePersonalFilms\|usePersonalBooks" -- src
Exit code: 0
Summary:   6 arquivos: src/hooks/usePersonal.ts e .test.tsx (definem), Books.tsx, Films.tsx, PersonalHub.tsx e src/terminal/extras/personalView.tsx (consumidores)
Verdict:   FAIL (ver G-01)
```
```
Claim:     O grep `usePersonal` das verificações também casa `usePersonalText`
Command:   git grep -n "usePersonalText" -- src
Exit code: 0
Summary:   src/i18n/usePersonalText.ts existe e é importado por AttributionFooter, BookCard, BooksShelves e outros; os componentes novos (T3.1, T3.2) precisarão do texto de interface por algum hook
Verdict:   FAIL (ver G-02)
```
```
Claim:     Pontos de partida citados pelo design existem como descritos
Command:   git ls-files netlify src/hooks/usePersonal.ts scripts/personalGuard.ts src/data/personal/integrations.ts; grep -n "order:" src/data/routes.ts; grep -n "CalendarDateSchema" src/content/schema/calendarDate.ts
Exit code: 0
Summary:   lista de remoção confere com o disco; pessoal tem order 5, o maior do menu (projetos 1, curriculo 2, academico 3, contato 4); a 003 já tem CalendarDateSchema (dia AAAA-MM-DD) e RatingSchema com 0,5 a 5 em passos de 0,5
Verdict:   PASS
```

## Achados por FR e NFR
| ID | Cobertura (design → tarefas → prova) | Achado | Verdict |
| --- | --- | --- | --- |
| FR-001 | TD-001/002/003 → T1.1, T1.2 → V-01 | OK. A 003 já tem `CalendarDateSchema`; T1.1 diz "dia real" sem citar o reuso (risco de duplicar a primitiva, G-08) | PASS |
| FR-002 | TD-001 → T1.1, T1.2 → V-02 | OK | PASS |
| FR-003 | TD-009/011 → T2.4, T3.3, T3.4, T3.8, T4.1, T5.1, T6.5 → V-03 | OK, mas depende de G-02 (grep) e de T5.1 (bloqueada, G-03) | PASS com ressalva |
| FR-004 | TD-002 → T1.2, T3.3 → V-04 | OK | PASS |
| FR-005 | TD-003 → T1.2, T3.4 → V-04 | OK | PASS |
| FR-006 | TD-010 → T1.2, T3.1 → V-05 | OK | PASS |
| FR-007 | TD-004 → T1.1, T3.1, T3.10 → V-06 | Texto do FR diz "registro de origem, licença... **na spec**"; a decisão Q-D8 põe o registro **no item**. O requirements não foi emendado (G-04) | PASS com ressalva |
| FR-008 | TD-007 → T1.3, T3.2 → V-07 | OK | PASS |
| FR-009 | → T1.1, T3.2, T3.3, T3.4 → V-02, V-04 | OK | PASS |
| FR-010 | TD-013 → T3.2 a T3.5 → V-08 | OK | PASS |
| FR-011 | TD-005 → T1.1, T3.9 → V-02 | OK | PASS |
| FR-012 | TD-009 → T2.1 a T2.4 → V-09 | Bloqueada por PEND-001 (dado da Duda); risco de cadeia em G-03 | PASS com ressalva |
| FR-013 | TD-011 → T3.5 a T3.9, T4.1, T5.1, T5.2, T6.5 → V-10 | Verificações com grep inconsistentes (G-01, G-02); T5.1 bloqueada por dado | FAIL |
| FR-014 | TD-006, TD-014 → T1.3, T1.4, T3.2, T6.1 a T6.3 → V-11 | Texto do FR ("paginação ou carregamento sob demanda") não foi alinhado à Q-006 (agrupar por ano com `<details>`) (G-05) | PASS com ressalva |
| FR-015 | TD-006, TD-015 → T3.2 a T3.4, T6.2, T6.4 → V-12 | Texto diz "resenha no idioma em que a Duda escreveu (Q-003)"; a resposta da Q-003 é "PT e EN" e o schema exige os dois. Contradição de texto (G-05) | PASS com ressalva |
| NFR-001 | TD-014 → T1.4, T6.1, T6.3 → V-11 | OK. Medição dependente do Chrome da Duda (PEND-004), declarado | PASS |
| NFR-002 | Segurança → T1.1, T2.4, T3.8, T5.1, T6.5 → V-03, V-10 | OK | PASS |
| NFR-003 | TD-004, TD-010 → T3.1, T3.2, T3.10, T6.4 → V-13 | Lighthouse SEO ≥ 95 em página `noindex` (G-03b) | FAIL |
| US-001 (hierarquia) | "nada a mudar; conferido em T3.5" | `pessoal` tem `order: 5`, o último do menu, então o requisito vale hoje; mas nenhuma tarefa tem teste que o proteja (a T3.5 só "confere") (G-09) | PASS com ressalva |

## Achados por tarefa
| Tarefa | Horas | Achado |
| --- | --- | --- |
| T1.1 | 3 | Reutilizar `CalendarDateSchema` e `ImageSchema` da 003/001 (G-08) |
| T1.2 | 4 | OK |
| T1.3 | 3 | OK. Verificação `git grep ... Intl\.` correta (exit 1 esperado) |
| T1.4 | 3 | OK |
| T2.1 | 1 | Bloqueada por dado da Duda; dentro de 1 a 4 h só depois do dado |
| T2.2 a T2.4 | 3, 4, 2 | Bloqueadas por cadeia. Dependem de Node 22.18+; confirmar a versão do projeto antes (R-009 do design já cobre) |
| T3.1 | 4 | OK |
| T3.2 | 4 | OK |
| T3.3 | 4 | Comando de verificação inviável (G-01) |
| T3.4 | 4 | Idem (G-01) |
| T3.5 | 3 | `git grep ... integrated -- src/components/personal` pode casar palavras comuns; aceitável, mas conferir no `evidence.md` |
| T3.6 | 3 | Verificação `git grep usePersonal` casa `usePersonalText` (G-02) |
| T3.7 | 2 | Mexe em `src/terminal/extras/*`, que a 009 apaga (G-06). Verificação com o mesmo defeito do G-02 |
| T3.8 | 3 | Verificação `usePersonal` casa `usePersonalText` (G-02) |
| T3.9 | 3 | OK em escopo; remove `usePersonalText.ts` só "se ficar sem uso", mas os componentes novos precisam de texto de interface (G-02) |
| T3.10 | 3 | OK. `styles.test.ts` hoje só tem isenções da 007 e dos serviços; nenhuma é da `personal.css`, então "sem isenção nova" é checável |
| T4.1 | 2 | OK |
| T5.1 | 3 | Bloqueada por PEND-001 (G-03) |
| T5.2 | 1 | Edita spec fechada (001, `review:done`) e steering; tem autorização registrada (Q-D9) e emenda visível. Correto segundo o princípio 10, desde que o `.status` da 001 não mude |
| T6.1 | 4 | Compartilha o modo `prova` com a 007 (G-07) |
| T6.2 | 2 | OK |
| T6.3 | 3 | OK |
| T6.4 | 3 | Lighthouse em `dist` com prateleiras vazias (G-03b) |
| T6.5 | 2 | Grep final com `usePersonal` (G-02) |
Soma conferida: 26 tarefas, 76 h.

## Cobertura (US → FR → TD → T → evidência)
| US | FR | TD | Tarefas | Evidência prevista |
| --- | --- | --- | --- | --- |
| US-001 | FR-004 a 010, 014, 015 | TD-002 a TD-004, TD-006, TD-007, TD-010, TD-013, TD-015 | T1.3, T3.1 a T3.5, T6.1 a T6.4 | V-04 a V-08, V-11 a V-13 |
| US-002 | FR-001 a 003, 011, 013, 014 | TD-001, TD-005, TD-011, TD-014 | T1.1, T1.2, T1.4, T3.8, T3.9, T4.1, T5.1, T5.2 | V-01, V-02, V-10, V-11 |
| US-003 | FR-012 | TD-009 | T2.1 a T2.4 | V-09 |
| (todas) | NFR-001 a 003 | TD-006, TD-014 | T6.1 a T6.5 | V-11, V-13 |
Nenhum FR sem tarefa.

## Conformidade com steering e specs
- Conteúdo em `src/content/`, validado por schema, PT/EN com paridade, sem dado inventado: respeitado. Título é texto único (Q-D2), resenha PT e EN obrigatória, nenhum item de exemplo em conteúdo (fixture fora de `src/content/`).
- Sem pôster nem capa de terceiros: respeitado. Padrão é bloco tipográfico; `autoria: terceiros` exige 4 campos; imagem continua local. Sem hotlink, sem `srcSet` do TMDB.
- Lista fechada: só filmes e livros; música e teatro com ajuste mínimo que não muda o que mostram; diário, listas, busca e Spotify fora.
- Rotas só em `routes.ts`: nada muda ali (design TD-015); `routeStatus.ts` muda a regra de rascunho, coerente com TD-025 da 002 (a 002 só autorizou extrair o cálculo, e o design da 008 registra que a mudança de regra é desta spec).
- Steering `tech-stack.md`: a spec cumpre "o código de API sai com a 008" e emenda o próprio steering com autorização registrada.

## Gaps (só lacunas; nenhum requisito novo)
- **G-01 (spec fix needed: `tasks.md`, verificação das T3.3 e T3.4).** `git grep -n -E "FilmsDiary|DiaryEntry|FilmPoster|usePersonalFilms" -- src` e o equivalente de livros esperam exit 1, mas `usePersonalFilms`/`usePersonalBooks` continuam definidos em `src/hooks/usePersonal.ts` e usados por `PersonalHub.tsx` e `personalView.tsx` até as T3.5, T3.7 e T3.8. O gate "verify verde" não é afetado, mas a verificação nomeada falha. Restringir o grep a `src/pages/personal src/components/personal`.
- **G-02 (spec fix needed: `tasks.md` T3.6, T3.7, T3.8, T5.1, T6.5 e `design.md` V-10).** O padrão `usePersonal` (e `-i` no V-10) casa `usePersonalText`, hook de `src/i18n/usePersonalText.ts` usado por vários componentes e provavelmente pelos novos. Ou o hook é renomeado/removido e a T3.9 diz como o texto de interface chega aos componentes novos, ou o grep passa a ser `usePersonal(Books|Films|Albums|Theater)\b`. Do jeito atual, a varredura final (exit 1) não pode passar.
- **G-03 (spec fix needed: `tasks.md`, T5.1, T6.5, T6.4; Readiness).** (a) A remoção do servidor (T5.1), a emenda da 001/steering (T5.2) e o fechamento (T6.5) ficam presas à PEND-001 (export real do Letterboxd), um dado externo que a Duda pode não fornecer. FR-013 é Must; a spec não diz o que acontece se o export não vier (por exemplo, se o importador novo pode ser validado só com CSV de teste e a remoção seguir). (b) T6.4 manda Lighthouse SEO ≥ 95 em `/pessoal`, `/pessoal/filmes` e `/pessoal/livros` **sobre `dist`**, mas com prateleiras vazias as três são `draft` e saem com `noindex` (TD-013), o que reprova a auditoria de SEO. A medição só é válida em `dist-prova` (com a fixture) ou depois de haver itens.
- **G-04 (spec fix needed: `requirements.md`, FR-007).** O texto exige registro "na spec"; a decisão Q-D8 e a TD-004 o põem no item. Alinhar o FR.
- **G-05 (spec fix needed: `requirements.md`, FR-014 e FR-015).** FR-014 fala em "paginação ou carregamento sob demanda" e FR-015 em "resenha no idioma em que a Duda escreveu"; as respostas Q-006 (agrupar por ano com recolher) e Q-003 (PT e EN) mudaram isso, e design e tarefas seguem as respostas. O requirements ficou com a redação antiga.
- **G-06 (spec fix needed: `tasks.md` T3.7 e acordo com a 009).** T3.7 altera `src/terminal/extras/personalView.tsx`, `personal.tsx` e `personal.test.tsx`, que a T-de-remoção da 009 apaga por inteiro (`src/terminal/extras/` inteira). A 009 declara `data/personal/*` e integrações "intocáveis", mas a ordem 008 → 009 (ou o inverso) não está dita; se a 009 vier primeiro, a T3.7 perde o objeto e a T3.8 deve rever os greps.
- **G-07 (spec fix needed: `tasks.md`, dependências entre specs).** 008 T6.1 e 007 T1.5/T5.4 alteram o modo `prova` do `vite.config.ts`, `npm run prova` e `checkDist.mjs`; 008 T5.1 e 007 T3.1 editam `netlify.toml`; 007 T6.1 exige "sem diff da 008" nos mesmos caminhos. Nenhuma das duas declara a ordem.
- **G-08 (spec fix needed: `design.md`, TD-001/Data Model).** O design define "dia `AAAA-MM-DD`" e `formatDay` como se fossem novos; a 003 já tem `CalendarDateSchema` (`src/content/schema/calendarDate.ts`). Dizer que `editadoEm` reutiliza essa primitiva, para não haver duas regras de dia.
- **G-09 (spec fix needed: `tasks.md` T3.5).** US-001 diz "`/pessoal` não aparece com mais destaque que a engenharia"; a tarefa apenas "confere" o último lugar do menu. Falta um teste (ou citar o existente em `routes.test.ts`) que prenda `pessoal` como último `order` do menu.
- **G-10 (spec fix needed: `tasks.md` cabeçalho e `design.md` cabeçalho).** Ambos dizem "Status: draft (ver `.status`)" e "Nada aqui foi aprovado", enquanto o `.status` é `tasks:approved` e o design registra a aprovação. Alinhar ao `.status`.

## Pendências que não são gap da spec
- PEND-001 a PEND-009 (ações da Duda) estão listadas; a única que bloqueia tarefas de código é a PEND-001.
- `.status` **não** foi promovido nem alterado.
