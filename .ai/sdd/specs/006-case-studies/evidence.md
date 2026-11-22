# 006 Case studies, Evidências
Um bloco por tarefa (conventions.md). `.status` não é tocado por quem implementa.

## Observações de ambiente (valem para toda a spec)
- Havia um worktree de outro agente (`.claude/worktrees/agent-a7cb05456edb7fa91`, branch `rebuild/sdd-007`, travado) dentro do repositório. O ESLint e o vitest varriam essa cópia inteira (lint: 115 s e 25 erros de arquivos que não são desta spec). Para o `verify` medir só o repositório, `eslint.config.js` passou a ignorar `.claude/worktrees` e `vite.config.ts` a excluí-lo do vitest. O worktree não foi tocado. Mudança de configuração fora da lista da spec: **recomendação adotada, a confirmar**.
- Com dois agentes rodando ao mesmo tempo, os tempos do `verify` oscilam muito (prettier 37 a 61 s, lint 73 s).
- `jsdom` não tem tipos (`@types/jsdom` ausente) e o `tsc` do `verify` cobre `scripts/` e testes. O congelador e o teste da normalização usam `// @vitest-environment jsdom` e o `DOMParser` do próprio ambiente (mesmo jsdom, sem dependência nova). **Recomendação adotada, a confirmar** (a spec cita "parse com `jsdom`").

### T1.1 Dourado e normalização
- Claim: os dois dourados (`case-whatsapp-dispatcher.golden.pt.json` e `.en.json`) foram gerados com os componentes antigos intactos, com o hash do commit de origem (`0dc4a02`) no cabeçalho, as contagens e a lista de linhas `etiqueta: texto`. A normalização (`normalize.ts`) é função única: espaços colapsados (o espaço sem quebra NÃO colapsa), `<br>` e fronteira de bloco viram espaço, NFC, aspas e Unicode intactos. Além das etiquetas da spec (`h1 h2 h3 p li th td dt dd code strong em`) o dourado guarda `a`, `span` e os blocos por classe (`callout`, `tech`), que têm texto fora de `<p>` (selo, índice, botões, rótulos, destaques); sem elas o dourado perderia esse texto. Contagens conferidas: 15 `h2` (14 seções + "Escopo deste material"), 3 `h3`, 3 tabelas, 14 "Em termos técnicos", 2 destaques, 2 exemplos, 14 itens de índice, 60 `code`, nos dois idiomas.
- Command: `npx vitest run src/content/__fixtures__ scripts/freezeCaseGolden.test.ts`; `git diff --stat -- src/pages/case-study src/pages/CaseStudy.tsx`
- Exit code: 0; 0 (saída vazia)
- Summary: 13 testes verdes em 3 arquivos (normalize: espaços, `<br>`, NFC, aspas preservadas, extração em ordem; golden: cabeçalho com hash e contagens; congelador: grava só se não existe ou `CASE_GEN=1`, senão confere o código antigo contra o arquivo). Nenhum arquivo de `src/pages/case-study/` nem `CaseStudy.tsx` alterado. Desvio declarado: o congelador renderiza `WhatsAppDispatcherPt/En` direto (e não `CaseStudy`), porque `CaseStudy` só escolhe um dos dois e a T4.6 o reescreve; assim o teste continua válido até a T6.1.
- Verdict: PASS (ver o `verify` no fim do bloco, se registrado abaixo)
- Command (gate): `npm run verify`
- Exit code: 0
- Summary: verify OK, mas em 251,5 s (limite 180 s) por contenção com o outro agente na mesma máquina (lint 113,8 s numa rodada e 48,6 s noutra; suíte 57,7 s, 145 arquivos, 1813 testes). Nas rodadas com a máquina livre: formatação 18,5 s, tipos 41,8 s, geração 15,3 s. Os tempos de cada tarefa estão no fim deste arquivo, na tabela "Tempos do verify".


### T2.1 Schema de marcação e blocos
- Claim: `src/content/schema/case.ts` define `Inline` (texto, `code`, `strong`, `em`, aninhável até profundidade 3, sem tipo `link`), `Rich`, `Flow`, `LocOf<T>` (PT e EN obrigatórios, nenhum idioma a mais) e `CaseBlock` (`p`, `h3`, `list`, `callout`, `tech`, `example`, `terms`) com mensagens no formato "campo: motivo" (o arquivo é acrescentado pelo validador da 001). `*`, `<` e aspas dentro de string são texto literal (EC-08). Lista aninhada tem mensagem própria ("bloco "list" dentro de texto").
- Command: `npx vitest run src/content/schema/case.test.ts`; `npm run verify`
- Exit code: 0; 0
- Summary: 12 testes: aceita `strong > strong > em`; recusa profundidade 4 (`[0].strong.strong.em: profundidade de marcação > 3`), parágrafo só de espaços, marcação vazia, `en` ausente (`text.en: texto ausente`), bloco de tipo desconhecido (lista os aceitos), lista aninhada, lista e tabela vazias, campo a mais, idioma a mais. verify OK (146 arquivos, 1825 testes) em 329,9 s: máquina disputada pelo outro agente (lint 113,7 s, tipos 85,9 s, suíte 102,7 s); orçamento medido sem contenção na T1.1 (suíte 57,7 s).
- Verdict: PASS (orçamento de tempo do verify excedido só por contenção de máquina)
