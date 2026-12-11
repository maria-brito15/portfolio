# 016 Immersive cinematic experience — Design
**Versão:** 1.0 · **Data:** 2026-12-11 · **Entrada:** `requirements.md` v1.0 · Auditoria completa em `audit.md`.

## 1. Auditoria resumida (checkout de 2026-12-11)
Capturas de linha de base em `baseline/` (1440×900 e 390×844, escuro; claro em amostra). Sem erro de console e sem rolagem horizontal em 21 rotas. Problemas de composição:
1. **Cada página tem um contêiner próprio** (`.sec` 1000 px, `.pdetail` 64 rem, `.doc` com índice, `.contact` 68 rem, `.pe-page`, `.svc-*`): o conteúdo começa em 88, 130, 152 ou 260 px conforme a página. Não há sistema de layout.
2. **Hero da home** espremida numa coluna de 800 px à esquerda com a foto em avatar redondo; metade direita vazia em 1440 px.
3. **Pôsteres**: bloco de cor chapada com inicial; todo cartão repete cinco estrelas vazias e "sem nota" (nenhum projeto tem nota), ruído que domina o catálogo.
4. **Mono demais**: metadados, stack e notas em mono pequeno (0,75 rem) em quase tudo; títulos de seção em mono caixa alta (012 FR-006).
5. **Folhas em camadas de remendo**: `catalog.css` e `shell.css` têm blocos "015" no fim que sobrescrevem regras anteriores; ~100 classes sem consumidor (`sections.css`, `responsive.css`, `resume.css`, `services.css`, `ui.css`).
6. **Serviços** ainda no visual antigo: emojis, pílulas, "sob medida" em verde.
7. **Acesso rápido** usa o caminho em português também na versão em inglês (bug).
8. **Detalhe do projeto**: as capturas aparecem como caixas vazias na captura de página inteira (lazy sem lightbox); ficha técnica e sinopse numa coluna estreita com 40 % da tela livre.

## 2. Referências
Visitadas com Playwright em 2026-12-11 (1440×900 e 390×844). **Letterboxd, MUBI, Criterion e IMDb bloquearam acesso automatizado** (Cloudflare e 403); para eles valem princípios conhecidos do gênero, sem captura própria. A24, Linear e Rotten Tomatoes abriram. Capturas ficaram fora do repositório (direitos de terceiros).

| Referência | Princípio observado | Aplicação no portfólio | O que NÃO copiar |
|---|---|---|---|
| Letterboxd | Acervo explorável: pôster, título e nota em escala pequena; faixa de estatísticas de perfil | Prateleira e grade de pôsteres; faixa de números com divisórias; contorno verde no foco (015) | Logo dos três círculos, nome, ícones, telas literais |
| A24 | Uma tipografia display enorme organiza a página; sobretítulo minúsculo ("Now playing") sobre o título; divisórias finas entre colunas; muito espaço negativo | Hero com nome em escala display; par sobretítulo + título em todas as seções; pôsteres grandes na prateleira | Estética de campanha; imagens de filmes |
| MUBI Notebook | Ritmo editorial: título grande, linha fina, corpo em coluna estreita | Estudo de caso e `/pessoal` com coluna de leitura de 44 rem e títulos editoriais | Artigo longo em toda página |
| Criterion | Catálogo com filtros discretos e metadados secundários claros | Filtros agrupados acima da grade, contagem e estado em linha própria | Densidade de loja |
| IMDb | Fatos centrais da obra juntos no topo | Hero do projeto: período, estado, stack, nota e ações num bloco | Selo amarelo, escala de nota, cores |
| Rotten Tomatoes | Uma síntese de avaliação ao lado da explicação | Painel de nota (número, estrelas, aprovação) com a regra escrita | Tomate, Fresh/Rotten, vermelho |
| Linear | Precisão: alinhamento, divisores de 1 px, estados discretos, títulos com tracking negativo | Tokens de borda e superfície; títulos com `letter-spacing` negativo; hover sutil | Aparência de SaaS, gradientes |
| Apple HIG (motion) | Movimento só para feedback e mudança de estado; breve; com alternativa | Tokens de 120/200/320 ms; elevação de 4 px no pôster; transição de página só no cliente | Movimento ornamental, parallax |

