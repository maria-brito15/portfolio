# 002 Design system and shell, Review (revisão geral em contexto novo)
**Data:** 2026-11-22 · **Branch:** `rebuild/sdd` (HEAD `b0fe993`) · **`.status` lido:** `tasks:approved` (não `implementation:done`; revisão pedida pela Duda como revisão geral) · **Revisor:** Claude, sem ter visto a implementação sendo escrita.
**Critério:** `requirements.md` v1.6, `design.md` v2.4 e `tasks.md` v1.4, mais `AGENTS.md` e `.ai/steering/*`. Nada de preferência de estilo.
**Escopo da revisão e limites (leia antes dos veredictos):**
- Rodei `npm run verify` completo e os comandos de verificação de cada tarefa que rodam em Node (vitest, `git grep`, `checkDist`, `measureBundle`, `npm audit`, `build:prova`).
- **Não consegui rodar nada que abre o Chrome** (`playwright test`, `npm run prova`: e2e da casca, axe, Lighthouse, INP). O modo automático negou as duas tentativas. Esses itens ficam **PENDENTE (não reproduzido)**: o número citado é o que o `evidence.md` registra, não uma medição minha. O Verdict dessas linhas é `PENDENTE`, o que é uma terceira opção além de PASS e FAIL, e foi deliberado: não vou escrever PASS sem ter rodado.
- Havia outras revisões da mesma sessão (arquivos `review*.md` não rastreados de outras specs) mexendo no mesmo repositório. Uma inspeção minha de `dist/` feita no meio mostrou HTML de outro build; repeti `vite build` e `checkDist` depois e o resultado ficou consistente (rodapé com "React 19 · Vite 6 · TypeScript 6" no HTML e no cliente). Descartei essa observação; não é achado.
- Não editei código, não alterei `.status`, não promovi nada. `git status` ao fim: só arquivos `review*.md` não rastreados.

## Veredito geral
**A casca está implementada e passa em todo gate automatizável que consegui rodar** (`verify` exit 0: 129 arquivos, 1.671 testes, 124,8 s; suíte 61,9 s). **Não recomendo `implementation:done` ainda**, por três motivos:
1. **Um risco real de acessibilidade (WCAG 2.4.7, FR-017):** o anel de foco do seletor PT | EN provavelmente fica cortado ou invisível (G-01). O teste atual só lê o estilo computado e não enxerga isso.
2. **Medições de navegador não reproduzidas por mim** (e2e, axe, Lighthouse, INP): dependem de a Duda rodar `npm run prova`.
3. **Deriva entre a spec e o código** depois das mudanças recentes (DQ-027, mediana do INP, imagem da prova, `SiteShell`): código foi alterado antes da spec (G-08 a G-11).

## Resumo dos veredictos
| Itens | Resultado |
| --- | --- |
| Tarefas T0.1 a T6.1 (27) | 24 PASS, 0 FAIL, 3 com parte PENDENTE (T3.4 e2e `site`, T5.2 e2e da casca, T5.3 medição no Chrome) |
| FR-001 a FR-041 | 1 FAIL (FR-017, por leitura de CSS); PASS com ressalva em FR-002 e FR-007 (G-02); parte PENDENTE (só o e2e prova) em FR-012, 013, 016, 025/026 (CLS), 030 e 038; o resto PASS |
| NFR-001 a NFR-003 | NFR-002 PASS; NFR-001 PASS no tamanho e PENDENTE em LCP, CLS e INP; NFR-003 PENDENTE com o FAIL do FR-017 aberto |

---

