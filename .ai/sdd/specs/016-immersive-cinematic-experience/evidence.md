# Evidências da 016

**Data:** 2026-12-11 · **Ambiente:** Linux (Fedora), Node 24, Chrome do sistema via Playwright · **Branch:** `main`, sem commit, sem push, sem deploy (pedido da Duda).

Comandos rodados na raiz do repositório. O ESLint e o Prettier acusam, desde a linha de base, só `.github/modernize/.runtime/agent-hooks/guardModernizeDelegation.mjs`, um arquivo local ignorado pelo git e que não é do projeto. Ele não foi tocado. O ESLint roda com `--ignore-pattern '.github/modernize/**'`; o Prettier roda sem filtro e lista só esse arquivo.

## T0.1 Linha de base e auditoria
- **Claim:** a linha de base foi medida antes de qualquer mudança, e a auditoria por rota está em `audit.md`.
- **Command:** `npx tsc --noEmit`; `npx vitest run`; `npx eslint . --max-warnings 0`; `npx prettier --check .`; capturas de 21 rotas em 1440 e 390 px, nos dois temas.
- **Exit code:** tsc 0; vitest 0; eslint 1 e prettier 1, só pelo arquivo local citado acima.
- **Summary:** 172 arquivos e 2114 testes passando; 0 erro de console; nenhuma rolagem horizontal. As capturas reduzidas estão em `baseline/`.
- **Verdict:** PASS.

## T1.1 Tokens
- **Claim:** escala de tipo, larguras, respiro, camadas, proporções, movimento e papéis semânticos vivem só em `tokens.css`, sem cor nova.
- **Command:** `npx vitest run src/styles` (inclui `layout.test.ts`, novo, e `contrast.test.ts`).
- **Exit code:** 0.
- **Summary:** `layout.test.ts` tem 18 testes: escala de tipo completa, corpo com 1rem, títulos com `clamp`, larguras em ordem, movimento ≤ 400 ms, deslocamento de -4px, z-index em ordem e papéis que só apontam para variáveis da paleta da 015. A matriz de contraste não mudou.
- **Verdict:** PASS.

## T1.2 `layout.css`, cabeçalhos de página e de seção, limpeza de CSS morto
- **Claim:** as larguras e os cabeçalhos das páginas vêm de uma fonte só, e o CSS sem consumidor saiu.
- **Command:** `npx vitest run src/components/ui` (`heads.test.tsx`); varredura de classes sem consumidor (script de rascunho que só apaga uma regra quando todos os seletores dela citam uma classe ausente de `src/**/*.ts(x)` e do `index.html`, protegendo as classes montadas em tempo de execução: `deco-N`, `chip--*`, `stitle--*`, `cols-N`, `col-*`); depois, a suíte completa e a matriz de capturas.
- **Exit code:** 0.
- **Summary:** foram removidas 117 regras de `sections.css` (sobre, habilidades, cartões antigos, evolução, extras), 18 de `responsive.css` (algumas só em parte da lista de seletores), 17 de `resume.css` (`doc-kv`, `doc-row`, `doc-group`, `sk-all`) e os seletores `#lightbox`/`#lb-*` de `services.css` (o componente usa `.lb-*`). O CSS foi de 5907 para 5877 linhas, já somando o `layout.css` novo, as composições novas e os comentários.
- **Verdict:** PASS.

## T2.1 Cabeçalho fixo e menu
- **Claim:** o cabeçalho fica fixo (`sticky`), abaixo da faixa de idioma quando ela aparece, e o menu do celular abre como painel.
- **Command:** `npx playwright test --project=shell` (e2e do shell: alvos de 44 px, `data-open` do menu, foco no primeiro link); inspeção pelo navegador em 360, 800 e 1440 px.
- **Exit code:** 0.
- **Summary:** a QA achou um defeito: com ≤ 720 px, `html` e `body` tinham `overflow-x: hidden`, o que transformava o `body` num contêiner de rolagem e descia o cabeçalho 56 px por cima do conteúdo. A correção foi trocar por `overflow-x: clip` (`base.css`, `responsive.css`). Agora o cabeçalho fica em `top = 59px` (faixa de 56 + filete de 3) nas três larguras, e o menu abre com `data-open="true"` e 5 links.
- **Verdict:** PASS.