## 3. Direção de arte
**Tese:** "sala de projeção particular + arquivo curado". A linguagem de cinema está na **escala** (nome display, pôsteres grandes), no **contraste** (fundo ardósia, superfícies em degraus), no **ritmo** (seções abertas alternadas com grades densas) e nos **sobretítulos de catálogo** — não em claquetes ou rolos de filme.

### D-001 Paleta
A da 015, sem mudança de valor. Papéis semânticos novos em `tokens.css` (só aliases): `--action` (verde, ação primária), `--link` e `--focus` (verde), `--rating` (verde, estrelas), `--tech` (azul `--info`, metadado técnico), `--attention` (laranja `--warn`, aviso e "em construção"), `--surface-raised`, `--surface-sunken`, `--line` (divisor), `--line-strong` (borda de controle), `--disabled`. O verde não pinta superfícies grandes: só ação, foco, estrela e o traço da página atual.

### D-002 Tipografia
IBM Plex Sans (400, 600) e Mono (400), as fontes atuais. Escala:
| Token | Valor | Uso |
|---|---|---|
| `--fs-display` | `clamp(3rem, 2rem + 5vw, 6.5rem)` | nome na hero, 404 |
| `--fs-title` | `clamp(2.125rem, 1.6rem + 2.2vw, 3.5rem)` | `h1` de página |
| `--fs-section` | `clamp(1.5rem, 1.25rem + 1vw, 2.125rem)` | `h2` de seção |
| `--fs-sub` | `1.25rem` | `h3` |
| `--fs-card` | `1rem` | título de cartão |
| `--fs-lead` | `clamp(1.125rem, 1rem + 0.4vw, 1.3125rem)` | introdução |
| `--fs-body` | `1rem` | corpo (era 0,95) |
| `--fs-small` | `0.875rem` | apoio |
| `--fs-caption` | `0.8125rem` | legenda |
| `--fs-meta` | `0.75rem` | metadado mono, sobretítulo |
Títulos: peso 600, `letter-spacing: -0.025em` (display `-0.04em`), `line-height` 1.05 a 1.15. Mono só em metadado curto, sobretítulo, data, código e terminal.

### D-003 Cabeçalho de seção
Componente `SectionHead`: sobretítulo mono `--fs-meta` caixa alta (opcional, com número quando a página tem índice) + `h2` sans `--fs-section` + link "mais" à direita, divisor de 1 px abaixo. Substitui o par mono caixa alta das specs 012 e 015 (refinamento registrado no `requirements.md`).

### D-004 Pôster
Bloco 2:3 no tom do projeto (`--cover-N`, os mesmos tons). Composição em três faixas:
- topo: selo do dado (mono) ou nada;
- meio: forma decorativa por tom (círculo, faixa, arco, quadrado; `::before`, `color-mix` do tom com o texto a 14 %), sem degradê;
- base: título do cartaz em sans 600 com `container query` e uma linha fina com o ano (mono).
Contorno interno de 1 px (`inset` em `color-mix`). Hover e foco: contorno verde de 3 px por dentro + elevação de 4 px + sombra; sem movimento sob movimento reduzido. No cartão, sem nota completa, só o texto "sem nota" (sem estrelas vazias).

### D-005 Home
1. **Hero** (largura de destaque): grade 7/5 no desktop. Esquerda: sobretítulo (`hero.tag`), saudação, nome em `--fs-display`, papéis em mono, resumo `--fs-lead`, foco atual como "faixa" com rótulo, ações. Direita: retrato 4:5 recortado da foto quadrada própria, sobre um bloco no tom 2 deslocado (moldura de cartaz) e legenda mono com o nome e a cidade dos créditos. No celular: retrato pequeno (96 px) ao lado do sobretítulo, depois o texto.
2. **Faixa de números** colada à hero (borda superior e inferior): projetos, estudos de caso, e os números do GitHub quando a API responder (o bloco GitHub já trata indisponibilidade).
3. **Prateleira** "Em cartaz": 4 pôsteres grandes (4 colunas ≥ 1024 px, 2 no celular) com nome, ano e stack curta.
4. **Atividade recente** e **acesso rápido** lado a lado ≥ 1024 px: atividade como programação (data mono | título | tipo); acesso rápido como índice numerado de linhas grandes.
5. **GitHub** em faixa de bilheteria.
6. **Fechamento**: título do contato ("Vamos conversar?"), texto curto da página de contato, botão para contato e e-mail.

