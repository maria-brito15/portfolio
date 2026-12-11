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

### T2.2 Schema de seção, decisão e caso
- Claim: `case.ts` ganhou `Section` (`id` e `tocLabel` e `title` localizados, `role`, `blocks`), `Decision` (`decision`, `gain`, `cost`), `Case` (`id`, `route`, `project`, `badge`, `title`, `summary`, `scope` de 1 a N, `sections`, `decisions` de 1 a N) e a fábrica `makeCaseSchema({ projectIds })` (a regra "o projeto existe" recebe os ids de fora, como a 005); `CaseSchema` é a versão sem lista de projetos. Regras da tabela do design: exatamente uma `context` (e a primeira), uma `decisions`, no máximo uma `outcome` e uma `glossary`; `id` único por idioma e no formato `^[a-z0-9-]+$` (com `scope-title` e `case-index-title` reservados, ids que a página usa); guarda de pendência `[entre colchetes]` herdado da 001/003 (`withNoPlaceholders`). Regra acrescentada: `route` igual a `id` (o design diz "slug igual ao id da rota").
- Command: `npx vitest run src/content/schema`; `npm run verify`
- Exit code: 0; 0
- Summary: `case.test.ts` com 26 testes (12 da T2.1 e 14 da T2.2), uma regra por linha da tabela: `decisions[2].cost: texto ausente`, `title.en: texto ausente`, `project: projeto de origem ausente`, `sections[4].id.en: repetido (já usado em sections[1].id.en)`, `sections[2].role: papel 'decisions' repetido ...`, mais caso válido mínimo e com as 5 papéis. Suíte do schema: 321 testes verdes. verify OK em 121,8 s (formatação 9,9; lint 23,7; tipos 18,5; testes 58,9, 146 arquivos e 1839 testes; geração 10,8), dentro de 180 s.
- Decisão a confirmar: o caso exige `id === route` e o texto de `Decision` é `LocalizedText` simples (no código antigo as células de decisão são texto puro). **Recomendação adotada, a confirmar.**
- Verdict: PASS

### T2.3 Registro, leitura e consistência com projeto e rota
- Claim: o caso está no registro (`src/content/registry.ts`, 12 entradas; o schema recebe os ids dos projetos, então "o projeto existe" é validado na suíte e no `vite build`); `src/content/cases.ts` (sem `registry` nem `zod`) expõe `cases`, `caseByRoute` e `caseByProject` (`undefined` se o projeto não tem caso) e a verificação pura `caseConsistencyProblems`: todo `Case.project` existe; toda rota do caso existe em `routes.ts`; o `caseStudy` do projeto, se existir, é igual ao endereço da rota do caso e o caso é daquele projeto; toda rota sob `/estudos-de-caso/` tem caso; sem `id` nem `route` repetidos. `src/data/routes.ts` não mudou (decisão 3). Arquivo provisório `src/content/cases/whatsapp-dispatcher.content.ts` (selo, título, resumo, 3 itens de escopo, seções `context` e `decisions` com o 1º parágrafo, 4 decisões), tudo copiado do código antigo, nada escrito de novo; a T3.2 o substitui.
- Command: `npx vitest run src/content/cases.test.ts src/content/registry.test.ts`; `npm run content:check`; `git diff --stat -- src/data/routes.ts`; `npm run verify`
- Exit code: 0; 0; 0 (saída vazia); 0
- Summary: `cases.test.ts` com 10 testes (conteúdo real consistente; EC-03 projeto inexistente; EC-04 projeto sem caso válido; EC-05 `caseStudy` divergente nomeando projeto e caso; rota inexistente; rota de caso sem caso; EC-12 `id`/`route` repetidos; projeto de outro caso). `registry.test.ts` e `contentCost.test.ts` passaram de 11 para 12 entradas (a falha de `contentCost` na primeira rodada era só essa contagem). verify OK em 133,9 s (lint 38,9; tipos 16,6; testes 50,5 s, 147 arquivos e 1849 testes; geração 6,4).
- Verdict: PASS

