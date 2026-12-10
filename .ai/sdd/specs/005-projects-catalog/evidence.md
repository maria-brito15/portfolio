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

### T4.1 Página do catálogo /projetos
- Claim: `src/pages/Projects.tsx` (chunk lazy) renderiza h1, `h2` por ano com a nota de ordem indeterminada do grupo, `<ul>` de cartões (`h3` com o único link esticado, capa `aria-hidden`, estrelas e nota, data, stack, frase só se existe, "Estudo de caso" derivado de `caseStudy`) e o `RubricExplainer`; grade 4/2/1 em `catalog.css` (só tokens); o HTML do servidor traz os 6 cartões. A introdução (T3.3) fica ausente: é texto da Duda.
- Command: npx vitest run src/pages/Projects.test.tsx; npx tsc --noEmit; npx eslint src --max-warnings 0
- Exit code: 0; 0; 0
- Summary: 12 testes (6 cartões, ano decrescente, "sem nota" nos 6, rubrica, EN com /en/projects/<id>, renderToString com `?stack=` traz os 6).
- Verdict: PASS (introdução pendente da Duda)

### T4.2 Filtros
- Claim: `Filters.tsx` com um `role="group"` por filtro, botões `aria-pressed` de 44 px com ✓ e peso/sublinhado; "Limpar filtros" só com filtro; `role="status"` com a contagem; vazio com botão; foco do "Limpar" vai ao `h2` Resultados (`tabindex="-1"`); `html:not(.js)` esconde a seção. O estado é a query do endereço lida por `useSyncExternalStore` (servidor e hidratação: vazio; depois, `location.search`), sem setState em efeito (a regra `react-hooks/set-state-in-effect` reprovou a 1ª versão); reescrita canônica por `replaceState(history.state, ...)`, sem `navigate`.
- Command: npx vitest run src/pages/Projects.test.tsx src/catalog src/styles
- Exit code: 0
- Summary: alternar, limpar + foco, leitura do endereço, `history.state` preservado, `?stack=xyz` reescrito limpo, `<img onerror>` nunca no DOM, OU dentro do grupo, E entre grupos (stack × tipo) com vazio e "0 de 6". Mudança em relação à tarefa: a leitura é por `useSyncExternalStore`, não `useEffect` (mesmo efeito, passa o lint). `state.test.ts` já cobre `[aria-pressed='true']` mudar mais que cor.
- Verdict: PASS

### T4.3 Detalhe /projetos/<id>
- Claim: `ProjectDetail.tsx` com trilha, h1, capa, linha "ano · papel · estado" só com o que existe, estrelas, frase, etiquetas, ações (demo `https`, repo `https`, estudo de caso no idioma da página; `rel="noopener noreferrer"`, sem `target`), Ficha técnica (`dl`, linha vazia some), Sobre (`parseRich`), Versões e Imagens só se existem, Nota por critério; slug desconhecido mostra a 404 do idioma.
- Command: npx vitest run src/pages/ProjectDetail.test.tsx
- Exit code: 0
- Summary: 8 testes (completo, mínimo, demo http recusada, parcial 2 de 4, caso, imagens com alt/width/height, rota EN com título, slug desconhecido). Sem bloco "Moldado por".
- Verdict: PASS

### T4.4 Integração
- Claim: rotas `projetos` e `projeto` apontam para as páginas novas (`lazyPages.ts`, `App.tsx`, `LAZY_SOURCE`, mock de teste); o pré-render liga `projectPages`; `checkDist` exige `projetos.html` e `en/projects.html` e o par de cada detalhe; o sitemap lista os 6 detalhes.
- Command: npm run verify; node scripts/checkDist.mjs dist; npm run build:prova && node scripts/measureBundle.mjs dist-prova
- Exit code: 0; 0; 0
- Summary: verify OK em 162,2 s (suíte 76,4 s); checkDist OK, 52 páginas (6 detalhes × 2 idiomas + 2 listas); medição: JS 98,1 KB gzip (antes 98,25), CSS 13,5 KB. Testes antigos de App.test.tsx (timeline, link do caso) atualizados para o catálogo novo.
- Verdict: PASS