### D-006 Detalhe do projeto
Faixa de destaque de largura total (altura 14 rem desktop, 8 rem celular) no tom, com a mesma forma decorativa do pôster em escala grande; pôster de 15 rem sobreposto; ao lado, sobretítulo (período · estado), `h1` em `--fs-title`, resumo, stack em chips, ações, painel de nota. Corpo em grade `minmax(0,1fr) 20rem`: sinopse, versões (linha do tempo vertical com marcador por versão), cenas (galeria + lightbox), critérios; à direita a ficha técnica `position: sticky`.

### D-007 Estudo de caso, currículo, acadêmico
Mantêm a estrutura de índice lateral existente (`.doc` e `.case`), no contêiner comum; títulos e sobretítulos na escala nova; corpo em `--measure` (68ch).

## 4. Grid, larguras e espaçamento
| Token | Valor |
|---|---|
| `--w-read` | `44rem` (leitura longa) |
| `--w-page` | `72rem` (páginas institucionais) |
| `--w-wide` | `84rem` (catálogo, home) |
| `--w-feature` | `92rem` (hero e faixa do detalhe) |
| `--page-gutter` | `clamp(1rem, 0.5rem + 3vw, 3rem)` |
| `--section-gap` | `clamp(3.5rem, 2.5rem + 4vw, 6.5rem)` |
| `--stack-gap` | `var(--space-5)` entre título e conteúdo |
Classe `.page` (contêiner) com modificadores `--read`, `--wide`, `--feature`; `.page-head` (sobretítulo, título, introdução). Breakpoints usados: 640, 1024, 1280 px (os da 012). Espaços continuam na escala `--space-1..7` + `--space-8: 4rem`, `--space-9: 6rem`.

## 5. Arquitetura de componentes
- **Novos:** `ui/PageHead.tsx` (sobretítulo, `h1`, introdução, ações), `ui/SectionHead.tsx` (D-003). Usados em várias páginas: padrão real.
- **Redesenhados:** `catalog/Cover.tsx` (D-004, ano opcional), `catalog/ProjectCard.tsx` (sem estrelas vazias), `shell/Header.tsx`, `shell/Footer.tsx`, `dashboard/*` e `pages/Home.tsx`, `pages/ProjectDetail.tsx` (galeria com `Lightbox` existente).
- **Mantidos:** `Lightbox`, `Overlay`, `Filters` (só classes), `ScorePanel`, `RubricExplainer`, `Stars`, terminal.
- **Removidos:** só CSS comprovadamente sem consumidor (lista em `evidence.md`).

## 6. Arquitetura CSS
Ordem explícita de importação em `main.tsx`: `tokens → base → layout → ui → shell → páginas globais (services, sections, resume, contact, personal) → responsive`; folhas de página sob demanda (`catalog`, `home`, `case-study`, `print`, `terminal`) importadas pela página. **TD-001: sem `@layer`.** As folhas de rota carregam depois das globais e várias regras dependem disso; colocar tudo em camadas inverteria a precedência das folhas não migradas. Em vez disso: cada folha tem uma única regra por seletor (os blocos "015" de remendo são fundidos nas regras originais) e o novo `layout.css` concentra contêiner e cabeçalhos de página.

## 7. Movimento
Tokens: `--dur-fast: 120ms` (feedback), `--dur-base: 200ms` (estado), `--dur-slow: 320ms` (entrada de página), `--ease-out: cubic-bezier(0.2, 0.7, 0.2, 1)`, `--lift: -4px`. Usos: pôster sobe 4 px no hover e no foco; botão desce 1 px no `:active`; menu de celular aparece com `opacity` e 8 px de deslocamento; **TD-002 transição de página:** o roteador marca `html[data-nav]` na primeira navegação do cliente; só então `main > *` ganha a animação de entrada (opacidade 0,01 → 1 e 8 px). A primeira pintura do HTML pré-renderizado nunca anima (LCP intacto). View Transitions API não é usada: a animação CSS cobre o caso sem depender de suporte do navegador.