## T2.2 Rodapé e transição de página
- **Claim:** o rodapé virou créditos finais, ainda com UM link (contrato da 002 e do `Footer.test`), e a entrada de página só acontece em navegação pelo cliente.
- **Command:** `npx vitest run src/router.test.tsx src/components`; Playwright com `reducedMotion: 'reduce'`.
- **Exit code:** 0.
- **Summary:** `data-nav` só aparece depois da primeira navegação no cliente (a primeira carga não anima: LCP e CLS protegidos). Com movimento reduzido, a duração computada da animação é `1e-06s` e o pôster não se move no hover (`transform: none`).
- **Verdict:** PASS.

## T3.1 a T3.3 Pôster, catálogo e detalhe
- **Claim:** o cartaz tem composição por tom, o cartão sem nota mostra o texto "sem nota" sem estrelas vazias, os filtros marcados mudam a forma e não só a cor, e o detalhe tem fundo, ficha fixa, linha do tempo e lightbox.
- **Command:** `npx vitest run src/pages/Projects.test.tsx src/pages/ProjectDetail.test.tsx src/styles/state.test.ts`; script de estados no Playwright.
- **Exit code:** 0.
- **Summary:** com o filtro TypeScript, a URL fica `?stack=typescript` e há 1 chip com `aria-pressed=true` (borda de 2px, peso 700, sublinhado e ✓). O cartaz sobe com `matrix(1,0,0,1,0,-4)`. O lightbox abre como `role=dialog`, leva o foco a `.lb-close` e devolve o foco à cena no Escape. Em 360 px os chips se sobrepunham na faixa que rola; foi corrigido com `flex: none` nos itens da faixa.
- **Verdict:** PASS.

## T4.1 Home
- **Claim:** a home segue a ordem do FR-011 com dados reais, e os links respeitam o idioma da página.
- **Command:** `npx vitest run src/App.test.tsx src/data/personalDiscovery.test.tsx src/pages`.
- **Exit code:** 0.
- **Summary:** o acesso rápido lista primeiro os destinos de engenharia e, no fim, o `/pessoal` (só quando publicado, 008 CL-02) e o terminal (009). Na primeira tentativa os dois tinham saído, e dois testes falharam (`App.test`, `personalDiscovery.test`). Eles voltaram como atalhos no fim, e o FR-011 foi corrigido para citar esses contratos. Os CTAs, o "ver todos" e o resumo do GitHub agora usam `pathInLang` (em `/en`, os links apontam para as rotas EN).
- **Verdict:** PASS.

## T5.1 a T5.3 Páginas de documento e demais páginas
- **Claim:** currículo, estudo de caso, acadêmico, contato, GitHub, Serviços, Agora, Setup e 404 usam a mesma escala e as mesmas peças; a impressão continua igual.
- **Command:** `npx vitest run src/styles` (`print.test`, `caseStyle.test`, `ExpandableText`, `notFoundCss.test`, `editorial.test`); `npx playwright test --project=site` (`resume-print`, `case`).
- **Exit code:** 0.
- **Summary:** o estudo de caso tem título em `--fs-title`, h2 em `--fs-section` com filete, corpo de 17px com entrelinha 1,75 e coluna de leitura `--w-read`. O contato está em 5/7 colunas, com os canais como linhas grandes. O GitHub mostra os números como bilheteria, com divisórias e sem a cor por métrica. Em Serviços saíram os emojis da interface e dos dados (ícones dos cartões, faixa de confiança, metadados, selos) e o verde dos títulos. O campo `footer`, que não é exibido, ficou como estava. A 404 tem as sugestões em linhas com seta. Agora e Setup viraram uma ficha chave-valor com divisórias.
- **Verdict:** PASS.