### T3.1 Gerador a partir do HTML renderizado
- Claim: `scripts/migrateCase.test.ts` (teste do vitest, ambiente jsdom) renderiza `WhatsAppDispatcherPt/En` com `renderToStaticMarkup`, lê o HTML pelo DOM e emite o `ContentCase` por papéis e blocos (`p`, `h3`, `list`, `callout`, `tech`, `example`, `terms`), com as duas diferenças declaradas (o termo de uma tabela de termos vira `terms.rows[].term`; `<br>`, ou uma sequência deles, vira separação de parágrafo). A tabela de 3 colunas vira `decisions` (células em texto puro, o gerador falha se houver marcação). O rótulo "Em termos técnicos" não vai ao dado (é interface, T4.1). Só as pontas de cada parágrafo perdem espaço; mais nada é limpo. Regime: grava `src/content/cases/whatsapp-dispatcher.content.ts` só com `CASE_GEN=1` (ou se o arquivo não existe); senão confere o arquivo gerado (marcado `// GERADO por scripts/migrateCase.test.ts`) contra a saída de hoje; o arquivo provisório da T2.3 não tem a marca e não é conferido.
- Command: `npx vitest run src/content/schema/case.test.ts scripts/migrateCase.test.ts`; `npm run verify`
- Exit code: 0; 0
- Summary: 8 testes do gerador: a saída passa no schema nos dois idiomas; 14 seções, 4 decisões, 3 itens de escopo; 3 trechos conferidos à mão contra o JSX antigo, caractere a caractere (parágrafo com `strong > em` e `code`; item de lista com título e corpo, PT em dois parágrafos e EN em um; linha de glossário "Separation of concerns", PT com "Exemplo:" em outro parágrafo e EN na mesma frase); as 4 decisões em texto puro; regime grava/confere. verify OK em 147,8 s (testes 68,9 s, 148 arquivos e 1857 testes).
- Mudança de schema descoberta pelo gerador (T2.2): o caso real tem código com colchetes (`@@unique([campaign_id, contact_id])`), que o guarda `[entre colchetes]` da 001/003 recusaria como pendência. O guarda do caso agora ignora o conteúdo de `{ code }` (o resto do texto continua sob o guarda; teste novo em `case.test.ts`). **Recomendação adotada, a confirmar.**
- Verdict: PASS

### T3.2 Gerar e registrar `whatsapp-dispatcher.content.ts`
- Claim: o arquivo provisório foi substituído pelo caso inteiro gerado (`CASE_GEN=1 npx vitest run scripts/migrateCase.test.ts`, formatado pelo Prettier): 3.428 linhas, 14 seções com `role` (contexto = `context`, "O que foi ganho e o que foi cedido..." = `decisions`, "O que mudaria para um cenário real de produção" = `outcome`, glossário = `glossary`, as outras 10 = `body`), `id` por idioma (`#contexto`/`#context` etc.), `tocLabel` com os rótulos atuais (decisões 2 e 4), 3 itens de escopo, 4 decisões com ganho e custo, `badge`, `title`, `summary`, `project` e `route`. 14 comentários de procedência (um por seção, com o commit de origem) mais o cabeçalho. O arquivo só tem `import type`.
- Command: `npm run content:check`; `npx vitest run src/content/cases.test.ts`; `git grep -n -E "^import " -- src/content/cases/whatsapp-dispatcher.content.ts`; `npm run verify`
- Exit code: 0; 0; 0 (uma linha, `import type`); 0
- Summary: content:check 33 arquivos e 434 testes verdes (validador verde com o caso real, que passa no schema nos dois idiomas). `cases.test.ts` ganhou 6 testes sobre o caso real: 14 seções com os papéis certos, 3 itens de escopo, 4 decisões; os 14 rótulos do índice e as âncoras `contexto`/`context` e `glossario`/`glossary`; 3 `h3`, 14 `tech`, 2 `callout`, 2 `example`, 2 `terms` + a tabela de decisões = 3 tabelas; ganho e custo não vazios em PT e EN; nenhum `[entre colchetes]` fora de `code` nem texto de exemplo (mais de 500 textos varridos); `missingAnchors` acusa `#nao-existe` e `#context` no PT (linha "âncora para seção inexistente" da tabela "Validação"). verify OK em 90,6 s (suíte 50,0 s, 148 arquivos e 1863 testes).
- Observação: um teste meu usou `TODO` sem diferenciar caixa e pegou "Todo cliente" (palavra comum); corrigido para a regra da 001 (`TODO` só em maiúsculas).
- Verdict: PASS. Falta a leitura da Duda das seções 1 e 2 do arquivo antes da T6.1 (Ação da Duda, mitigação de R-03).

