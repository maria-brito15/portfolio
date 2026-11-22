# 005 Projects catalog, Evidências
Um bloco por tarefa fechada (Claim, Command, Exit code, Summary, Verdict). Execução por agente em 2026-11-22, autorizada pela Duda a seguir as recomendações do design; cada recomendação adotada fica em "Decisions" do `design.md` como "a confirmar".

### T0.1 Spike da rota-padrão e medição da entrada
- Claim: a rota-padrão é viável e a entrada base é 97,94 KB gzip (folga de 2,06 KB para o +0,5 KB do TD-011).
- Command: `npm run build:prova` e `node scripts/measureBundle.mjs dist-prova`; `test -f .ai/sdd/specs/005-projects-catalog/spike-001.md && grep -n -E "viável|inviável" .ai/sdd/specs/005-projects-catalog/spike-001.md`
- Exit code: 0 (build), 0 (measureBundle), 0 (test/grep)
- Summary: `index-*.js` 97,94 KB gzip; `_prova.html` JS 98,4 KB, CSS 13,7 KB; veredito "viável" no `spike-001.md`; `git status` só com spike, design e evidence.
- Verdict: PASS

### T1.1 Schemas da rubrica e da entrada do catálogo
- Claim: `RubricSchema` e `makeProjectCatalogSchema` recusam cada caso da tabela do Data Model com arquivo, campo e motivo; N = 1, 4 e 5 passam.
- Command: `npx vitest run src/content/schema/rubric.test.ts src/content/schema/projectCatalog.test.ts` e `npm run verify`
- Exit code: 0 e 0
- Summary: 13 testes verdes; `verify` OK em 123,5 s (orçamento 180 s). Decisão tomada: `summary` e `description` do critério são opcionais (conteúdo que só a Duda escreve fica ausente), registrada no design (v0.4).
- Verdict: PASS

### T1.2 Nota em aritmética inteira
- Claim: projectScore/formatScore/formatCriterion seguem TD-006 em inteiros; 4;4,5;4;5 vira 438 e 9 meias; parcial e nenhum viram sem nota.
- Command: npx vitest run src/catalog/score.test.ts; grep -nE "toFixed|Math\.round" src/catalog/score.ts
- Exit code: 0 e 1 (grep sem ocorrência)
- Summary: 15 testes verdes, inclui as 10^4 combinações contra a referência em racionais; nenhum toFixed/Math.round no arquivo. verify completo roda no fim da Fase 1.
- Verdict: PASS

### T1.3 Ordem por ano e ordem indeterminada
- Claim: groupByYear ordena por ano decrescente, mês antes de sem mês, ordem do conteúdo no empate, e marca o grupo indeterminado nos 5 casos da 001; dateText mostra só o que o dado tem.
- Command: npx vitest run src/catalog/order.test.ts
- Exit code: 0
- Summary: 11 testes verdes (estabilidade em 100 execuções, nenhum projeto some, entrada não mutada).
- Verdict: PASS

### T1.4 Filtros: opções, parse do endereço e aplicação
- Claim: filterOptions/parseFilters/serializeFilters/applyFilters cobrem todas as linhas da tabela de entrada do Data Model; só ids da lista fechada passam; E entre grupos, OU dentro; 50 projetos de fixture.
- Command: npx vitest run src/catalog/filters.test.ts; grep -rnE "obj\[|\[key\]|innerHTML|dangerouslySetInnerHTML" src/catalog; npx tsc --noEmit
- Exit code: 0; 1 (sem ocorrência); 0
- Summary: 25 testes verdes; tsc limpo; grep sem ocorrência (usei grep -r porque o git grep só vê arquivos rastreados).
- Verdict: PASS

### T1.5 Capa tipográfica e tons
- Claim: coverTone/coverInitial e Cover implementam TD-008; alias --cover-1..6 só com tokens; --text sobre os 6 tons passa 4,5:1 nos dois temas; imagem externa nunca vira src.
- Command: npx vitest run src/catalog/cover.test.ts src/components/catalog/Cover.test.tsx src/styles/contrast.test.ts src/styles/styles.test.ts src/styles/state.test.ts; npx tsc --noEmit
- Exit code: 0; 0
- Summary: 43 testes verdes (contrast.test.ts ganhou o teste dos alias e catalog.css entrou na varredura de pares; styles.test.ts segue verde: sem hex nem gradient).
- Verdict: PASS

### T1.6 Estrelas e texto alternativo
- Claim: Stars mostra 5 SVG (cheia/meia/vazia) com role=img e rótulo; sem nota são 5 contornos sem zero; símbolos uma vez por página; contorno e cheia passam o piso nos dois temas.
- Command: npx vitest run src/components/catalog/Stars.test.tsx src/styles; npx tsc --noEmit
- Exit code: 0; 0
- Summary: 42 testes verdes (4 arquivos de src/styles incluídos); EN com ponto; parcial mostra 'n de N critérios avaliados'.
- Verdict: PASS

### T1.7 Junção do conteúdo: adaptador projectView
- Claim: joinCatalog é o único lugar que conhece os campos da 003; campo ausente continua ausente; importers.test.ts libera só o adaptador e as duas páginas e inclui rubric/projectCatalog em NEW_FILES.
- Command: npx vitest run src/catalog/projectView.test.ts src/content/importers.test.ts; grep -rn "from 'zod'" src/catalog src/components/catalog src/pages; npx tsc --noEmit
- Exit code: 0; 1 (sem ocorrência); 0
- Summary: 12 testes verdes; nenhum import de zod no navegador; página fora da lista segue recusada.
- Verdict: PASS

