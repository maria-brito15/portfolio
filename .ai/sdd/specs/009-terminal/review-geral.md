# 009 Terminal, Revisão geral (revisão de especificação)
**Data:** 2026-11-22 · **Revisor:** Claude (contexto novo) · **Escopo:** `requirements.md` v1.0, `design.md`, `tasks.md` v1.0, `.status` = `tasks:approved`
**Não alterado:** nenhum código, nenhuma spec, nenhum `.status`. Este arquivo é o único criado. `review.md` não existe; este não o substitui.

## 1. Estado real da implementação
A 009 **não foi implementada**. Não há `evidence.md` na pasta e nenhum arquivo novo do design existe.

| Item | Estado no código |
| --- | --- |
| `blocks.ts`, `match.ts`, `sources.ts`, `hint.ts`, `NotFoundTerminal.tsx`, qualquer `*.next.*` | não existem |
| `src/terminal/` | terminal antigo inteiro (3 803 linhas em `*.ts(x)`, `extras/` com neofetch, fun, Matrix, Boot, personal etc.) |
| `src/main.tsx` | ainda tem `import './styles/terminal.css'` (linha 8) |
| `src/data/routes.ts` | ainda tem `terminalUrl` e o campo `command` |
| `git log` | commits de terminal são de trabalho anterior (T-D*, T-PR4, T3.5 da 002), nenhum cita T0.1 a T5.3 da 009 |
| Spec 003 | `.status` = `tasks:approved`; já há `src/content/*.content.ts` e `evidence.md` da 003 com a pendência "aprovar o fechamento" |

Consequência: a revisão abaixo é de especificação. Não há código novo a julgar contra FR/NFR.

## 2. Evidência dos comandos rodados nesta revisão
```
Claim:     O .status da 009 e o da 003
Command:   cat .ai/sdd/specs/009-terminal/.status; cat .ai/sdd/specs/003-content-migration/.status
Exit code: 0
Summary:   009 = tasks:approved; 003 = tasks:approved (não é implementation:done)
Verdict:   PASS (confirma o estado; ver G-01)
```
```
Claim:     Nenhuma tarefa da 009 foi iniciada
Command:   ls .ai/sdd/specs/009-terminal/evidence.md; ls src/terminal; git log --oneline | grep -i termin
Exit code: 2 no ls de evidence.md (arquivo ausente)
Summary:   sem evidence.md; src/terminal só com o terminal antigo; commits são de T-D/T-PR/T3.5 anteriores
Verdict:   PASS (confirma "não iniciada")
```
```
Claim:     A varredura de resíduos de V-12 e T5.3 chegaria a exit 1 ao final
Command:   grep -rli "neofetch\|fortune\|Matrix\|BootSequence" src e2e   (equivalente ao git grep -i de V-12)
Exit code: 0 (há acertos)
Summary:   além do código antigo, acerta src/utils/env.ts (comentário "matrix", fica) e src/pages/Workspace.test.tsx; ver G-05
Verdict:   FAIL no desenho da verificação -> spec fix needed: design.md, V-12 e tasks.md, T5.3 e T3.2
```
```
Claim:     A remoção do campo `command` (T3.3) alcança todos os leitores
Command:   grep -n "\.command\|terminalUrl" src/data/sections.ts src/data/routes.test.ts
Exit code: 0
Summary:   src/data/sections.ts:258 lê `route.command`; sections.ts está em "Fica" e fora dos "Arquivos prováveis" de T3.3
Verdict:   FAIL -> spec fix needed: tasks.md, T3.3 (ver G-06)
```
Não rodei `npm run verify`, testes, Lighthouse nem axe: não há implementação a medir. Todas as verificações V-01 a V-18 ficam **NÃO EXECUTÁVEL** até as tarefas existirem; os veredictos das seções 3 e 4 são sobre a especificação.