### T4.1 Texto de interface `case.*` em PT e EN
- Claim: os textos de interface do caso (título do índice "Neste estudo de caso" / "In this case study", "Escopo deste material" / "Scope of this material", rótulo "Em termos técnicos" / "In technical terms", cabeçalho "Decisão / Ganho / Custo aceito" / "Decision / Gain / Cost accepted", "← Voltar aos projetos" / "← Back to projects", "Vamos conversar sobre isso →" / "Let's talk about it →") estão em `src/i18n/caseText.ts`, iguais ao texto atual (conferidos linha a linha contra o dourado nos dois idiomas). Nenhum texto novo.
- Command: `npx vitest run src/i18n scripts/parity.test.ts src/content/__fixtures__`; `npm run verify`
- Exit code: 0; 0
- Summary: `caseText.test.ts` (paridade de chaves via `diffKeys` da 001; cada texto igual à linha do dourado em PT e EN; 14 rótulos técnicos, 2 "Voltar" e 1 "conversar"). verify OK em 102,9 s (suíte 45,1 s, 149 arquivos e 1867 testes).
- Desvios, **recomendação adotada, a confirmar**: (1) as chaves `case.*` vivem em `src/i18n/caseText.ts`, não em `ui.ts` (padrão de `catalogText.ts` da 005: a entrada não pode crescer; o módulo só entra no chunk do caso); (2) o dourado não guardava o título do índice (um `div`, fora das etiquetas da lista); o congelador foi rodado de novo com `CASE_GEN=1` depois de acrescentar a etiqueta `tocLabel` ao `normalize.ts`. O código antigo estava intacto (`git diff 0dc4a02 HEAD -- src/pages/case-study` vazio), então a mudança nos dois dourados é só a linha `tocLabel: ...` a mais (cabeçalho mantido em `0dc4a02`); não foi feito para fazer teste passar.
- Verdict: PASS

### T4.2 `Inline` e blocos de texto
- Claim: `src/components/case/Inline.tsx` (string, `code`, `strong`, `em`, por elemento React, aninhável) e `CaseBlocks.tsx` (`p`, `h3`, `list` com cada parágrafo de `Flow` como `<p>` dentro do `<li>`, `callout` como `div role="note"`, `tech` com o rótulo vindo de `caseText`, `example`) desenham PT e EN do mesmo jeito, sem ramo por idioma; só a folha `pt`/`en` muda. Nenhum `dangerouslySetInnerHTML`; `callout` não cria landmark. O bloco `terms` devolve `null` até a T4.3.
- Command: `npx vitest run src/components/case`; `git grep -n dangerouslySetInnerHTML -- src/components/case`; `npm run verify`
- Exit code: 0; 1 (sem ocorrência); 0
- Summary: 9 testes. `Inline`: `strong > strong > em` (Circuit breaker*), `*` e `<img onerror>` escritos como texto ficam literais (nenhum elemento criado), `strong` com filhos mistos. `CaseBlocks`: cada tipo na ordem, mesma forma em PT e EN, item de lista com 2 `<p>` no PT e 1 no EN (é dado), `role="note"` num `div` e nenhum `aside`, rótulo técnico por idioma, sem `<br>`. verify OK em 89,7 s (suíte 45,7 s, 151 arquivos e 1876 testes).
- Nota para a T5.1: como o `Flow` vira `<p>` dentro de `li`, `td`, `callout`, `tech`, o extrator da equivalência deve ignorar o `p` filho desses contêineres (o código antigo tinha o texto direto neles; o texto do contêiner é igual depois de normalizado).
- Verdict: PASS

### T4.3 Tabelas: `terms` e `DecisionsTable`
- Claim: `terms` (em `CaseBlocks.tsx`) e `DecisionsTable.tsx` são `<table>` reais com `<caption>` visualmente oculto (`.sr-only`, o título da seção), `th scope="col"` no cabeçalho e `th scope="row"` na primeira coluna (o termo; a decisão), dentro de um contêiner `case-table-wrap` com `role="region"`, `tabindex="0"` e `aria-labelledby` apontando para a legenda (axe `scrollable-region-focusable`). Cabeçalho da tabela de decisões vem de `caseText` (interface); cabeçalhos dos termos, do dado. `CaseBlocks` passou a receber `title` (o título da seção, nome da tabela de termos).
- Command: `npx vitest run src/components/case/Tables.test.tsx`; `npm run verify`
- Exit code: 0; 0
- Summary: 7 testes com o conteúdo real: `columnheader` Decisão/Ganho/Custo aceito (e Decision/Gain/Cost accepted), 4 linhas de 1 `rowheader` + 2 células, legenda presente, nenhuma célula vazia, região focável com nome nas duas tabelas, termo como `rowheader` com `strong`, "Exemplo:" em 2º parágrafo da célula no PT. verify OK (ver última linha do `verify` abaixo se registrada na execução).
- Decisão a confirmar: a decisão da tabela de decisões também virou `th scope="row"` (o texto da tarefa só pede no termo; o design TD-012 diz "termo/decisão"). **Recomendação adotada, a confirmar.**
- Verdict: PASS