### T1.9 Bloco catalog de textos de interface
- Claim: ui.ts ganhou o bloco catalog em PT e EN com paridade, plural calculado e sem a introdução (texto da Duda).
- Command: npx vitest run src/i18n; npx tsc --noEmit
- Exit code: 0; 0
- Summary: 32 testes verdes (parity.test.ts e catalogText.test.ts); nenhuma chave intro.
- Verdict: PASS

### T1.8 RubricExplainer: critérios, regra e barras
- Claim: RubricExplainer renderiza a forma catálogo e a forma projeto a partir do dado; {n} vem de criteria.length; sem texto de critério no código.
- Command: npx vitest run src/components/catalog; npx tsc --noEmit; grep -rniE "clareza do código|code clarity" src/components src/pages
- Exit code: 0; 0; 1 (sem ocorrência)
- Summary: 20 testes verdes (3 arquivos de src/components/catalog); 4 e 5 critérios; parcial 2 de 4; barra aria-hidden.
- Verdict: PASS

### Fase 1: verify
- Claim: Fase 1 (T1.1 a T1.9) fechada com verify verde.
- Command: npm run verify
- Exit code: 0 (a 1ª execução falhou no lint em cover.ts e contrast.test.ts; corrigido e repetido)
- Summary: verify OK em 123,4 s (orçamento 180 s): prettier 12,4 s, eslint 30,5 s, tsc 24,3 s, vitest 46,8 s, build 9,4 s.
- Verdict: PASS

### T2.1 Rota-padrão projeto na tabela de rotas
- Claim: A tabela ganhou UMA rota-padrão (/projetos/:slug, /en/projects/:slug) com pattern, hidden e parent; findPageByPath casa só [a-z0-9-] de um segmento; equivalentPath mantém o slug; consumidores pulam a rota; entrada medida em 98,25 KB (+0,31 KB, dentro de +0,5 KB).
- Command: npx vitest run (suíte inteira); npx vitest run src/data/routesPattern.test.ts src/components/shell/LanguageSwitch.test.tsx; npm run build:prova && node scripts/measureBundle.mjs dist-prova; npx tsc --noEmit; npx eslint src/data src/components --max-warnings 0
- Exit code: 0; 0; 0; 0; 0
- Summary: Teste de runtime do seletor de idioma: /projetos/ecoshop <-> /en/projects/ecoshop. Duas edições necessárias em testes da 002 (loop de equivalentPath e contagem de arquivos do pré-render pulam a rota-padrão), sem mudar asserção de comportamento. A 1ª medição deu +0,97 KB (bloco catalog dentro de ui.ts): movido para catalogText.ts, registrado no design v0.5. verify completo no fim da Fase 2.
- Verdict: PASS com ressalva (textos do catálogo em catalogText.ts em vez de ui.ts, a confirmar pela Duda)

### T3.1 e T3.2 Conteúdo da rubrica e do catálogo (omitido conforme a spec)
- Claim: rubric.content.ts traz os 4 critérios (ids e nomes PT/EN do mockup e do design, aceitos na Q-001) e a regra com {n}; projectCatalog.content.ts tem 6 entradas só com `id`. Descrições de critério, frases (`summary`), papel, equipe, estado, demo e `scores` ficam AUSENTES: só a Duda fornece (spec: o que ela não passa fica ausente). Registrados em registry.ts; contentCost.test.ts passou de 9 para 11 entradas.
- Command: npx vitest run src/content; npx tsc --noEmit; npx eslint src/content --max-warnings 0
- Exit code: 0; 0; 0
- Summary: 28 arquivos, 363 testes verdes; validateAll sem problema. As tarefas seguem pendentes de conteúdo da Duda (descrições, 6 frases, notas); preencher o campo basta, sem mudar código.
- Verdict: PASS com ressalva (aprovação textual da Duda ainda não registrada)

### T2.2 Pré-render por projeto, projectMeta e servidor de teste
- Claim: `projectPagePaths()` expande a rota-padrão em id × idioma lendo `projects.content.ts` (12 endereços, nenhum extra); `projectMeta(nome, lang, summary?)` dá "Nome: projeto | Duda Brito" / "Name: project | Duda Brito" e, sem frase, a descrição da rota-padrão (nada inventado); `headTags(routeId, lang, slug)` e `useDocumentMeta(routeId, slug)` geram canonical e hreflang recíprocos com o slug; `serveDist` serve `projetos/<id>` e `en/projects/<id>`, 404 para id desconhecido e para maiúscula (checa a caixa no disco, que no Windows não distingue).
- Command: npx vitest run scripts src/data src/catalog src/content; npx tsc --noEmit; npx eslint src scripts --max-warnings 0; npm run verify
- Exit code: 0; 0; 0; 0
- Summary: scripts/projectPrerender.test.ts novo (lista, tabela do projectMeta, hreflang recíproco, serveDist válido/inexistente/maiúscula). O `seoHead` lê o conteúdo pelo adaptador `catalogProjects()` (único leitor permitido, importers.test intacto); projectView.test passou a listar os 3 imports de conteúdo permitidos. Testes antigos que percorriam todas as rotas passaram a pular a rota-padrão. verify OK em 156,6 s (suíte 78,2 s).
- Decisão: `prerenderPaths` só inclui as páginas de projeto com `{ projectPages: true }`; a T4.4 liga a opção quando a página existir (hoje a rota-padrão cairia na 404 sem `<h1>` de projeto). JSON-LD do detalhe fica para a spec 010.
- Verdict: PASS