## 3. Achados por FR e NFR (cobertura FR -> TD -> V -> T)
| Req | TD | V | Tarefas | Veredito da spec | Achado |
| --- | --- | --- | --- | --- | --- |
| FR-001 rota fora do menu, sem casca | TD-009, 002/TD-024 | V-01 | T2.4, T3.3, T5.1 | PASS | V-01 só roda de fato depois de T3.1 (renomeia o teste) |
| FR-002 "Sair" primeiro item | TD-014 | V-02, V-08 | T2.2, T2.4, T5.1 | FAIL parcial | G-02: na 404 o primeiro item é "Fechar o terminal" |
| FR-003 região ao vivo | TD-003 | V-03 | T2.2, T5.1 | PASS | `role="log"` com `aria-live="polite"` explícito e testado |
| FR-004 desconhecido | TD-006 | V-04 | T1.1, T1.4 | FAIL parcial | G-03: texto só em PT; EN não definido |
| FR-005 exatamente oito | TD-006/007/014 | V-04, V-05 | T1.4, T2.2, T5.3 | FAIL parcial | G-05: varredura de V-05 casa com o próprio teste |
| FR-006 equivalência | TD-008 | V-06 | T1.3, T1.4 | PASS | depende da 003 (G-01) |
| FR-007 teclado | TD-004/005/014 | V-07, V-08 | T1.1, T2.1, T2.2, T5.1 | PASS | |
| FR-008 idioma | TD-002 | V-09 | T1.2, T2.2, T4.1 | PASS com ressalva | G-09: em `/terminal` não há troca de idioma na tela (DQ-002); "mesmo estado" só é testável na 404 |
| FR-009 sem JS | TD-009 | V-10 | T2.4 | FAIL parcial | G-04: V-10 e T2.4 testam a `TerminalPage.next.tsx`, que só é ligada à rota na T3.1 |
| FR-010 movimento reduzido | TD-007 | V-11 | T3.1 | PASS | vale por construção; a checagem só existe na T3.1 |
| FR-011 código morto | lista de remoção | V-12 | T3.1, T3.2, T3.3, T5.3 | FAIL parcial | G-05, G-06, G-07 |
| FR-012 terminal na 404 | TD-010 | V-13 | T4.1, T5.1 | PASS com ressalva | G-02, G-08 |
| FR-013 dica | TD-012 | V-14 | T2.3, T2.4 | FAIL parcial | G-10: quando a marca é gravada em relação à exibição |
| NFR-001 desempenho | TD-011 | V-15, V-16 | T0.1, T4.1, T5.1, T5.2 | PASS com ressalva | G-11: sem LCP/CLS medidos |
| NFR-002 segurança | TD-015 | V-17 | T1.4, T2.2 | PASS | |
| NFR-003 acessibilidade | TD-003/004/009/014 | V-08, V-18 | T2.2, T2.4, T5.1, T5.3 | FAIL parcial | G-11: sem Lighthouse; steering exige >= 95 |

Nenhum FR ou NFR está sem tarefa. IDs estáveis: US-001 a US-003, FR-001 a FR-013, NFR-001 a NFR-003, D-001, Q-001 a Q-005 (requirements); TD-001 a TD-015, DQ-001 a DQ-010, V-01 a V-18 (design); T0.1 a T5.3 e Q-T1, Q-T2 (tasks). Todos únicos, sem salto, sem colisão com o formato da conventions.md.

## 4. Achados por tarefa
Contagem conferida: 17 tarefas, soma 50 h, cada uma entre 1 e 4 h (T2.3 = 1 h). Toda tarefa tem dependência, critério e verificação com comando e exit code. Sem tarefa de 5 h ou mais.

| Tarefa | Veredito | Achado |
| --- | --- | --- |
| T0.1 | PASS | |
| T0.2 | PASS | Depende de T0.1 listar as classes; `Prompt.tsx` fica, coerente com TD-010 |
| T1.1 | PASS | |
| T1.2 | PASS com ressalva | Cria a chave `pagesLabel`, que o Interface Contract do design não lista (G-12) |
| T1.3 | PASS com ressalva | Bloqueada por "003 fechada" (G-01); altera o `design.md` aprovado (ver Q-T2) |
| T1.4 | FAIL parcial | G-03 e G-05 |
| T2.1 | PASS | |
| T2.2 | PASS com ressalva | G-02 (não cobre o caso 404 do FR-002) |
| T2.3 | PASS com ressalva | G-10 |
| T2.4 | FAIL parcial | G-04 |
| T3.1 | PASS com ressalva | Apaga `deadCode.test.ts`, que o requirements cita como mitigação (G-07) |
| T3.2 | FAIL parcial | Verificação `git grep ... fortunes` (exit 1) acertaria `removed.test.ts` (G-05) |
| T3.3 | FAIL parcial | G-06 |
| T4.1 | PASS com ressalva | G-02, G-08 |
| T5.1 | PASS com ressalva | G-11 |
| T5.2 | PASS | Número do orçamento não é editável em silêncio, coerente com DQ-005 |
| T5.3 | FAIL parcial | G-05 (exit 1 inalcançável); leitor de tela fica PENDENTE por desenho, aceito |