## 8. Responsividade, acessibilidade e desempenho
- Mobile: hero em uma coluna com retrato pequeno; prateleira 2 colunas; filtros com rolagem horizontal própria por grupo (o grupo rola, a página não); ficha técnica antes da sinopse.
- Acessibilidade: foco global de 3 px mantido; contorno do pôster por dentro; estados nunca só por cor (traço + sublinhado no menu, ✓ + borda no filtro); `aria-current` mantido; o lightbox é o componente já testado.
- Desempenho: nenhuma imagem nova; o retrato continua `fetchpriority="high"` e com dimensões; a prateleira continua no chunk sob demanda (014 T1.5); a animação de página só existe no cliente.

## 9. Decisões técnicas
- **TD-001** Sem `@layer` (seção 6).
- **TD-002** Transição de página por CSS ligada no cliente (seção 7).
- **TD-003** Formas do pôster por pseudo-elemento e `color-mix`, nunca degradê (regra da 002 e teste `styles.test.ts`).
- **TD-004** Retrato 4:5 por `object-fit: cover` sobre a foto quadrada própria; nenhum arquivo novo.
- **TD-005** Cabeçalho `position: sticky` (não `fixed`): não tira o conteúdo do fluxo, então não há salto nem compensação; a faixa de oferta de idioma continua `fixed` (testes da 002).

## Requirements Mapping
| Requisito | Decisão | Verificação |
|---|---|---|
| FR-001 | §4, `layout.css` | capturas; `styles.test.ts` |
| FR-002 | D-002 | `layout.test.ts` (novo) lê os tokens |
| FR-003 | D-001 | `contrast.test.ts`, `layout.test.ts` |
| FR-004 | D-004, TD-003 | `Cover.test.tsx`; capturas |
| FR-005 | §7 | `layout.test.ts` |
| FR-006, FR-007 | TD-005 | `Menu.test.tsx`, `shell.e2e.ts`, capturas |
| FR-008 | §5 | `Footer.test.tsx` |
| FR-009 | TD-002 | `router.test.tsx`, captura com movimento reduzido |
| FR-010, FR-011, FR-012 | D-005 | `Home.test.tsx`/`Workspace.test.tsx`, `QuickAccess` teste |
| FR-013 | §5 | `Projects.test.tsx`, `catalog.e2e.ts`, `nojs.e2e.ts` |
| FR-014, FR-015, FR-016 | D-006 | `ProjectDetail.test.tsx` |
| FR-017 | D-007 | `case.e2e.ts`, `caseStyle.test.ts` |
| FR-018 | D-007 | `print.test.ts`, `resume-print.e2e.ts` |
| FR-019, FR-020 | §5 | capturas; testes das páginas |
| FR-021 | — | `terminal.e2e.ts` |
| FR-022 | — | `parity.test.ts` |
| NFR-001 a NFR-007 | §6 a §8 | `npm run verify` (partes), e2e, `measureBundle.mjs` |

## Revisão v2 (2026-12-11): recomposição das páginas
**Motivo:** depois da primeira execução, a Duda pediu "redesenhar o site inteiro, completamente, a partir do prompt". A v1 trocou a escala e os tokens, mas manteve a estrutura de cada página em coluna única de blocos (título, parágrafo, grade), justamente o que o §5.5 do prompt pede para evitar. A v2 muda a composição. As restrições continuam as mesmas: paleta da 015, IBM Plex, nenhum dado inventado, nenhuma dependência nova.