## T6.1 QA visual integrado
- **Claim:** as 21 rotas não rolam de lado e não têm erro de console em nenhuma das 6 larguras, nos dois temas.
- **Command:** `FULL=0 SIZES=1440x900,1280x800,1024x768,768x1024,390x844,360x780 THEMES=dark,light node shots.mjs matrix` (scratchpad), com a conferência de `scrollWidth ≤ largura`.
- **Exit code:** 0.
- **Summary:** 252 capturas, 0 com `scrollWidth` maior que a largura, 0 com erro de console. Os estados (hover, foco por teclado com contorno sólido de 3px, filtro marcado, menu aberto, lightbox, movimento reduzido) foram verificados por script. A amostra de EN cobre `/en` e `/en/projects`. As capturas reduzidas estão em `after/`.
- **Verdict:** PASS.

## T6.2 Fechamento
- **Claim:** lint, tipos, formatação, testes, build, orçamentos, e2e com axe, Lighthouse e INP passam.
- **Command e exit code:**
  - `npx prettier --check .`: 1, só pelo arquivo local fora do projeto (igual à linha de base)
  - `npx eslint . --max-warnings 0 --ignore-pattern '.github/modernize/**'`: 0
  - `npx tsc --noEmit`: 0
  - `npx vitest run`: 0 (174 arquivos, 2134 testes, 10,8 s)
  - `npx vite build`: 0
  - `npm run build:prova` e `node scripts/measureBundle.mjs` (4 perfis): 0. Páginas comuns com JS de 99,7 KB e CSS de 15,7 KB (limites de 100 e 20). Catálogo com JS de 115,6 KB (limite 120). Estudo de caso com JS de 132,0 KB e CSS de 17,2 KB (limites 135 e 20). Terminal OK.
  - `node scripts/checkDist.mjs dist-prova`: 0 (60 páginas)
  - `npx playwright test --project=site --project=shell`: 0 (340 passaram, 16 pulados pelo próprio e2e, 0 falhas; inclui axe nos dois temas)
  - `node scripts/lighthouseRun.mjs`: 0. LCP entre 905 e 1058 ms, CLS 0,000, acessibilidade 1, boas práticas de 0,96 a 1. SEO 1 em currículo, acadêmico e contato nos dois idiomas. O 0,69 aparece só na página técnica `/_prova`, que o script mede sem exigir SEO (spec 005, T5.3).
  - `node scripts/inpRun.mjs`: 0 (mediana de 48 a 64 ms, meta de 200)
- **Verdict:** PASS.

## Scorecard por rota (1 a 5; meta ≥ 4 em cada eixo)
| Rota | Identidade | Composição | Clareza | Responsivo | Nota |
| --- | --- | --- | --- | --- | --- |
| `/` | 5 | 5 | 5 | 4 | Retrato emoldurado, prateleira de cartazes, faixa de números e índice. Em 390, o retrato vai para o topo. |
| `/projetos` | 5 | 5 | 5 | 4 | Filtros como linhas rotuladas; em celular, uma faixa que rola com o rótulo fixo. |
| `/projetos/:id` | 5 | 4 | 5 | 4 | Fundo com a forma do tom, ficha fixa e cenas no lightbox. |
| `/estudos-de-caso/...` | 4 | 5 | 5 | 4 | Leitura editorial; o índice fica ao lado a partir de 1024 px. |
| `/curriculo` | 4 | 4 | 5 | 4 | Documento com índice lateral; a impressão não mudou. |
| `/academico` | 4 | 4 | 5 | 4 | Mesma estrutura do currículo. |
| `/contato` | 4 | 5 | 5 | 4 | Canais em linhas grandes e formulário ao lado. |
| `/github` | 4 | 4 | 5 | 4 | Bilheteria com divisórias; cor só nas barras de linguagem. |
| `/servicos` | 4 | 4 | 4 | 4 | Sem emojis; o conteúdo continua o da Duda. |
| `/pessoal/*` | 4 | 4 | 5 | 4 | Estado vazio honesto, sem conteúdo inventado. |
| `/agora`, `/setup` | 4 | 4 | 5 | 4 | Ficha com divisórias; aviso de rascunho tracejado. |
| 404 | 4 | 4 | 5 | 4 | Sugestões em linhas, botão do terminal. |
| `/terminal` | 4 | 4 | 5 | 4 | Só toque visual; a função não mudou (e2e do terminal verde). |