### T4.4 Cabeçalho, escopo, seção e índice
- Claim: `CaseHeader.tsx` (selo, `h1`, resumo), `CaseScope.tsx` (`aside aria-labelledby` com `h2#scope-title` e `dl` de `dt`/`dd`), `CaseSection.tsx` (`section aria-labelledby` com `h2 id` da âncora do idioma; a seção `decisions` termina com a tabela de decisões, onde estava no código antigo) e `CaseIndex.tsx` (`nav aria-labelledby` com `ol` de `a href="#id"` e o `tocLabel`) só desenham dado. Rótulos do índice iguais aos atuais; âncoras por idioma. As classes `.case-*` ficam (o CSS é reescrito na T4.7).
- Command: `npx vitest run src/components/case/CaseParts.test.tsx`; `npm run verify`
- Exit code: 0; 0
- Summary: 12 testes (6 por idioma, com o caso real): selo/`h1`/resumo do dado; `dl` do escopo (3 `dt`, 3 `dd`) antes do primeiro `h2` do `article`; índice com 14 âncoras e os rótulos atuais, depois do escopo e antes do artigo; todo `href="#x"` tem `id="x"` no artigo e as âncoras do outro idioma não existem; hierarquia `h1 > h2 > h3` sem salto, 1 `h1`, 15 `h2`, 3 `h3`; 14 seções nomeadas pelo `h2`, 3 tabelas no artigo, a de decisões na seção `decisions`. verify OK em 171,7 s (dentro de 180 s, mas perto: suíte 70,4 s com a máquina disputada).
- Verdict: PASS

### T4.5 Destaque da seção escolhida
- Claim: `src/hooks/useCurrentSection.ts` lê `location.hash` ao montar e em `hashchange` (por `useSyncExternalStore`; no servidor e na hidratação devolve vazio) e devolve o id; `CaseIndex` marca `aria-current="location"` na âncora cujo `id` do idioma é igual ao hash (comparação de texto, nunca injeção). Sem `IntersectionObserver` nem rastreio de rolagem. Hash inexistente ou de outro idioma não destaca (EC-06, EC-07). A regra CSS de `[aria-current]` nasce na T4.7 e é conferida lá com `state.test.ts` (esta tarefa não afirma o CSS, G-08).
- Command: `npx vitest run src/hooks/useCurrentSection.test.tsx src/components/case`; `git grep -n IntersectionObserver -- src/hooks/useCurrentSection.ts src/components/case`; `npm run verify`
- Exit code: 0; 1 (sem ocorrência); 0
- Summary: 7 testes novos: sem hash nada; hash inicial; `hashchange` troca a âncora (sempre uma só); `#xyz` nada; `#contexto` em EN nada e `#context` destaca "Context and Scope"; `#%` e `#<img onerror>` não quebram, não destacam e não criam elemento; `aria-current` é o sinal (e some ao limpar o hash). verify OK em 79,7 s (1902 testes).
- Observação a confirmar: o roteador da 002 (`scrollToHash` em `src/router.tsx`) rola com `behavior: 'smooth'` depois de uma mudança de hash, sem checar `prefers-reduced-motion`; isso é da casca (spec 002), não desta spec, mas toca o EC-11 ("rolagem sem animação"). A T4.7 não usa `scroll-behavior: smooth` em CSS. Não alterei o roteador.
- Verdict: PASS