- **D-101, abertura da home:** grade de 12 colunas. Uma faixa de claquete com dado real (o que e onde), o nome em escala de cartaz com uma palavra por linha, o retrato próprio nas colunas 9 a 12 e a introdução em duas colunas (papéis em mono e resumo). O foco atual vira um letreiro na largura toda. No celular, nome e retrato estreito lado a lado; nada de desktop encolhido.
- **D-102, vitrine:** o primeiro destaque da composição em cartaz grande, com nome, estado, nota (só completa), resumo, stack e o estudo de caso quando existe. Os outros destaques ficam sob o texto, em três colunas. No celular, viram uma prateleira que rola com parada em cada cartaz. O nome é o único link do destaque.
- **D-103, números e programa:** os números são uma faixa de bilheteria de borda a borda. "Acesso rápido" vira o "Programa": um índice tipográfico grande, com o `/pessoal` e o terminal no fim, em escala menor. A atividade fica numa coluna estreita, como linha do tempo.
- **D-104, fechamento da home:** o convite em escala de cartaz, sem caixa.
- **D-105, casca:** a navegação numerada como o programa de uma sessão (o número sai de um contador CSS com texto alternativo vazio, sem ir para a leitura de tela), em caixa normal. O rodapé vira créditos de fim de filme, centrados, com pontilhado entre função e nome, ainda com um link só.
- **D-106, detalhe do projeto:** o fundo no tom do projeto vai de borda a borda; o cartaz sobe sobre ele e o título fica em `--fs-page`. A ficha técnica é uma faixa de colunas logo abaixo da abertura. Cada seção tem o título numa coluna à esquerda. As versões ficam lado a lado como comparação, com a última marcada. A primeira cena ocupa a largura toda.
- **D-107, catálogo:** cada ano é um letreiro grande sobre um filete forte. A partir de 1280 px, o ano é um trilho fixo à esquerda da grade 6/4/3/2 da 012.
- **D-108, acadêmico e tabelas:** os cursos viram colunas editoriais sem caixa, e a linha do tempo fica horizontal com marcadores (vertical no celular). A `DataTable` perde a caixa: a legenda é um título sobre um filete forte, o cabeçalho fica em mono e a média do semestre fecha a tabela em destaque.
- **D-109, título de página:** o token `--fs-page` unifica o `h1` de todas as páginas.
- **D-110, espaço pessoal:** o número da seção em escala display, no tom dela, ao lado do título. O estado vazio é uma moldura de cartaz tracejada com o texto do estado. O índice do hub continua oculto enquanto todas as estantes estão vazias (contrato da 008 e da 013, com teste).
- **D-111, terminal:** composição em duas colunas (título e "prefere sem terminal?" de um lado, o console como palco do outro). Sem animação nem transição (009).

## Ajustes pedidos pela Duda depois da v2 (2026-12-11)
- **D-112, projetos em destaque do currículo e destaques do projeto.** A Duda não gostou da caixa de cada projeto no currículo e pediu o mesmo ajuste na página de cada projeto. Agora cada projeto abre com número, nome grande e a descrição. Ano, contexto e estado ficam numa ficha ao lado, à direita de um filete, e os links vêm logo abaixo. Os pontos viram uma ficha técnica: o rótulo em negrito numa coluna e o texto ao lado. A página de cada projeto usa a mesma ficha nos destaques. Os separadores "—" e "·" do texto continuam no DOM, então o texto segue inteiro e na ordem; só a composição os troca por linha e coluna. Na impressão, tudo volta a um fluxo simples, com seletores mais específicos que os da tela.
- **D-113, página "Sobre mim".** A Duda pediu uma seção sobre ela, para preencher depois. A página fica em `/sobre-mim` e `/en/about-me`, e o conteúdo vem de `src/content/about.content.ts` (abertura e seções, PT e EN, validados por `AboutSchema`). Enquanto o arquivo estiver vazio, a página mostra o aviso "em construção" e fica fora do sitemap, porque o validador recusa texto de exemplo e nada é inventado. O link fica na abertura da home. O caminho não é `/sobre` porque `/sobre` e `/en/about` seguem redirecionando para a seção "Sobre" do currículo (spec 007, T3.1, com teste e 301 no `netlify.toml`). Para caber no orçamento de 100 KB de JS, `/agora` e `/setup` saíram do chunk de entrada e passaram a carregar sob demanda.