## Evidência por tarefa
### T0.1 Spike do pré-render
```
Claim:     spike-002.md existe, tem as 6 respostas e o veredito
Command:   test -f .ai/sdd/specs/002-design-system-and-shell/spike-002.md; grep -c -E "^### [1-6]\)" spike-002.md; grep -n -E "^\*\*Viável|inviável" spike-002.md
Exit code: 0 ; 0 ; 0
Summary:   arquivo presente; 6 respostas; linha 61 "Viável com ressalva"
Verdict:   PASS
```
### T1.1 Tokens, matriz de contraste e regras de CSS
```
Claim:     contraste por matriz de pares e regras de CSS passam; nenhum degradê; nenhum hex fora de tokens.css (salvo isenções com dono)
Command:   npx vitest run src/styles/contrast.test.ts src/styles/styles.test.ts ; git grep -n -i "gradient(" -- src/styles
Exit code: 0 ; 1
Summary:   2 arquivos, 27 testes passam; nenhum `gradient(` em src/styles (a T3.4 zerou, melhor que o previsto no tasks)
Verdict:   PASS (ressalvas G-02: o teste cobre pares de tokens, não o uso no CSS; só detecta hex, não `rgba(`)
```
### T1.2 Só dois temas
```
Claim:     nenhuma referência aos 3 temas extras; `tema` oferece só dois
Command:   git grep -n -i -E "dracula|solarized|'amber'" -- src/data/themes.ts src/types.ts src/styles/tokens.css index.html ; npx vitest run src/data/themes.test.tsx
Exit code: 1 ; 0
Summary:   nenhuma ocorrência; 13 testes passam
Verdict:   PASS
```
### T1.3 Módulo de boot
```
Claim:     as 6 linhas de tema e as 9 de idioma passam; o script em vm decide igual às funções
Command:   npx vitest run src/boot/boot.test.ts src/hooks/useTheme.test.tsx
Exit code: 0
Summary:   2 arquivos, 44 testes passam (boot 39 + useTheme)
Verdict:   PASS
```
### T1.4 Fontes IBM Plex
```
Claim:     ≤ 2 famílias, ≤ 4 arquivos, swap, só do próprio site, licença presente, nenhum JetBrains
Command:   npx vitest run scripts/assets.test.ts ; git grep -n -i "jetbrains" -- src index.html public ; ls public/fonts
Exit code: 0 ; 1 ; 0
Summary:   assets.test passa (17 testes com headers.test); 3 WOFF2 + LICENSE-IBM-Plex.txt; sem referência ao JetBrains
Verdict:   PASS
```
### T1.5 Boot injetado e provedor de tema
```
Claim:     boot antes do CSS e síncrono; sem `data-theme` fixo no index.html; montar não grava `portfolio-theme`
Command:   npx vitest run scripts/seoPlugin.test.ts scripts/prerenderPlugin.test.ts ; git grep -n 'data-theme="dark"' -- index.html ; (src/boot e useTheme: ver T1.3)
Exit code: 0 ; 1
Summary:   23 testes passam; sem ocorrência no fonte; `dist/index.html` traz `<script id="boot">` na linha 12 e 1 stylesheet depois
Verdict:   PASS
```
### T2.1 Extrair o cálculo de `draft`
```
Claim:     routes.ts não importa dados da 008; 008 só tocada pela exceção
Command:   git grep -n -E "from '\./(now|uses)'|integrations/mode" -- src/data/routes.ts ; npx vitest run src/data/routes.test.ts src/data/personalRoutes.test.tsx src/data/personalDiscovery.test.tsx src/data/seo.test.ts ; git diff --stat main...HEAD -- netlify scripts/personalGuard.ts src/services src/data/personal .env.example
Exit code: 1 ; 0 ; 0
Summary:   sem import proibido; 96 testes passam (com legacyHashes); o diff da lista fechada tem 20 arquivos, todos de commits da spec 001 (nenhum da 002, conforme `git log` do evidence T6.1; não repeti a atribuição commit a commit)
Verdict:   PASS
```
### T2.2 Tabela de rotas estendida
```
Claim:     cada mensagem de erro do Data Model é provada por tabela quebrada; a tabela real passa
Command:   npx vitest run src/data/routes.test.ts src/content/schema/route.test.ts
Exit code: 0
Summary:   2 arquivos, 38 testes passam
Verdict:   PASS
```
### T2.3 `seo.ts` lê a tabela e emite `hreflang`
```
Claim:     hreflang recíproco; `pageMeta` sem textos; 404 sem hreflang
Command:   npx vitest run src/data/seo.test.ts ; grep -o '<link rel="alternate"[^>]*>' dist/projetos.html
Exit code: 0 ; 0
Summary:   testes passam; dist/projetos.html tem pt-BR (/projetos), en (/en/projects) e x-default (/projetos)
Verdict:   PASS
```
### T2.4 Roteador `/en/`
```
Claim:     /en/projects e /projetos abrem a mesma rota; /en/ = /en; apelidos antigos fora
Command:   npx vitest run src/data/routes.test.ts src/data/legacyHashes.test.tsx src/App.test.tsx
Exit code: 0
Summary:   passam (incluídos nos grupos de 96 e 393 testes acima)
Verdict:   PASS (ressalva T6.1: 4 testes da 008 tocados fora da lista da exceção; decisão da Duda ainda aberta, G-12)
```
### T2.5 Idioma pela URL
```
Claim:     idioma pelo endereço; montar sem clicar não grava; nenhum teste depende de `portfolio-lang` para escolher idioma
Command:   npx vitest run src/i18n src/hooks/useDocumentMeta.test.tsx src/App.test.tsx src/components/personal src/data/personalRoutes.test.tsx src/terminal ; git grep -n "setItem('portfolio-lang'" -- src
Exit code: 0 ; 0
Summary:   28 arquivos, 393 testes passam; `setItem('portfolio-lang'` só em testes de escolha explícita (LanguageContext.test)
Verdict:   PASS
```
### T2.6 Seletor PT | EN e faixa de idioma
```
Claim:     as 9 linhas da tabela, dispensa, sem roubar foco, bloqueado sem erro, paridade
Command:   npx vitest run src/components/shell/LanguageOffer.test.tsx src/components/shell/LanguageSwitch.test.tsx src/i18n
Exit code: 0
Summary:   5 arquivos, 53 testes passam
Verdict:   PASS (ressalvas G-01 foco do seletor; G-05 foco ao dispensar)
```
### T3.1 Faixa decorativa, rodapé e elenco
```
Claim:     rodapé com 4 seções, "sem cookies", um link; elenco = versão instalada; faixa com 5 cores sem texto
Command:   npx vitest run src/components/shell/Footer.test.tsx src/components/shell/DecorativeStripe.test.tsx ; grep -o 'Elenco</dt><dd>[^<]*' dist/index.html
Exit code: 0 ; 0
Summary:   passam; HTML gerado: "React 19 · Vite 6 · TypeScript 6"
Verdict:   PASS
```
### T3.2 Cabeçalho, botão de tema e menu
```
Claim:     botão com aria-expanded/aria-controls; foco ao abrir e ao fechar; ordem do DOM; botão de tema nomeia o destino
Command:   npx vitest run src/components/shell/Menu.test.tsx
Exit code: 0
Summary:   9 testes passam. O ponto de quebra de 1024 px está medido no evidence.md (cabe até 928 px PT e 888 px EN). O e2e de 44×44 px é da T5.2
Verdict:   PASS
```
### T3.3 `SiteShell` no `App`, variante sem casca
```
Claim:     nenhum <SiteShell fora do App; nenhum .next; 008 intocada fora da exceção
Command:   git grep -n "<SiteShell" -- src ; git ls-files src/components/shell | grep -c "\.next\." ; npx vitest run src/components/shell/SiteShell.test.tsx src/App.test.tsx
Exit code: 0 ; 0 (contagem 0) ; 0
Summary:   única ocorrência `src/App.tsx:76` (`<SiteShell bare={route?.bare}>`); 0 arquivos .next; SiteShell.test 23 testes passam
Verdict:   PASS (ressalva G-11: o design diz `SiteShell({ routeId?, children })` lendo `route.bare`; o código recebe a propriedade `bare`)
```
### T3.4 Remover a casca antiga
```
Claim:     nenhum resto da casca antiga, do workspace.css nem de degradê; testes de componentes e atalhos passam
Command:   git grep -n -E "WindowProvider|Taskbar|components/shell/(CommandBar|Sidebar|Window)" -- src ; git grep -n "workspace.css" -- src index.html ; git grep -n -i "gradient(" -- src/styles ; npx vitest run src/components src/data/shortcuts.test.ts ; npx playwright test e2e/site.e2e.ts
Exit code: 1 ; 1 ; 1 ; 0 ; não executado (negado)
Summary:   3 buscas sem achados; 22 arquivos, 286 testes passam. O e2e `site` não rodei; o evidence registra 50 de 51 na 1ª execução (falha em `/academico` desktop escuro, carga fria) e 2 repetições verdes
Verdict:   PASS nas buscas e no vitest; PENDENTE no e2e (não reproduzido; flaky não investigado, G-12)
```
### T3.5 Terminal fora do 1º acesso
```
Claim:     App.tsx não importa a sessão do terminal; entrada abaixo do orçamento
Command:   git grep -n "TerminalSession" -- src/App.tsx ; npx vitest run src/appImports.test.ts src/terminal ; npx vite build (saída do verify)
Exit code: 1 ; 0 ; 0
Summary:   sem ocorrência; testes passam; chunk de entrada hoje 304,18 kB, gzip 97,79 kB; TerminalPage em chunk próprio (52,4 kB)
Verdict:   PASS
```
### T3.6 Sugestões na 404
```
Claim:     sugestões reais, no máximo 3, links presentes; HTML estático com as 3 primeiras
Command:   npx vitest run src/data/suggestRoutes.test.ts src/pages/NotFound.test.tsx
Exit code: 0
Summary:   passam (grupo V-14: 5 arquivos, 24 testes)
Verdict:   PASS
```
### T3.7 Cabeçalhos de segurança e regras de 404
```
Claim:     4 cabeçalhos em for="/*" e as 3 regras na ordem; [functions] intocado
Command:   npx vitest run scripts/headers.test.ts ; git show 2f41212 -U0 -- netlify.toml | grep -c "functions"
Exit code: 0 ; 1 (contagem 0)
Summary:   7 testes passam; o commit da T3.7 não toca [functions]. Nota: `git diff main...HEAD -- netlify.toml` acha 1 linha com "functions", mas é um comentário removido pela spec 001 (commit 35e06e2), não o bloco
Verdict:   PASS
```
### T3.8 Estado nunca só por cor
```
Claim:     nenhuma regra de estado muda só a cor; o detector pega uma regra plantada
Command:   npx vitest run src/styles/state.test.ts
Exit code: 0
Summary:   4 testes passam (2 isenções com dono em services.css)
Verdict:   PASS
```
### T4.1 `entry-server` e montador
```
Claim:     cada rota × idioma gera HTML com <main>, um <h1>, casca, lang, hreflang recíproco, boot antes do CSS
Command:   npx vitest run scripts/prerender.test.ts
Exit code: 0
Summary:   121 testes passam (inclui "sem Suspense escondido" da T4.3)
Verdict:   PASS
```
### T4.2 Plugin de pré-render no `vite build`
```
Claim:     o dist real tem cada rota × idioma pré-renderizada; sem .prerender/ nem dist/.vite/ depois
Command:   npx vitest run scripts/seoPlugin.test.ts scripts/checkDist.test.ts scripts/prerenderPlugin.test.ts ; node scripts/checkDist.mjs dist ; ls -a | grep prerender ; ls -a dist | grep "^\.vite"
Exit code: 0 ; 0 ; 1 ; 1
Summary:   testes passam; `checkDist: OK (40 páginas)`; terminal.html com `data-shell="bare"`; nenhum chunk de dist/static cita entry-server/renderRoute
Verdict:   PASS
```
### T4.3 Hidratação no cliente
```
Claim:     hidratar o HTML de renderRoute não dá aviso; HTML de outra rota é detectado
Command:   npx vitest run src/mount.test.tsx src/App.test.tsx
Exit code: 0
Summary:   passam. Não verificado: "o `vite dev` continua abrindo o site" (o evidence admite; o caminho createRoot tem teste, o servidor de dev não foi aberto)
Verdict:   PASS (critério `vite dev` sem prova, G-12)
```
### T5.1 Rota `/_prova` e `build:prova`
```
Claim:     dist/ sem _prova; dist-prova/ com a rota; as duas configurações só diferem no previsto
Command:   npx vitest run src/data/provaRoute.test.ts scripts/buildConfig.test.ts scripts/prova.test.ts scripts/checkDist.test.ts ; npm run build:prova ; node scripts/checkDist.mjs dist-prova ; node scripts/checkDist.mjs dist ; grep -rl "_prova" dist
Exit code: 0 ; 0 ; 0 ; 0 ; 1
Summary:   testes passam; dist-prova 42 páginas; dist 40 páginas e nenhuma ocorrência de `_prova`
Verdict:   PASS
```
### T5.2 Servidor de teste e e2e da casca
```
Claim:     o servidor imita a Netlify; o e2e da casca passa nos 2 temas × 2 idiomas
Command:   npx vitest run scripts/serveDist.test.ts ; npx playwright test e2e/shell.e2e.ts --project=shell
Exit code: 0 ; não executado (negado)
Summary:   serveDist.test passa (10). O e2e: o evidence registra 42 de 42 em 2026-11-19 (2ª execução, após 2 correções); não reproduzi. Ver G-01: o e2e de foco confere `outlineStyle`/`outlineWidth` computados, não visibilidade
Verdict:   PASS (servidor); PENDENTE (e2e)
```
### T5.3 Medição de tamanho, desempenho e acessibilidade
```
Claim:     JS e CSS da /_prova cabem nas metas; audit limpo; ferramentas de medição testadas
Command:   node scripts/measureBundle.mjs dist-prova ; npm audit --omit=dev ; npx vitest run scripts/measureBundle.test.ts scripts/measureTools.test.ts
Exit code: 0 ; 0 ; 0
Summary:   JS 98,4 KB gzip (2 arquivos) e CSS 13,6 KB gzip (1 arquivo), metas 100 e 20; 0 vulnerabilidades; 13 testes passam
Verdict:   PASS (margem do JS: 1,6 KB)
```
```
Claim:     axe 0 violações; Lighthouse (LCP, CLS, notas) e INP dentro das metas
Command:   npm run prova
Exit code: não executado (negado pelo modo automático: abre o Chrome)
Summary:   evidence.md registra: e2e 50 passed, axe 0, Lighthouse 13.6.0 LCP 1,06 a 1,07 s, CLS 0,000, acessibilidade 1,00, boas práticas 0,96, INP lab 104 ms (pt) e 88 ms (en). Não reproduzido
Verdict:   PENDENTE (spec fix needed: design.md TD-019, o método de INP mudou, G-08)
```
### T6.1 Aceite final
```
Claim:     o gate passa dentro do orçamento; publicado sem /_prova; peças antigas, temas extras, .github e src.zip fora
Command:   npm run verify ; node scripts/checkDist.mjs dist ; git ls-files .github src.zip ; git grep -n -E "WindowProvider|Taskbar|components/shell/(CommandBar|Sidebar|Window)" -- src
Exit code: 0 ; 0 ; 0 (vazio) ; 1
Summary:   verify OK em 124,8 s (formatação 8,2; lint 23,9; tipos 20,6; testes 61,9 com 129 arquivos e 1.671 testes; geração 10,3); orçamentos 180 s e 90 s cumpridos nesta execução (a máquina estava dividida com outras revisões; o evidence registra 114, 90 e 90 s nas 3 repetições de 2026-11-19)
Verdict:   PASS
```

---

## Evidência por FR
Comandos agrupados: **A** = `npx vitest run src/styles/contrast.test.ts src/styles/styles.test.ts`; **B** = `npx vitest run src/boot/boot.test.ts src/hooks/useTheme.test.tsx`; **C** = `npx vitest run src/data/routes.test.ts src/content/schema/route.test.ts`; **D** = `npx vitest run src/components/shell/SiteShell.test.tsx`; **E** = `npx vitest run src/components/shell/Menu.test.tsx`; **F** = `npx vitest run src/components/shell/LanguageOffer.test.tsx src/components/shell/LanguageSwitch.test.tsx src/i18n`; **G** = `npx vitest run scripts/prerender.test.ts`; **H** = `npm run verify`. Todos com exit 0 nesta revisão.

### FR-001 Fonte única de tokens
```
Claim:     toda cor, família, escala, espaço, raio e duração vêm de tokens.css
Command:   npx vitest run src/styles/contrast.test.ts src/styles/styles.test.ts
Exit code: 0
Summary:   27 testes passam; `git grep -E "#[0-9a-fA-F]{6}\b"` fora de tokens.css e de testes: 0 linhas (as isenções com dono são de 3 dígitos e ficam em resume.css e services.css)
Verdict:   PASS
```
### FR-002 Dois temas, sem degradê, sem cor literal fora dos tokens
```
Claim:     exatamente claro e escuro; sem degradê; sem valor literal de cor fora dos tokens
Command:   npx vitest run src/data/themes.test.tsx ; git grep -n -i "gradient(" -- src/styles ; git grep -n -E "rgba?\(" -- 'src/styles/*.css' ':!src/styles/tokens.css'
Exit code: 0 ; 1 ; 0
Summary:   2 temas; nenhum degradê; **8 linhas com `rgba(...)` em services.css** (lightbox) e 7 linhas com hex isentas em resume.css (impressão). O teste `styles.test.ts` só detecta hex (`HEX = /#[0-9a-fA-F]{3,8}\b/g`), então o `rgba(` literal escapa
Verdict:   PASS com ressalva (G-02)
```
### FR-003 a FR-006 Tema (1ª visita, escolha, antes do 1º desenho, armazenamento bloqueado)
```
Claim:     as 6 linhas de resolução; boot síncrono antes do CSS; grava só a escolha; bloqueado sem erro
Command:   npx vitest run src/boot/boot.test.ts src/hooks/useTheme.test.tsx
Exit code: 0
Summary:   44 testes passam; `dist/index.html`: boot na linha 12, antes do stylesheet
Verdict:   PASS
```
### FR-007 Contraste
```
Claim:     4,5:1 texto, 3:1 componentes, nos dois temas, com teste que falha
Command:   npx vitest run src/styles/contrast.test.ts src/styles/styles.test.ts
Exit code: 0
Summary:   passam. Limite: a matriz testa pares de tokens. Cálculo meu: a borda do botão secundário (`.btn-o`, `--border` = `--divider`) tem 1,33:1 no claro e 1,39:1 no escuro contra o fundo, token que o design declara "só decoração"; o texto do botão tem 16:1
Verdict:   PASS com ressalva (G-02)
```
### FR-008 Casca
```
Claim:     skip link, 1 header, 1 nav, 1 main, 1 footer em toda rota fora do terminal
Command:   npx vitest run src/components/shell/SiteShell.test.tsx
Exit code: 0
Summary:   23 testes passam (16 rotas)
Verdict:   PASS
```
### FR-009 a FR-011 Tabela única, rota fora do menu, texto nos dois idiomas
```
Claim:     schema e tabela válidos; mensagens de erro provadas; Localized completo
Command:   npx vitest run src/data/routes.test.ts src/content/schema/route.test.ts
Exit code: 0
Summary:   38 testes passam
Verdict:   PASS
```
### FR-012 Sem rolagem horizontal (360 a 1920 px)
```
Claim:     sem rolagem horizontal em 360, 1023, 1024 e 1920 px
Command:   npx playwright test e2e/shell.e2e.ts --project=shell
Exit code: não executado (negado)
Summary:   evidence.md: passa (após corrigir `max-width` da figura). O teste mede `scrollWidth - clientWidth` do `<html>` e só em `/_prova`; a leitura do CSS não mostra risco
Verdict:   PENDENTE (cobertura limitada à /_prova, G-06)
```
### FR-013 e FR-014 Menu em tela estreita, foco
```
Claim:     botão único abre e fecha; foco ao abrir e de volta ao botão
Command:   npx vitest run src/components/shell/Menu.test.tsx
Exit code: 0
Summary:   9 testes passam (aria-expanded, foco, Esc). O ponto de quebra de 1024 px e o 44×44 px dependem do e2e (vitest roda `css: false`)
Verdict:   PASS (unidade); PENDENTE (quebra em 1023/1024 px no navegador)
```
### FR-015 Alcance por teclado
```
Claim:     todo controle da casca é link ou botão nativo
Command:   npx vitest run src/components/shell/SiteShell.test.tsx src/components/shell/Menu.test.tsx
Exit code: 0
Summary:   passam; Header/Menu/ThemeToggle/LanguageSwitch/LanguageOffer usam só `a` e `button`, sem `tabindex` positivo
Verdict:   PASS
```
### FR-016 Ordem do foco
```
Claim:     sequência real de Tab = sequência do FR-016; faixa de idioma logo depois do skip link
Command:   npx vitest run src/components/shell/SiteShell.test.tsx (ordem do DOM) ; npx playwright test e2e/shell.e2e.ts --project=shell (sequência real)
Exit code: 0 ; não executado (negado)
Summary:   ordem do DOM e posição da faixa passam em unidade; a sequência real de Tab está só no e2e (evidence: passa; a asserção usa o nome acessível do botão de tema, atualizado em 4adbd6b)
Verdict:   PASS (DOM); PENDENTE (Tab real)
```
### FR-017 Foco visível ≥ 3:1
```
Claim:     todo controle focado tem indicador com contraste ≥ 3:1 contra o fundo adjacente
Command:   git grep -n "focus" -- src/styles/shell.css src/styles/base.css ; leitura de `.lang-switch` (shell.css:199-204) ; npx playwright test e2e/shell.e2e.ts (não executado)
Exit code: 0 ; n/a ; não executado
Summary:   a regra global é `outline: 3px solid var(--accent); outline-offset: 3px` (base.css:38-42). O `.lang-switch` tem `overflow: hidden` e os links preenchem o contêiner: o anel fica fora da caixa do link e é cortado pelo contêiner; no lado interno, o anel de acento cai sobre o fundo de acento do idioma atual (1,00:1). Nenhum `outline-offset` ou `overflow` próprio trata isso. O e2e só confere `outlineStyle` != none e `outlineWidth` ≥ 2 px (e2e/shell.e2e.ts:89-97), que passa com anel cortado. Conclusão por leitura de CSS, não vista em navegador
Verdict:   FAIL (suspeita forte, confirmar com captura de tela). Spec fix needed: design.md TD-004 e Verification Strategy V-07 ("anel de foco visível" precisa de uma checagem de visibilidade, não do estilo computado)
```
### FR-018 Movimento reduzido
```
Claim:     sob prefers-reduced-motion, toda transition e animation é neutralizada
Command:   npx vitest run src/styles/styles.test.ts
Exit code: 0
Summary:   passa; base.css:26 zera durações com `!important` para todo elemento
Verdict:   PASS
```
### FR-019 a FR-023 Idiomas, endereço, troca, gravação, `lang`
```
Claim:     PT na raiz e EN sob /en/; troca leva à mesma página; grava só na escolha; lang acompanha
Command:   npx vitest run src/i18n src/hooks/useDocumentMeta.test.tsx src/App.test.tsx ; grep -o '<html[^>]*>' dist/index.html dist/en.html dist/terminal.html dist/404.html
Exit code: 0 ; 0
Summary:   passam; html lang="pt-BR" (index, terminal, 404) e "en" (en.html)
Verdict:   PASS
```
### FR-024 hreflang
```
Claim:     3 alternates recíprocos por página (404 e /_prova sem)
Command:   npx vitest run src/data/seo.test.ts scripts/prerender.test.ts ; node scripts/checkDist.mjs dist
Exit code: 0 ; 0
Summary:   passam; `checkDist: OK (40 páginas)`
Verdict:   PASS
```
### FR-025, FR-026, FR-034, FR-035 Faixa de idioma
```
Claim:     faixa só nos casos da tabela; dispensa grava; não rouba foco; não desloca
Command:   npx vitest run src/components/shell/LanguageOffer.test.tsx src/boot/boot.test.ts
Exit code: 0
Summary:   passam (53 e 39 testes). O CLS 0 e o espaço reservado no 1º desenho dependem do e2e e do Lighthouse (PENDENTE). Lacuna: ao dispensar, o botão focado sai do DOM e o foco cai no `body` (G-05)
Verdict:   PASS (regra e unidade); PENDENTE (CLS no navegador)
```
### FR-027 404
```
Claim:     404 por idioma, com links para a home e o menu; status HTTP 404
Command:   npx vitest run scripts/headers.test.ts scripts/serveDist.test.ts src/pages/NotFound.test.tsx
Exit code: 0
Summary:   passam; as 3 regras do netlify.toml estão na ordem do design; `dist/404.html` e `dist/en/404.html` existem. O status 404 real só se confirma no deploy (R-008, spec 010)
Verdict:   PASS (arquivo e emulação); não verificável aqui (Netlify real, G-13)
```
### FR-028 Conteúdo sem JavaScript
```
Claim:     o HTML de cada rota × idioma já traz casca e conteúdo dentro do <main>, sem blocos escondidos de Suspense
Command:   npx vitest run scripts/prerender.test.ts ; node scripts/checkDist.mjs dist
Exit code: 0 ; 0
Summary:   121 testes passam; 40 páginas conferidas; nenhuma com `template B:`, `$RC(` ou `<!--$?-->`
Verdict:   PASS
```
### FR-029 Fontes
```
Claim:     fontes do próprio site, ≤ 2 famílias, ≤ 4 arquivos, swap, crítica pré-carregada
Command:   npx vitest run scripts/assets.test.ts ; grep -c 'rel="preload"' dist/index.html
Exit code: 0 ; 0
Summary:   passam; 3 preloads de fonte no HTML. O LCP real com as fontes é da medição (PENDENTE)
Verdict:   PASS
```
### FR-030 Sem requisição a terceiros
```
Claim:     nenhuma origem externa no carregamento
Command:   git grep -n -E "https?://" -- index.html src/styles ; npx playwright test e2e/shell.e2e.ts (não executado)
Exit code: 1 ; não executado
Summary:   nenhuma URL externa em index.html nem em CSS; a prova de rede (`page.on('request')`) é do e2e, que não reproduzi
Verdict:   PASS (estático); PENDENTE (rede)
```
### FR-031 Cabeçalhos de segurança
```
Claim:     os 4 cabeçalhos em for="/*"; teste falha se faltar
Command:   npx vitest run scripts/headers.test.ts
Exit code: 0
Summary:   7 testes passam
Verdict:   PASS
```
### FR-032 Remoção do código antigo
```
Claim:     peças antigas, 3 temas extras e workspace.css fora do código
Command:   git grep -n -E "WindowProvider|Taskbar|components/shell/(CommandBar|Sidebar|Window)" -- src ; git grep -n "workspace.css" -- src index.html ; git grep -n -i -E "dracula|solarized|'amber'" -- src/data/themes.ts src/types.ts src/styles/tokens.css index.html
Exit code: 1 ; 1 ; 1
Summary:   limpo nas 3 buscas
Verdict:   PASS
```
### FR-033 Terminal e CI (Won't)
```
Claim:     terminal e CI não tratados nesta spec
Command:   git ls-files .github
Exit code: 0 (vazio)
Summary:   sem `.github`; o conteúdo do terminal é da 009
Verdict:   PASS
```
### FR-036 e FR-037 Rodapé de créditos e elenco de uma fonte
```
Claim:     rodapé com as 4 seções, "sem cookies" e 1 link; elenco = versão instalada
Command:   npx vitest run src/components/shell/Footer.test.tsx ; grep -o '<footer.*</footer>' dist/index.html
Exit code: 0 ; 0
Summary:   passam; HTML: título, "DIRECTED BY Duda", Roteiro e código, Elenco "React 19 · Vite 6 · TypeScript 6", Filmado em "Belo Horizonte, MG", Fim "sem cookies" e um link "Voltar ao início"
Verdict:   PASS
```
### FR-038 Faixa decorativa
```
Claim:     5 cores por tokens, aria-hidden, sem texto, sem foco
Command:   npx vitest run src/components/shell/DecorativeStripe.test.tsx src/styles/contrast.test.ts
Exit code: 0
Summary:   passam; `--deco-1..5` nos dois temas. A altura de 6 px e o desenho dependem do navegador
Verdict:   PASS
```
### FR-039 Sugestões na 404
```
Claim:     até 3 rotas do menu, links mantidos, sem "cd /curriculos"
Command:   npx vitest run src/data/suggestRoutes.test.ts src/pages/NotFound.test.tsx
Exit code: 0
Summary:   10 testes passam
Verdict:   PASS
```
### FR-040 Estado nunca só por cor
```
Claim:     página atual, idioma atual e botões ligados ganham peso e sublinhado; teste falha se só a cor mudar
Command:   npx vitest run src/styles/state.test.ts
Exit code: 0
Summary:   4 testes passam (2 isenções com dono em services.css)
Verdict:   PASS
```
### FR-041 Variante sem casca
```
Claim:     rota bare só com faixa e main; sem faixa de idioma; data-shell="bare" só no terminal
Command:   npx vitest run src/components/shell/SiteShell.test.tsx scripts/prerender.test.ts ; grep -o '<html[^>]*>' dist/terminal.html
Exit code: 0 ; 0
Summary:   passam; `<html lang="pt-BR" data-shell="bare">`; a paleta e o `?` não montam no terminal (Overlays.test)
Verdict:   PASS
```

## Evidência por NFR
### NFR-001 Performance
```
Claim:     JS ≤ 100 KB e CSS ≤ 20 KB (gzip) na /_prova; LCP ≤ 2,5 s, CLS ≤ 0,1, INP ≤ 200 ms; ≤ 2 famílias e ≤ 4 arquivos de fonte
Command:   node scripts/measureBundle.mjs dist-prova ; npm run prova (não executado)
Exit code: 0 ; não executado
Summary:   medi JS 98,4 KB gzip e CSS 13,6 KB gzip nos dois idiomas (margem do JS: 1,6 KB; o chunk de entrada sozinho tem 97,79 KB; KB = 1000 bytes). LCP, CLS e INP: só o que o evidence.md registra (LCP 1,06 s, CLS 0, INP 88 a 104 ms), não reproduzido
Verdict:   PASS (tamanho, medido por mim); PENDENTE (LCP, CLS, INP). Spec fix needed: design.md TD-019 (INP, G-08)
```
### NFR-002 Segurança
```
Claim:     os 4 cabeçalhos presentes; nenhum script externo; npm audit de produção limpo
Command:   npx vitest run scripts/headers.test.ts ; git grep -n -E "https?://" -- index.html ; npm audit --omit=dev
Exit code: 0 ; 1 ; 0
Summary:   7 testes; sem URL externa no template; 0 vulnerabilidades
Verdict:   PASS
```
### NFR-003 Acessibilidade
```
Claim:     WCAG 2.1 AA: contraste, teclado, foco visível, lang, marcos, movimento; alvos ≥ 44×44; axe 0 violações nos 2 temas × 2 idiomas
Command:   npx vitest run src/styles/contrast.test.ts src/components/shell/SiteShell.test.tsx ; npx playwright test e2e/prova.e2e.ts --project=shell (não executado)
Exit code: 0 ; não executado
Summary:   unidade passa (contraste de tokens, marcos, `lang`). Axe 0 e 44×44 px: só o evidence.md (50 e2e, axe 0 em 1280 e 390 px). O axe roda só na /_prova, com o painel do menu fechado em 390 px e sem a faixa de idioma visível; FR-017 tem a suspeita G-01
Verdict:   PENDENTE; com 1 FAIL aberto (FR-017). Spec fix needed: design.md TD-004 e TD-019 (G-01, G-07)
```

---

## Cobertura (US → FR → TD → T → evidência)
| US | FR | TD | Tarefas | Evidência (esta revisão) |
| --- | --- | --- | --- | --- |
| US-001 Escanear rápido | FR-008, 009, 010, 011, 012, 013, 027, 028, 029, 030, 031, 032, 036, 037, 038, 039, 041 | TD-006, 008, 010, 014, 015, 016, 017, 018, 020, 021, 022, 024, 025 | T0.1, T1.4, T2.1 a T2.4, T3.1 a T3.7, T4.1 a T4.3, T5.1 a T5.3 | AC1 (2 interações): `routes.test.ts` PASS. AC2 (rotas de menu): PASS (já `menu: true`). **AC3 (sem rolagem horizontal "em nenhuma página"): só a /_prova, PENDENTE, G-06** |
| US-002 Escolher o tema | FR-001 a FR-006 | TD-001 a TD-005, TD-011 | T1.1, T1.2, T1.3, T1.5 | boot + useTheme 44 testes PASS; "sem flash" confere no HTML (boot antes do CSS); flash real no navegador não visto |
| US-003 Trocar o idioma | FR-019 a FR-026, FR-034, FR-035 | TD-007, TD-012, TD-013, TD-014 | T2.2 a T2.6, T4.1, T4.2 | testes 53 + 393 PASS; `hreflang` no `dist` PASS; CLS com a faixa PENDENTE; G-05 |
| US-004 Teclado e leitor de tela | FR-007, 008, 014 a 018, 040 | TD-003, TD-004, TD-010, TD-023 | T1.1, T3.2, T3.3, T3.8, T5.2, T5.3 | AC1 skip link, AC4 marcos: PASS (23 testes). AC2 foco ≥ 3:1: **FAIL suspeito (G-01)**. AC3 ordem do foco: DOM PASS, Tab real PENDENTE |
| (transversais) | NFR-001, 002, 003 | TD-009, 015, 019 | T3.5, T3.7, T5.1 a T5.3, T6.1 | ver blocos de NFR |

Todo FR e NFR tem tarefa e teste nomeados na tabela Coverage do `tasks.md`; não achei FR sem tarefa. FR-033 é Won't e só é conferido.

---

## Gaps
Só lacunas encontradas. Nenhum requisito novo é proposto. Todo FAIL aponta o documento da spec a corrigir.

| ID | Gravidade | Lacuna | Onde | Spec fix needed |
| --- | --- | --- | --- | --- |
| G-01 | Alta | **Foco do seletor PT \| EN provavelmente invisível.** `.lang-switch` tem `overflow: hidden` (shell.css:199-204) e o anel global é `outline: 3px solid var(--accent); outline-offset: 3px` (base.css:38-42), desenhado fora da caixa do link, logo cortado pelo contêiner; do lado interno o anel de acento cai sobre o fundo de acento do idioma atual (1,00:1). O e2e atual só lê o estilo computado (e2e/shell.e2e.ts:89-97). Concluído por leitura de CSS; **não visto em navegador** | FR-017, US-004 AC2, NFR-003 | design.md TD-004 e V-07: a checagem de "anel de foco visível" precisa provar visibilidade (captura ou medição), não só `outline-width`. O conserto de código fica fora desta revisão |
| G-02 | Média | **Contraste e cor literal só são provados nos tokens, não no uso.** (a) `.btn-o` (botão secundário da /_prova e item da sequência do FR-016) usa borda `--border` = `--divider` (1,33:1 claro, 1,39:1 escuro), token "só decoração" no design; o texto do botão tem contraste alto, mas o FR-007 pede 3:1 para componentes. (b) `.btn` usa `--warn` como fundo, não acento/`--on-accent` do "botão primário" do design. (c) `styles.test.ts` só detecta hex; há 8 linhas com `rgba(...)` em services.css, contra o FR-002 ("sem valor literal de cor fora dos tokens"). (a) e (b) são CSS legado de base.css; (c) tem dono (Serviços) | FR-002, FR-007 | requirements.md FR-007 e design.md TD-003/TD-017: dizer se botão com rótulo precisa de borda 3:1 e se o teste cobre o uso no CSS ou só os pares; ampliar a lista de isenções com dono para `rgba(` |
| G-03 | Baixa | **Nome acessível do botão de tema antes da hidratação (e sem JavaScript).** O `aria-label` vem de `DEFAULT_THEME` (claro, então "escuro"), mas o texto visível é escolhido por CSS a partir de `data-theme`: com o sistema escuro, o texto visível diz "claro" e o nome diz "escuro" até a hidratação, e para sempre sem JavaScript (botão inerte). O design v2.4 diz que "nada do markup depende dele além do texto escondido por CSS", o que deixou de ser verdade (o `aria-label` depende). Observação à parte, fora de requisito: `aria-pressed` e nome que muda juntos dizem o estado duas vezes a leitores de tela | FR-040, NFR-003 (WCAG 2.5.3 na janela pré-hidratação) | design.md TD-010 (Seletor de tema) e a linha 4 de "Divergências": registrar que a divergência pré-hidratação é aceita, ou decidir outra forma |
| G-04 | Baixa | **Efeitos não tratados por requisito:** o botão de tema aparece e não faz nada sem JavaScript | FR-028, US-004 | requirements.md FAQ ("JavaScript desligado") só cita o menu; incluir o tema |
| G-05 | Média | **Foco perdido ao dispensar a faixa de idioma.** `dismiss()` remove a faixa com o botão focado e não move o foco (cai no `body`). O FR-035 só cobre o aparecimento ("não rouba o foco") | FR-034, FR-035, US-004 (WCAG 2.4.3) | requirements.md FR-034/FR-035 e design.md TD-012: definir para onde o foco vai ao dispensar |
| G-06 | Baixa | **"Nenhuma página tem rolagem horizontal" (US-001 AC3) só é medida na /_prova.** 404, terminal e as páginas ainda não migradas não são medidas em 360 e 1920 px | US-001 AC3, FR-012 | requirements.md US-001 AC3 (restringir à casca na /_prova) ou tasks.md T5.2 (ampliar) |
| G-07 | Média | **Estados fora da cobertura de axe.** O axe roda só na /_prova, com o painel do menu fechado em 390 px (não é varrido), sem a faixa de idioma visível (o `locale` do teste sempre coincide com a página) e sem a 404 nem as sobreposições (paleta, atalhos). O Lighthouse cobre a faixa na página PT, uma vez | NFR-003 (o texto literal diz "na página de prova", e está cumprido) | design.md TD-019 e tasks.md T5.3: dizer se o painel aberto e a faixa visível entram na varredura |
| G-08 | Média | **Método de INP mudou depois de falhas e a spec não acompanhou.** TD-019 diz "o maior `duration` do script" (uma execução); o `inpRun.mjs` passou a usar a **mediana de 3** (f3f5a33) depois de medições de 128 a 560 ms com carga paralela (evidence). Registro honesto no evidence, nenhuma atualização no design/tasks. A margem é grande (88 a 104 ms contra 200 ms), mas o método agora esconde o pior caso | NFR-001 | design.md TD-019 e tasks.md T5.3: atualizar o método e justificar a mediana |
| G-09 | Baixa | **Mudanças de T5.3 sem registro no evidence.md:** (a) a imagem da /_prova trocou de `og-image.png` (declarada 1200×630) para `favicon-48.png` 48×48 (309a432); o motivo ("dimensões reais") só está na mensagem do commit, e a troca muda o que o LCP e o CLS medidos representam; (b) o commit 87d8c03 (Plex Sans na casca, cor do `.btn-o`, cor do idioma atual) e o DQ-027 não aparecem em evidence.md; (c) boas práticas do Lighthouse 0,96, com margem de 0,01 sobre o piso 0,95 e sem a causa registrada | NFR-001, NFR-003, conventions (evidência) | evidence.md, T5.3 |
| G-10 | Média | **Processo: código antes da spec.** O DQ-027 mudou o `aria-label` em 4adbd6b e a spec só foi corrigida em b0fe993 (design v2.4, tasks v1.4). AGENTS.md, regra 3: "A resposta volta para a spec antes do código". Design v2.4 e tasks v1.4 seguem sem aprovação própria registrada (`.status` continua `tasks:approved`; o INDEX ainda diz "v1.1") | AGENTS.md, regras 3 e 4 | a Duda confirma as versões 2.4 e 1.4 |
| G-11 | Baixa | **Deriva de texto na spec.** (a) design.md Interface Contract e TD-024: `SiteShell({ routeId?, children })` lê `route.bare`; o código é `SiteShell({ bare?, children })` e o `App` passa `bare={route?.bare}` (registrado só no evidence T3.3). (b) tasks.md abre com "design.md v2.2", o design está na v2.4. (c) design.md linha 14 ("Nada aqui foi aprovado") e linha 386 ("este documento é `design:draft`") contradizem o `.status`. (d) DQ-003 aparece "aberta" no design e no Readiness do tasks, mas a T1.4 a fechou | FR-008, FR-041 | design.md Interface Contract, TD-024, Executive Summary, "Confirm before building", DQ-003; tasks.md cabeçalho e Readiness Check |
| G-12 | Baixa | **Critérios sem prova ou em aberto:** (a) T4.3 "o `vite dev` continua abrindo o site" nunca foi verificado (o evidence admite); (b) T3.4: uma falha intermitente do e2e `site` (`/academico`, desktop, escuro) registrada como flaky de tempo, sem causa; (c) T6.1: 4 testes da 008 tocados na T2.4 fora da lista da exceção (`foundation`, `hub`, `pages`, `qa`), com a decisão da Duda ainda aberta; (d) `it.todo` em `src/content/__migration__/equivalence.test.ts` (spec 003) contraria "Nenhum teste pode ser pulado (`skip`/`todo`)" do Verification Strategy | T3.4, T4.3, T6.1, V-V | evidence.md; a decisão (c) é da Duda; design.md Verification Strategy (a frase vale para a suíte inteira ou só para esta spec) |
| G-13 | Info | **Não verificável nesta spec:** o status 404 real da Netlify e o `/en/` → `/en` 301 (R-008, DQ-025) só se confirmam no deploy, spec 010. Hoje há prova do arquivo `netlify.toml` e do `serveDist`, que é uma emulação | FR-027 | nenhum (já é dito no design) |
| G-14 | Info | **Margem curta do JavaScript:** 98,4 KB de 100 KB (1,6 KB). Qualquer crescimento nas specs 003 a 009 reprova o NFR-001. Não é violação | NFR-001 | nenhum; a regra "não editar a meta em silêncio" já existe |

## O que a Duda precisa rodar (eu não consegui)
```
npm run prova
```
Cobre e2e da casca, axe, Lighthouse e INP. Antes dos veredictos PENDENTE virarem PASS, confira também, em um navegador, o foco do PT | EN com Tab nos dois temas (G-01).