## Referências
Letterboxd, MUBI, Criterion e IMDb bloquearam o acesso automatizado (Cloudflare ou 403). A24, Linear e Rotten Tomatoes foram capturados só no scratchpad, como estudo de ritmo e hierarquia. Nada foi copiado: nem logo, nem imagem, nem texto, nem ícone.

## Desvios e decisões tomadas durante a execução
- **FR-011:** o `/pessoal` e o terminal continuam no acesso rápido, no fim, por causa dos contratos da 008 (CL-02) e da 009, que têm teste. O requisito foi atualizado.
- **FR-008:** o rodapé mantém um link só (002 e `Footer.test`). A navegação no rodapé ficou fora do escopo.
- **Serviços:** os emojis saíram dos textos de `src/data/services.tsx`. O texto em si não mudou. A Duda pode querer revisar essa escolha, já que é conteúdo dela.
- **D-004:** o cartão sem nota mostra só o texto "sem nota". `Projects.test.tsx` foi atualizado para esse contrato, e a ficha do detalhe continua com as estrelas e o texto.

---

# Revisão v2 (2026-12-11): recomposição das páginas
Decisões D-101 a D-111 em `design.md`. Nenhum commit, push ou deploy.

## Correção do relatório da v1
O relatório da v1 dava como feito o que não foi. O espaço pessoal, o acadêmico e o terminal não tinham sido redesenhados. Não havia capturas em 1920 e 430, nem estados do formulário, nem teste sem JavaScript, e a amostra em EN tinha só duas rotas. O scorecard tinha 4 critérios, e não os 8 do §16.4. A v2 trata cada um desses pontos abaixo.

## Implementação
- **Claim:** a home, a casca, o detalhe, o catálogo, o acadêmico, as tabelas, o espaço pessoal e o terminal foram recompostos (D-101 a D-111), e o título de página foi unificado em `--fs-page`.
- **Command:** `npx vitest run`
- **Exit code:** 0
- **Summary:** 174 arquivos e 2134 testes. Três falhas apareceram no caminho e foram corrigidas sem enfraquecer nenhum teste:
  - o `Workspace.test` pegou um link duplicado para o mesmo projeto na vitrine. O botão "Ver o projeto" saiu, e o nome ficou como único link;
  - o `editorial.test` exige peso 700 no título do espaço pessoal. O peso foi mantido;
  - o ESLint pegou imports sem uso. O helper `caseStudyPath` foi movido para `src/catalog/caseLink.ts` e agora é compartilhado entre a home e o detalhe.
- **Verdict:** PASS.

## Sem JavaScript
- **Claim:** o conteúdo principal está no HTML pré-renderizado.
- **Command:** `npx vite build`; `npx vite preview --port 5198`; Playwright com `javaScriptEnabled: false` em 12 rotas PT e EN.
- **Exit code:** 0
- **Summary:** todas as 12 rotas têm `h1` e texto no `main`: home com 287 palavras, catálogo com os 12 cartazes, estudo de caso com 6405 palavras, currículo com 1635. Nenhuma rola de lado. A home sem JS foi conferida visualmente.
- **Verdict:** PASS.