### T4.5 Remoção do código antigo
- Claim: removidos `src/sections/portfolio/{Projects,Projects.test,ProjectCard,ProjectMedia}`, a chave `projetos` de `SectionPage.tsx`, o bloco `projects` de `portfolio.tsx` (PT e EN), `timeline` de `ui.ts` (PT e EN) e as regras `.timeline*`, `.project-actions` e `.date-note` de `sections.css`/`ui.css`. `ImageGallery`/`Lightbox` ficam (Services usa). Ficam `src/data/projects.tsx`, `public/cases/**` (10 arquivos antes e depois) e `CaseStudy.tsx`.
- Command: git grep -n -E "sections/portfolio/(Projects|ProjectCard|ProjectMedia)" -- src; git ls-files public/cases | wc -l; npm run verify
- Exit code: 1 (sem ocorrência); 0 (10); 0
- Summary: nenhuma referência às peças antigas. Regras `.proj-card`/`.featured-card`/`.ecoshop-*` de `sections.css` não foram removidas por não estarem na lista da tarefa; `git grep` não acha uso delas em TSX (candidatas a limpeza, a confirmar).
- Verdict: PASS com ressalva (CSS órfão restante)

### T5.1 e2e do catálogo e do detalhe (ESCRITO, NÃO EXECUTADO)
- Claim: `e2e/catalog.e2e.ts` (projeto `shell`, sobre `dist-prova`) cobre, nos 2 temas × 2 idiomas: só teclado (chip, ✓, limpar, foco no `h2` Resultados), chip de 44 px com anel de foco, troca de idioma no detalhe levando ao mesmo projeto, voltar preservando `?stack=`, axe (wcag2a/aa, 21a/aa) em `/projetos` e `/projetos/ecoshop` e EN, console sem aviso (com `?stack=` válido e malicioso), query maliciosa fora do DOM, mesma origem e sem rolagem horizontal em 390 px.
- Command: npx playwright test e2e/catalog.e2e.ts --project=shell (NEGADO pelo modo automático; não rodou); npx tsc --noEmit; npx eslint e2e playwright.config.ts --max-warnings 0
- Exit code: não executado; 0; 0
- Summary: o arquivo compila e passa no lint, mas nenhum teste de navegador rodou. A Duda precisa rodar `npm run prova` (ou `npx playwright test e2e/catalog.e2e.ts --project=shell`) com o `dist-prova` pronto.
- Verdict: PENDENTE (execução na máquina da Duda)

### T5.2 Medição por página (parcial)
- Claim: `measureBundle.mjs` ganhou `--pages`, `--max-js` e `--max-css` (`parseArgs`, página pedida inexistente vira problema); o script `prova` do `package.json` mede as 4 páginas do catálogo com 110 KB de JS e 20 KB de CSS. Nenhum limite foi editado.
- Command: npx vitest run scripts/measureBundle.test.ts; node scripts/measureBundle.mjs dist-prova --pages projetos.html,projetos/ecoshop.html,en/projects.html,en/projects/ecoshop.html --max-js 110000 --max-css 20000
- Exit code: 0; 0
- Summary: 10 testes verdes (passa no limite novo, reprova no antigo, argumentos inválidos). Medido: JS 107,0 KB (lista) e 106,3 KB (detalhe) gzip, CSS 15,3 KB; entrada 98,1 KB. Dentro de 110 KB. NÃO feitos: limites por chunk (página ≤ 8 KB, compartilhado ≤ 6 KB, `catalog.css` ≤ 4 KB), `--pages` em `lighthouseRun.mjs`/`inpRun.mjs`, roteiro de INP e CLS com `?stack=react` (precisam de Chrome, negado).
- Verdict: PARCIAL

### T5.1 (execução, 2026-12-10, ambiente na nuvem com Chrome)
- Claim: o e2e escrito na T5.1 rodou pela primeira vez, no Chrome do ambiente (`channel: 'chrome'`), sobre o `dist-prova`. Nenhum ajuste no `catalog.e2e.ts` foi preciso.
- Command: `npm run build:prova && npx playwright test --project=shell`
- Exit code: 0
- Summary: `catalog.e2e.ts` 36 de 36 passam (2 temas × 2 idiomas: teclado, chip de 44 px, foco no "Resultados", idioma no detalhe, voltar com `?stack=`, axe, console, query maliciosa fora do DOM, mesma origem, 390 px). Projeto `shell` inteiro: 154 de 154.
- Verdict: PASS