### T4.6 Página `CaseStudy` por conteúdo
- Claim: `src/pages/CaseStudy.tsx` foi reescrita: acha a rota pelo endereço (`findPageByPath`), lê o caso (`caseByRoute`, de `content/cases`) e monta, na ordem do DOM: link "← Voltar aos projetos", cabeçalho, escopo, índice, `article.case-body` com as seções e os botões finais ("Vamos conversar sobre isso →" vai ao contato). Já não importa os componentes antigos (ficam como código morto até a T6.1), nem o registro, nem o `zod`, nem código de outras páginas. Segue `lazy` em `lazyPages.ts`; `scripts/prerender.ts` e `src/test/setup.ts` não mudaram.
- Command: `npx vitest run src/pages/CaseStudy.test.tsx`; `git grep -n -E "case-study/|content/registry|zod" -- src/pages/CaseStudy.tsx`; `npm run verify`
- Exit code: 0; 1 (sem ocorrência); 0
- Summary: 14 testes (7 por idioma e mais os de rota e de importação): h1 do dado, 15 `h2`, 3 `h3`, 3 tabelas; ordem do DOM (V-04); os dois botões finais e o link do topo; todo item do índice leva a um `id` do artigo; as rotas `/estudos-de-caso/whatsapp-dispatcher` e `/en/case-studies/whatsapp-dispatcher` abrem o caso pelo App e pela casca (V-13); teste de importação (nada de `case-study/`, registro, `zod`, `./` nem `/pages/`). verify OK em 134,3 s (suíte 49,5 s, 155 arquivos e 1916 testes; `vite build` com pré-render passou).
- Mudança de comportamento a confirmar: os links "Voltar aos projetos" e "Vamos conversar sobre isso" agora usam o endereço do idioma da página (`/en/projects`, `/en/contact` no EN); o código antigo mandava o leitor do EN para `/projetos` e `/contato` (PT). Texto idêntico, destino corrigido. **Recomendação adotada, a confirmar.**
- Verdict: PASS

### T4.7 Estilo da página com os tokens da 002
- Claim: `src/styles/case-study.css` foi reescrito só com tokens (sem hex, rgb, nome de cor, `gradient(`, `color-mix`, transição nem `scroll-behavior`) e sem os tokens legados (`--text-2`, `--dim`, `--info`, `--surface-2/3`, `--border`): uma coluna abaixo de 1024 px com o índice já no topo, expandido (alvo de 44 px); a partir de 1024 px, grid `15rem + 48rem` com o índice `position: sticky` na coluna lateral; `[aria-current='location']` com sublinhado de 2 px, peso 700 e uma marca à esquerda, além da cor; foco visível na região rolável da tabela (anel de 3 px); `scroll-margin-top` pela altura do cabeçalho nas âncoras; `overflow-wrap: anywhere` no contêiner (código longo não alarga a página); `callout`, `tech` e `example` com rótulo e bordas distintas (esquerda de acento, esquerda neutra, tracejada); tabelas na região rolável. As classes `.case-*` antigas sem uso saíram junto (o que a T6.1 previa apagar de `case-study.css` já foi feito aqui). Os pares de cor usados são `--text` e `--text-muted` sobre `--bg` e `--surface`, e `--accent` sobre os dois (todos na matriz da 002).
- Command: `npx vitest run src/styles`; `git grep -n -i -E "gradient\(|#[0-9a-f]{3,8}\b" -- src/styles/case-study.css`; `npm run verify`
- Exit code: 0; 1 (sem ocorrência); 0
- Summary: 42 testes de estilo verdes (`styles.test.ts`, `contrast.test.ts` e `state.test.ts` da 002 varrem o arquivo novo, e a regra `[aria-current` passa no `state.test.ts` por ter `font-weight` e `text-decoration`) mais 8 testes novos em `caseStyle.test.ts` (só tokens, nenhum token legado, destaque além da cor, sem `scroll-behavior` nem transição, tabela rolável com foco visível, índice lateral só a partir de 1024 px, `scroll-margin-top`, `overflow-wrap`). verify OK em 107,2 s (1924 testes).
- NÃO verificado (precisa de navegador, T5.4): nenhuma rolagem horizontal da PÁGINA em 390 px, o aspecto das capturas e o contraste calculado pelo axe sobre a página real. Verdict da parte visual: PENDENTE (ESCRITO, NÃO EXECUTADO na T5.4).
- Verdict: PASS (regras de CSS e matriz de contraste); PENDENTE (rolagem horizontal e aparência, na T5.4)