## Estados do formulário de contato
- **Claim:** a validação e a falha aparecem com forma e texto, e nada finge sucesso.
- **Command:** Playwright em `/contato`, com toda requisição para `emailjs.com` interceptada no navegador.
- **Exit code:** 0
- **Summary:** o envio vazio mostra 3 erros, cada um com ícone e texto, e o foco vai para o campo Nome. No servidor de desenvolvimento o EmailJS não está configurado: o formulário mostra o erro honesto com o e-mail direto e faz 0 requisições. O `.env` não foi aberto. Os estados "enviando" e "sucesso" não puderam ser capturados por isso, e a cobertura deles vem do `ContactForm.test.tsx`, que passa. As mensagens de estado ganharam filete (sólido no sucesso, tracejado na falha) além da cor.
- **Verdict:** PASS, com a limitação de ambiente descrita.

## Matriz visual
- **Claim:** nenhuma rolagem horizontal de 360 a 1920 px, nos dois temas e nos dois idiomas.
- **Command:** `shots.mjs` com 27 rotas (21 em PT e 6 em EN: home, catálogo, detalhe, estudo de caso, currículo, acadêmico, contato e pessoal) × 8 larguras (1920, 1440, 1280, 1024, 768, 430, 390, 360) × 2 temas.
- **Exit code:** 0
- **Summary:** 432 capturas, nenhuma com `scrollWidth` maior que a largura. Os únicos erros de console foram 403 da API pública do GitHub nas páginas com o painel ao vivo: o limite anônimo é de 60 requisições por hora, e as capturas passaram dele. Uma verificação depois não teve 403, e a página mostra o estado de indisponibilidade previsto. Houve também um `ERR_NETWORK_CHANGED` isolado da rede. As páginas longas (estudo de caso, currículo, serviços) foram revistas na altura inteira. Na revisão, o verde saiu das datas e dos tempos de uso do currículo (§5.3).
- **Verdict:** PASS.

## Fechamento
- `npx prettier --check .`: 1, só pelo arquivo local fora do projeto (igual à linha de base)
- `npx eslint . --max-warnings 0 --ignore-pattern '.github/modernize/**'`: 0
- `npx tsc --noEmit`: 0
- `npx vitest run`: 0 (2134 testes)
- `npx vite build`: 0
- `npm run build:prova`, `measureBundle` nos 4 perfis e `checkDist`: 0
  - páginas comuns: JS 99,9 KB de 100, CSS 17,0 KB de 20
  - catálogo: JS 115,8 KB de 120
  - estudo de caso: JS 132,2 KB de 135, CSS 18,5 KB de 20
  - checkDist: 60 páginas OK
- `npx playwright test --project=site --project=shell`: 340 passaram, 16 pulados pelo próprio e2e. Na primeira rodada, um teste falhou por tempo (`personal.e2e.ts:85`, espera de hidratação de 5 s) com a máquina carregada. O arquivo sozinho passou (56/56), e a suíte completa repetida passou (340, 0 falhas).
- `node scripts/lighthouseRun.mjs`: 0. LCP entre 907 e 1057 ms, CLS 0, acessibilidade 1, SEO 1 nas rotas de conteúdo.
- `node scripts/inpRun.mjs`: 0, mas com um alerta registrado abaixo.

**Alerta de INP.** Nas estantes (filmes e livros, abrindo e fechando `<details>`), o INP de laboratório subiu de cerca de 50 ms na v1 para 176 a 200 ms, perto da meta de 200 ms. Para separar código de ambiente:
- trocar `overflow-x: clip` por `hidden` não mudou nada;
- voltar o `personal.css` para o do commit não mudou nada (deu 224 ms);
- a versão commitada (HEAD, sem nada da 016), compilada numa worktree temporária e medida na mesma hora, deu 176 a 192 ms.

Ou seja, a alta vem da máquina, cuja carga média passou de 6 durante a sessão, e não do redesign. Mesmo assim, a margem nessas páginas é pequena e vale medir de novo numa máquina descansada.