### T5.2 (fechamento, 2026-12-10)
- Claim: completam a T5.2 (a) `lighthouseRun.mjs` já aceitava caminhos; ganhou a categoria SEO (mostrada sempre, reprova só com `--seo`) e `--accept-lang`, sem o qual o Chrome sem tela ignorava `--lang` e o caso "pt (sem faixa)" media, na verdade, com a faixa (defeito da medição da 002, corrigido); (b) `inpRun.mjs` ganhou o roteiro do catálogo (`/projetos` e `/en/projects`: abrir, alternar 3 chips, limpar; CPU 4×), também por `--only catalogo`; (c) `/projetos?stack=…` entrou na medição de CLS. Os limites por arquivo foram medidos e registrados (não viraram opção do script): página `Projects` 2,26 KB e `ProjectDetail` 1,56 KB (≤ 8 KB), compartilhado `catalog` 2,78 KB + `projectView` 1,11 KB (≤ 6 KB), `catalog.css` 1,84 KB (≤ 4 KB), gzip -9.
- Command: `npx vitest run scripts`; `node scripts/inpRun.mjs --only catalogo`; `node scripts/lighthouseRun.mjs --seo /projetos /en/projects "/projetos?stack=react" "/projetos?stack=typescript" /projetos/ecoshop /en/projects/ecoshop`
- Exit code: 0; 0; 1 (antes das correções da T5.3)
- Summary: INP do catálogo 56 ms (pt) e 64 ms (en). Lighthouse: acessibilidade, SEO e boas práticas 1,0 em todas. **Dois achados**, levados à Duda: CLS 0,128 com `?stack=typescript` (> 0,1) e LCP ~4 s no detalhe em português para navegador em inglês (a faixa de idioma virava o LCP).
- Verdict: PASS (ferramentas); os dois achados seguem na T5.3

### T5.3 Medição final e fechamento da spec (2026-12-10)
- Decisão da Duda (cartão "Fix the two speed problems", opção "Fix both"): corrigir os dois. Aplicado: pré-filtro do catálogo por CSS no boot (TD-002, nota "Saída aplicada" no design) e faixa de idioma no HTML gerado (emenda do TD-012 da 002).
- Command: `npm run verify` (3 execuções nesta sessão); `npm run prova`; `npm run build && node scripts/checkDist.mjs dist`; `git ls-files src.zip`; `git ls-files public/cases | wc -l`; `node scripts/lighthouseRun.mjs --seo "/projetos?stack=typescript" "/projetos?stack=redis" "/en/projects?tipo=estudo-de-caso" "/projetos?stack=typescript,redis&ano=2026" "/projetos?stack=react" /projetos /en/projects`
- Exit code: 0, 0, 0; 0; 0; vazio; 10; 0
- Summary: verify 41,1 s, 41,9 s e 49,6 s (≤ 180 s; suíte ≤ 21 s). `prova`: 154 de 154 e2e; medição JS 108,9 KB (lista) e 108,1 KB (detalhe) ≤ 110 KB; Lighthouse da `_prova` LCP 1052 ms, CLS 0; INP 48 a 64 ms. Catálogo: LCP 1,35 s em todas; CLS 0,000 a 0,009 com filtro no endereço (era 0,128); `?stack=react` (valor que não vira chip) CLS 0. Detalhe em português com navegador em inglês: LCP 1,35 a 1,66 s (era 4,0 s), CLS 0. `checkDist dist`: 52 páginas.
- Success Metrics:
  - [x] Catálogo a 1 clique da home pelo menu (`href="/projetos"` em `dist/index.html`, `/en/projects` em `dist/en.html`) e detalhe a 2 (cartão).
  - [x] axe 0 (e2e) e Lighthouse ≥ 95 em acessibilidade, SEO e boas práticas (1,0 nas duas páginas e nos dois idiomas).
  - [x] Filtros testados: combinação, vazio, endereço inválido, teclado (unidade + e2e).
  - [x] Nota mostra regra e critérios; nenhum projeto mostra 0 ("sem nota" nos 6).
  - [x] Zero requisição a terceiros nas páginas do catálogo (e2e "mesma origem").
- Os 50 projetos são cobertos por teste funcional (fixture de 50 em `filters.test.ts`), não por medição de tempo de parede.
- Pendente da Duda (fora desta tarefa): T3.1 a T3.3 (critérios, frases, introdução e notas são texto dela).
- Verdict: PASS