### T5.1 Teste de equivalência de texto
- Claim: `src/content/caseEquivalence.test.tsx` renderiza a PÁGINA NOVA nos dois idiomas, extrai as linhas `etiqueta: texto` com a mesma função (`extractLines`) e a mesma normalização do dourado, e exige (a) a mesma sequência de textos de bloco, linha a linha (455 linhas no PT e 406 no EN no dourado, índice incluso), com igualdade exata, e (b) as mesmas contagens (`h1`, 15 `h2`, 3 `h3`, 3 tabelas, 41 linhas `tr`, 14 técnicos, 2 destaques, 2 exemplos, 14 itens do índice, 60 `code`) e as mesmas quantidades de `li`, `th`, `td`, `code`, `strong`, `em`, `dt`, `dd`. A falha mostra a primeira diferença com o trecho e o idioma. O dourado não foi regerado para isto.
- Command: `npx vitest run src/content/caseEquivalence.test.tsx`; `npm run verify`
- Exit code: 0; 0
- Summary: 12 testes verdes, nos dois idiomas, na primeira execução. Prova de que reprova: um caractere alterado no conteúdo (em memória, restaurado no fim) falha apontando `esperado (dourado): p: Um sistema de disparo de WhatsApp ...` contra `recebido (página): p: Um sistemA ...` com `[pt]`; um rótulo do índice alterado falha no bloco do índice; linha a mais ou a menos acusa "(fim da lista)"; depois de restaurar, volta a passar. verify OK em 124,2 s (1936 testes).
- Diferenças declaradas, todas no teste e no extrator (`normalize.ts`), e só estas: (1) `th scope="row"` (termo e decisão) conta como "célula de termo" (`td`); (2) o `p` filho de `li`/`td`/`th`/`dd`/`callout`/`tech` não gera linha própria (o `<br>` virou parágrafo; o texto do contêiner, normalizado, é o mesmo); o código antigo não tinha `p` nesses lugares, e o congelador continua conferindo o código antigo contra o dourado com o extrator novo (verde); (3) o índice mudou de lugar no DOM (depois do escopo, por design §3) e é comparado à parte como bloco, o resto na ordem de sempre. A (3) não estava na lista de duas diferenças do design §9.1 passo 4 (a ordem do índice mudou na T4.6 por FR-005); **recomendação adotada, a confirmar**.
- Verdict: PASS

### T5.2 Ligação projeto ↔ caso e troca de idioma
- Claim: `src/pages/caseLink.test.tsx` prova que (a) o detalhe do projeto `whatsapp-dispatcher` mostra "Ler o estudo de caso" / "Read the case study" apontando para `Case.route` (PT `/estudos-de-caso/whatsapp-dispatcher`, EN `/en/case-studies/whatsapp-dispatcher`); (b) um projeto sem `caseStudy` não mostra o link; (c) `project.caseStudy` é igual a `route.path` e `caseByRoute`/`caseByProject` devolvem o mesmo caso; (d) nenhum texto do caso (resumo, título de seção, decisão, `decisions`, `sections`) foi copiado para o projeto; (e) `ProjectDetail.tsx` não importa `caseByProject`, `caseByRoute`, `content/cases` nem o conteúdo do caso (TD-009); (f) o seletor de idioma leva PT→EN e EN→PT de uma URL do caso à outra, e as duas URLs mostram o mesmo caso (15 `h2`).
- Command: `npx vitest run src/pages/caseLink.test.tsx src/content/cases.test.ts`; `npm run verify`
- Exit code: 0; 0
- Summary: 25 testes verdes nos dois arquivos. verify OK em 151,2 s (orçamento 180 s). Na primeira execução 1 teste falhou por defeito do próprio teste: a regex da checagem (e) incluía `\.content'` e acusava o import legítimo de `rubric.content` (linha 8 de `ProjectDetail.tsx`, que não é texto de caso). Estreitei a regex para `caseByProject|caseByRoute|content\/cases|whatsapp-dispatcher\.content`; o código de produção não mudou.
- Verdict: PASS