## 5. Contradições com o steering e com as specs 002 e 003
- **product.md** (terminal em `/terminal`, fora do menu): sem contradição. FR-001, TD-009 e V-01 cobrem.
- **product.md** (Lighthouse >= 95 em acessibilidade, SEO e boas práticas): a 009 só mede axe (G-11).
- **conventions.md** (texto de interface em PT e EN com paridade; conteúdo só em `src/content/`): atendida (`ui.terminal`, `sources.ts`, `parity.test.ts`).
- **conventions.md** (commits citam o ID da tarefa; sem push): atendida.
- **Spec 002:** FR-041 e TD-024 coerentes. DQ-006 autoriza mexer em `App.tsx`, `main.tsx`, `routes.ts` sem alterar texto da 002; a 002 diz que a tabela de rotas é a única fonte, e a T3.3 a edita (permitido, mas ver G-06). A US-004 da 002 manda o primeiro foco do terminal ser o que a 009 define: ok.
- **Spec 003:** coerente com Q-005 (fortunes ficam para a 009 e saem com os comandos). A premissa do design de que a 003 apaga `src/data/*` é inexata: o `evidence.md` da 003 diz que os módulos antigos seguem até a 007. Não quebra nada, porque a 009 só lê por `sources.ts`.

## 6. Gaps (só lacunas encontradas; nenhum requisito novo)
Todo FAIL vira "spec fix needed".