**Alerta de orçamento.** O JS das páginas comuns está em 99,9 KB de 100. A v2 adicionou cerca de 0,2 KB (vitrine e helper). Qualquer mudança futura em JS vai estourar o limite.

## Scorecard (1 a 5), os 8 critérios do §16.4
Avaliação da própria autora do trabalho, a ser revista pela Duda. Interação, acessibilidade e desempenho têm evidência de axe, Lighthouse e INP. Identidade e composição são julgamento visual sobre as capturas.

| Rota | Ident. | Comp. | Clareza | Interação | Produto | Resp. | A11y | Desemp. |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `/` | 5 | 5 | 5 | 4 | 5 | 5 | 5 | 5 |
| `/projetos` | 5 | 4 | 5 | 5 | 5 | 4 | 5 | 4 |
| `/projetos/:id` | 5 | 5 | 4 | 4 | 5 | 4 | 5 | 5 |
| estudo de caso | 4 | 4 | 5 | 4 | 5 | 4 | 5 | 4 |
| `/curriculo` | 4 | 4 | 5 | 4 | 5 | 4 | 5 | 5 |
| `/academico` | 4 | 5 | 5 | 4 | 5 | 4 | 5 | 5 |
| `/contato` | 4 | 4 | 5 | 4 | 5 | 4 | 5 | 5 |
| `/pessoal/*` | 4 | 4 | 4 | 4 | 5 | 4 | 5 | 4 |
| `/github` | 4 | 4 | 5 | 4 | 4 | 4 | 5 | 4 |
| `/servicos` | 4 | 4 | 4 | 4 | 4 | 4 | 5 | 5 |
| `/agora`, `/setup` | 4 | 4 | 5 | 4 | 4 | 4 | 5 | 5 |
| 404 | 4 | 4 | 5 | 4 | 5 | 4 | 5 | 5 |
| `/terminal` | 4 | 4 | 5 | 5 | 5 | 4 | 5 | 5 |

Nenhuma rota ficou abaixo de 4 em identidade, composição, clareza ou responsividade. As notas 4 em desempenho no catálogo, no estudo de caso e no pessoal refletem o pouco espaço no orçamento de JS e o INP das estantes, ambos descritos acima.

## D-112 e D-113 (2026-12-11)
- **Claim:** os projetos em destaque do currículo e os destaques de cada projeto foram recompostos. A página "Sobre mim" existe nos dois idiomas, em estado de rascunho honesto, e todos os orçamentos continuam respeitados.
- **Command:** `npx tsc --noEmit`; `npx eslint . --max-warnings 0 --ignore-pattern '.github/modernize/**'`; `npx vitest run`; `npx vite build`; `npm run build:prova` com `measureBundle` nos 4 perfis e `checkDist`; `npx playwright test --project=site --project=shell`; `node scripts/lighthouseRun.mjs`.
- **Exit code:** 0 em todos.
- **Summary:**
  - Vitest: 175 arquivos e 2145 testes. `About.test.tsx` é novo. Três listas de controle foram atualizadas de forma explícita para incluir a página nova: registro com 15 entradas, leitores permitidos e rascunhos esperados.
  - Orçamento das páginas comuns: a página nova levou o JS a 100,16 KB, acima do limite. O limite não foi relaxado: `/agora` e `/setup` passaram a carregar sob demanda, e o JS voltou a 99,8 KB.
  - Build e páginas: `checkDist` com 62 páginas. `dist/sobre-mim.html` traz o aviso no HTML, com `noindex`, e fica fora do `sitemap.xml`.
  - Playwright: 340 passaram, 16 pulados pelo próprio e2e. Na primeira rodada a impressão do currículo cortava o endereço do GitHub no PDF, porque o CSS de tela vencia o de impressão. Os seletores de impressão foram corrigidos, e o texto do PDF foi conferido com `pdftotext`.
- **Verdict:** PASS.