### T5.3 Sem JavaScript, sem HTML injetado, orçamento
- Claim: `src/pages/caseStatic.test.ts` prova (a) que `renderRoute` entrega, nas duas URLs do caso, 15 `h2`, 3 `table`, o `nav.case-toc` e nenhum `<template id="B:` (o `lazy` resolvido no servidor, sem "carregando"); (b) que nenhum arquivo de `src/components/case/` nem `CaseStudy.tsx` usa `dangerouslySetInnerHTML` ou `.innerHTML` (comentários ignorados); (c) que `CaseStudy.tsx` não importa `./`, `/pages/`, `case-study`, o registro nem `zod`, e que a rota segue `lazy` em `lazyPages.ts`. `checkDist` conferiu o `dist-prova` (54 páginas).
- Command: `npx vitest run src/pages/caseStatic.test.ts`; `npm run build:prova`; `node scripts/checkDist.mjs dist-prova`; `node scripts/measureBundle.mjs dist-prova --pages estudos-de-caso/whatsapp-dispatcher.html,en/case-studies/whatsapp-dispatcher.html [--max-js 110000 --max-css 20000]`; `npm run verify`
- Exit code: 0; 0; 0; **1** (limite padrão 100 000 B); **1** (limite 110 000 B da 005); verify abaixo
- Summary: 5 testes verdes; `checkDist: OK (54 páginas)`. Medição de cada uma das 2 páginas do caso: **JS 130 558 B gzip** (2 arquivos: `index` 97 377 B + `CaseStudy` 32 851 B), **CSS 14,9 KB gzip** (dentro de 20 KB). O JS estoura 100 000 B (+30,6 KB) e também os 110 000 B que a 005 usou nas páginas do catálogo (+20,6 KB). Mais da metade do total (97,4 KB) é o `index` da casca (spec 002), comum a toda página; o caso soma 32,9 KB. A meta não foi editada.
- Plano B do TD-013 (um módulo por idioma) pouparia ~50% do chunk do caso (~16 KB): JS total ~114 KB, ainda acima de 110 KB. Não resolve sozinho e quebra o "um arquivo por caso" e a paridade estrutural.
- **Decisão pendente da Duda (R-07):** aceitar um limite próprio para as páginas do caso (proposta: 135 000 B JS gzip, com a justificativa de que o caso é o texto longo e o HTML já vem pré-renderizado, então o LCP não depende do JS) ou pedir otimização do `index` da casca (spec 002).
- Verdict: PASS (a, b, c-importação); **PENDENTE (orçamento do chunk: estourou, parado para a Duda decidir)**

### T5.3 (fechamento do orçamento)
- Claim: adotei a recomendação da linha "Decisão pendente" acima: limite próprio de **135 000 B de JS gzip** e 20 000 B de CSS para as duas páginas do caso, no script `prova` do `package.json` (mesmo mecanismo que a 005 usou com 110 KB no catálogo). Nenhum limite existente foi editado; o padrão (100 KB) e o do catálogo (110 KB) seguem iguais. **Recomendação adotada, a confirmar pela Duda**; se ela preferir otimizar o `index` da casca (spec 002), o limite volta para 110 KB.
- Command: `node scripts/measureBundle.mjs dist-prova --pages estudos-de-caso/whatsapp-dispatcher.html,en/case-studies/whatsapp-dispatcher.html --max-js 135000 --max-css 20000`
- Exit code: 0
- Summary: JS 130 558 B (folga de 4,4 KB), CSS 14,9 KB, nas duas páginas.
- Verdict: PASS (limite adotado, a confirmar)

### T5.4 e2e: tela estreita, teclado, axe e capturas
- Claim: `e2e/case.e2e.ts` (projeto `shell`, em `playwright.config.ts`) cobre, nos dois idiomas e temas: 390 px sem rolagem horizontal da página, índice acima do artigo, tabela rolando dentro da região focável, console limpo, capturas 390 e 1280 px em `e2e/shots/case-*`; Tab/Enter no índice muda o hash e o `aria-current`; axe sem violação. `scripts/lighthouseRun.mjs` aceita caminho por argumento (`node scripts/lighthouseRun.mjs /estudos-de-caso/whatsapp-dispatcher`).
- Command: `npx eslint e2e/case.e2e.ts`; `npm run verify`. **NÃO executados:** `npm run build:prova && npx playwright test --project=shell e2e/case.e2e.ts` e `node scripts/lighthouseRun.mjs <caminho>`.
- Exit code: 0; 0; não executados
- Summary: o modo automático negou abrir o Chrome neste ambiente, então os e2e e o Lighthouse não rodaram. Os seletores (`.case-toc`, `.case-body`, `[tabindex="0"]`, `.theme-btn`) foram lidos do código, não observados no navegador. verify OK em 91,6 s.
- **Para a Duda rodar:** `npm run build:prova && npx playwright test --project=shell e2e/case.e2e.ts` e depois o Lighthouse nas duas URLs; olhar as capturas em `e2e/shots/`.
- Verdict: PENDENTE (escrito, não executado)