- **G-01 Porta de dependência da 003 inalcançável como escrita.** `tasks.md` ("Dependência da spec 003") exige `.status` da 003 em `implementation:done` ou posterior. Hoje é `tasks:approved`, embora o conteúdo já exista em `src/content/` e a 003 espere o fechamento pela Duda. Sem ação, T1.3, T1.4, T2.2, T3.1 a T3.3, T4.1, T5.1 a T5.3 nunca destravam. *spec fix needed: tasks.md, seção "Dependência da spec 003" (e Q-T1): dizer qual estado ou qual evidência da 003 libera as tarefas.*
- **G-02 FR-002 versus a 404.** O requirements diz que "Sair do terminal" é o primeiro item focável. Na 404, o design (TD-010, TD-014) põe "Fechar o terminal" primeiro dentro do terminal, e o primeiro item da página é o link de pular da casca. O FR-012 manda os mesmos requisitos do FR-003 e FR-007, mas não cita o FR-002. *spec fix needed: requirements.md, FR-002 ou FR-012: dizer o que vale para a ordem de foco na 404.* Também sem teste da ordem de foco da 404 em V-02 e T2.2.
- **G-03 Texto de "digite ajuda" em EN.** FR-004, TD-006 e T1.4 escrevem só a forma em PT ("Digite “ajuda”", "Quis dizer"). V-04 verifica a frase literal. A paridade PT/EN existe como chave (`notFound`, `didYouMean`), mas o texto EN não está definido nem o teste diz se na rota EN a dica é "type help". *spec fix needed: design.md, TD-006 e V-04: o texto por idioma.*
- **G-04 T2.4 e V-10 testam página que não está ligada.** `TerminalPage.next.tsx` só substitui a rota na T3.1, mas T2.4 verifica com `npm run build` e `checkDist` e o V-10 espera o HTML de `/terminal`. Sem dizer que o teste importa o `.next` direto, o resultado mede a página antiga (que tem formulário no HTML?) ou falha. *spec fix needed: tasks.md, T2.4 e design.md, V-10: de onde o teste lê o HTML antes da T3.1.*
- **G-05 Varreduras de resíduo se autoanulam.** (a) V-05 e T3.1 pedem que nenhum arquivo de `src/` contenha `neofetch`, `fortune`, `Matrix`, `BootSequence`, mas `removed.test.ts` precisa listar esses nomes como "desconhecidos" (V-05, T1.4) e conteria as strings. (b) V-12 e T5.3 usam `git grep -i` e `src/utils/env.ts` tem o comentário "matrix" (fica) e `Workspace.test.tsx` tem `'matrix'`. (c) T3.2 espera exit 1 para `fortunes` em `src e2e`, mas `removed.test.ts` (T1.4) já a contém. (d) V-12 escreve `\|` com `-E`, T5.3 escreve `|`: forma diferente para o mesmo comando. Exit 1 não é alcançável como escrito. *spec fix needed: design.md, V-05 e V-12; tasks.md, T1.4, T3.1, T3.2, T5.3: excluir os testes e o `env.ts` da varredura (ou casar só código de produção) e unificar a expressão.*
- **G-06 T3.3 omite um leitor de `command`.** `src/data/sections.ts:258` lê `route.command`, e `sections.ts` está na lista "Fica" do design e fora dos "Arquivos prováveis" de T3.3. O `tsc` pegaria, mas a tarefa diz que só edita `routes.ts`, `router.tsx`, `main.tsx` e o teste. O critério "grep `command:` em routes.ts e router.tsx (exit 1)" também não cobre `sections.ts`. *spec fix needed: tasks.md, T3.3 (arquivos e verificação) e design.md, "Fica" (sections.ts).*
- **G-07 Mitigação de risco desmontada.** O Risks do requirements usa "teste de código morto já existe" contra código acoplado; o design e T3.1 apagam `deadCode.test.ts`. Só `removed.test.ts` o substitui, e ele não varre exportações ou chaves de `ui` não usadas. *spec fix needed: requirements.md, Risks (mitigação) ou design.md, Lista de remoção: dizer o que substitui a função do teste.*
- **G-08 FR-012: 404 com idioma e `home` sem teste de integração com a casca.** O terminal na 404 convive com o seletor de idioma da casca (TD-002), mas o teste citado é de unidade (`NotFoundTerminal.test.tsx`) e o e2e cobre "abrir, oito comandos, fechar, home". A troca de idioma real na casca com o terminal aberto não está no e2e (T5.1). *spec fix needed: tasks.md, T5.1, lista de cenários da 404.*
- **G-09 FR-008 em `/terminal`.** Sem seletor (DQ-002, decidido), "a troca de idioma leva ao mesmo estado" só se aplica à 404. V-09 testa re-desenho por propriedade. Falta dizer se `/terminal` e `/en/terminal` têm `hreflang` cruzado e quem o testa (002 TD-024 diz que a página `bare` tem `hreflang`). *spec fix needed: design.md, V-09 ou V-10.*
- **G-10 Quando a dica é gravada.** DQ-008: gravar ao abrir. TD-012: leitura por `useSyncExternalStore`, e a hidratação "a esconde". Se a marca é gravada ao abrir e o store notifica, a dica some na própria primeira visita, contra FR-013 ("mostrar na primeira visita"). Também não está dito se abrir o terminal na 404 grava a marca (TD-012 diz que a 404 não tem dica). *spec fix needed: design.md, TD-012 e tasks.md, T2.3: ordem entre ler, mostrar e gravar; efeito do terminal da 404 sobre a marca.*
- **G-11 Medição de NFR sem número de Lighthouse, LCP e CLS.** NFR-003 e a Constraint do steering pedem Lighthouse >= 95 em acessibilidade, SEO, boas práticas; NFR-001 e product.md pedem LCP, INP e CLS. A 009 mede INP (V-16), axe (V-18) e bytes (V-15). A TD-010 reserva 44 px "para não empurrar o rodapé (CLS)" sem medição de CLS. *spec fix needed: design.md, Verification Strategy (V-15 a V-18) e tasks.md, T5.1 e T5.2: a medição e o limite, ou dizer que `npm run prova` da 002 cobre `/terminal` e a 404.*
- **G-12 Chaves de texto fora do contrato.** T1.2 cria `pagesLabel`; a lista de chaves do Interface Contract do design não a tem. A tabela do design em "Requirements Mapping" também diz "Nenhuma lacuna" enquanto a seção "Confirm before building" do requirements ainda manda responder Q-001 a Q-004 (já respondidas) e não cita Q-005. *spec fix needed: design.md, Interface Contract; requirements.md, "Confirm before building".*
- **G-13 Cabeçalhos de estado desatualizados.** `design.md` diz "Status: draft, Version 0.1"; `tasks.md` diz "Status: draft" e "Versão 1.0", enquanto o `.status` é `tasks:approved` e o tasks cita o design como aprovado. O `.status` é a fonte de verdade, então não bloqueia, mas confunde. *spec fix needed: design.md e tasks.md, linha de cabeçalho (a Duda confirma a versão).*
- **G-14 Pontos abertos sem dono.** Q-T1 e Q-T2 de `tasks.md` seguem sem resposta registrada, e a aprovação do tasks.md em `.status` já ocorreu (INDEX: aprovado em 2026-11-19). Se a Duda aprovou sem responder, a resposta (liberar T0.1, T0.2, T1.1, T1.2, T2.1, T2.3, T2.4 antes da 003) deve voltar ao documento. *spec fix needed: tasks.md, "Perguntas abertas".*

## 7. Veredito
**Spec consistente na estrutura, com lacunas de verificação a corrigir antes de implementar.** Cobertura FR/NFR -> tarefas é completa (13 FR e 3 NFR, todos com tarefa e comando), IDs estáveis, 17 tarefas de 1 a 4 h somando 50 h, steering respeitado (terminal em `/terminal`, fora do menu, PT/EN com paridade, sem requisito de funcionalidade removida). O terminal antigo continua no repositório, como o plano prevê.

Não recomendo promover nada. Gaps principais, por prioridade:
1. **G-05** e **G-06**: comandos de verificação com exit 1 impossível e tarefa T3.3 incompleta; bloqueiam o fechamento de T3.1, T3.2, T3.3 e T5.3.
2. **G-01**: a porta da 003 (`implementation:done`) não bate com o estado real (`tasks:approved`), o que trava 10 tarefas.
3. **G-02** e **G-10**: FR-002 e FR-013 ambíguos em casos que o design já trata de outro jeito.
4. **G-04**: V-10 e T2.4 verificam página não ligada à rota.
5. **G-11**: falta Lighthouse e CLS contra o steering.

Nenhum `.status` foi tocado; `review:done` não se aplica (nada implementado).