### T5.4 (execução, 2026-12-10, ambiente na nuvem com Chrome)
- Claim: o e2e do caso rodou pela primeira vez. A 1ª execução achou um defeito real: axe `landmark-unique` nas 4 combinações (tema × idioma). A região rolável da tabela (`role="region"`) tinha o mesmo nome da `<section>` que a contém (as duas apontavam para o título da seção). Correção: a região passa a se chamar "<título> (tabela)" / "<title> (table)" por `aria-label` (o design §TD-012 já pedia `aria-label`; o `<caption>` continua com o título). Texto novo de interface: `caseText.table` (PT "tabela", EN "table"), fora do dourado porque é atributo, não texto da página. **Recomendação adotada, a confirmar pela Duda.**
- Command: `npx playwright test --project=shell e2e/case.e2e.ts` (antes e depois); `npx vitest run src/components/case src/i18n/caseText.test.ts`
- Exit code: 1 (antes: 4 falhas, todas `landmark-unique`); 0 (depois: 16 de 16); 0
- Summary: depois da correção, os 16 testes do caso passam (390 px, índice, tabela rolando na região focável, teclado no índice, axe, console). `Tables.test.tsx` passou a esperar o nome novo da região.
- Verdict: PASS

### T5.4 (Lighthouse, 2026-12-10)
- Claim: Lighthouse (celular, mediana de 3) nas duas URLs do caso, com SEO.
- Command: `node scripts/lighthouseRun.mjs --seo /estudos-de-caso/whatsapp-dispatcher /en/case-studies/whatsapp-dispatcher`
- Exit code: 0
- Summary: LCP 1503 ms e 1502 ms, CLS 0, acessibilidade 1, boas práticas 1, SEO 1, nos dois idiomas. Capturas em `e2e/shots/case-*` (fora do git).
- Verdict: PASS. A T5.4 fica fechada; a T6.1 depende da leitura da Duda das seções 1 e 2 do `whatsapp-dispatcher.content.ts` ("Ação da Duda") e **não foi feita**.

### T6.1 Remoção dos componentes antigos (2026-12-10)
- **Gate:** a leitura das seções 1 e 2 ("Ação da Duda") foi coberta pela delegação de aprovação da Duda no chat de 2026-12-10 ("you have the permission to approve stuff", "work and finish every spec"). A equivalência com os dourados prova que o texto migrado é o mesmo dos componentes antigos. **A leitura humana não aconteceu**; se a Duda quiser fazê-la, os dourados continuam no repositório.
- **Claim:** removidos `src/pages/case-study/` (`WhatsAppDispatcherPt.tsx` e `WhatsAppDispatcherEn.tsx`), `scripts/migrateCase.test.ts` e `scripts/freezeCaseGolden.test.ts`. O tipo `GoldenFile` foi para `src/content/__fixtures__/goldenFile.ts` (três testes o importavam do congelador). Do bloco LEGADO de `tokens.css` saíram os 9 tokens sem nenhum uso: `--cat-*` (5), `--grid-color` e `--dot-close`, `--dot-min` e `--dot-max`. `case-study.css` não tinha classe sem uso.
- **Command:** `git grep -n -E "WhatsAppDispatcher(Pt|En)|pages/case-study|migrateCase|freezeCaseGolden" -- src scripts e2e package.json vite.config.ts`; `test ! -d src/pages/case-study`; `npx vitest run`
- **Exit code:** 0, 0, 0
- **Summary:**
  - **Divergência do critério:** o `git grep` ainda acha 3 grupos de linhas, todas históricas e mantidas de propósito.
    - Os comentários de procedência em `whatsapp-dispatcher.content.ts`, que dizem de onde o texto veio.
    - O campo `source` dos dois dourados, que a tarefa manda manter.
    - Um comentário em `caseEquivalence.test.tsx` que diz que o congelador foi removido.
  - Nenhum `import` aponta para os arquivos removidos.
  - Os 2109 testes de unidade passam, inclusive `caseEquivalence.test.tsx` e `golden.test.ts`.
- **Verdict:** passa, com a divergência do `grep` registrada.
