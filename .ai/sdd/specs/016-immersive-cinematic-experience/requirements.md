# 016 Immersive cinematic experience — Requirements
**Versão:** 1.0 · **Data:** 2026-12-11 · **Origem:** `PROMPT-REDESIGN-016-EXPERIENCIA-CINEMATOGRAFICA.md` (raiz do repositório), entregue pela Duda no chat em 2026-12-11 com a instrução: "Ele contém a especificação obrigatória e a autorização para executar o redesign completo do meu portfólio [...] siga o fluxo SDD descrito no documento, implemente todas as etapas autorizadas [...] Não faça commits, push ou deploy".

## Autorização
O documento (seção 0 e 14.3) autoriza **por delegação da Duda** escrever esta spec e aprovar e executar o plano dentro do escopo descrito. Fica registrado no `.status`. A autorização **não** cobre: dado novo sobre a Duda, integração externa nova, backend, mudança de identidade de produto, dependência nova sem justificativa, commit, push, deploy ou troca de branch.

## Precedência sobre specs anteriores (princípio 10)
- **Continua valendo, sem mudança:** a paleta escura da 015 (FR-001), o tema claro, a grade 6/4/3/2 da 012 (FR-003), o modelo de nota da 014 (FR-001), "sem nota" da 005 (FR-010), as regras da 002 (tokens, sem degradê, foco de 3 px, movimento reduzido, alvos de 44 px), as rotas e o conteúdo.
- **Refinado por esta spec (não revogado):**
  - **015 FR-005 e 012 FR-006** (títulos de seção em caixa alta mono): vira um par *sobretítulo mono pequeno + título sans grande* (D-003). A caixa alta fica só no sobretítulo e no menu.
  - **014 FR-002 no cartão:** a nota no canto do pôster continua; *sem* nota completa, o cartão mostra só o texto "sem nota", sem as cinco estrelas vazias (D-004). A FR-010 da 005 continua cumprida: o texto "sem nota" aparece, nenhuma estrela cheia, nunca 0. As estrelas completas continuam no detalhe e no painel de nota.
  - **015 FR-003 / 015 T1.2** ("contorno verde, sem subir"): o contorno verde continua; o pôster volta a subir 4 px com sombra no mouse e no foco (como a 012 FR-004 previa), anulado sob movimento reduzido (D-004).
  - **013 FR-002 e 004 TD-001** (home): os mesmos blocos e os mesmos dados numa composição nova (D-005).

## Requisitos funcionais
### Direção de arte e sistema de design
- **FR-001 (Must)** THE SYSTEM SHALL ter um sistema de layout único: um contêiner centrado com quatro larguras nomeadas (leitura, página, larga, destaque) e uma margem lateral fluida, usado por todas as páginas com casca, de modo que o conteúdo de todas as páginas comece na mesma linha vertical na mesma largura de tela.
- **FR-002 (Must)** THE SYSTEM SHALL definir em `tokens.css` uma escala tipográfica responsiva (display, título, seção, subtítulo, cartão, corpo, apoio, legenda, metadado) com `clamp()` e usá-la nas páginas; o corpo de texto tem no mínimo 1 rem.
- **FR-003 (Must)** THE SYSTEM SHALL definir papéis de cor semânticos (ação, link e foco, avaliação, informação técnica, aviso, superfície elevada, divisor, desabilitado) como tokens que apontam para a paleta da 015, com contraste conferido por `contrast.test.ts`.
- **FR-004 (Must)** THE SYSTEM SHALL dar aos pôsteres tipográficos uma composição gráfica própria por tom (forma geométrica decorativa, título de cartaz, linha de créditos com o ano), sem imagem de terceiro, sem degradê e com o nome sempre legível.
- **FR-005 (Should)** THE SYSTEM SHALL ter tokens de movimento (durações, curva, distância) e de camadas (z-index) centralizados, e nenhuma duração ou curva solta fora deles nas folhas novas.

### Casca e navegação
- **FR-006 (Must)** THE SYSTEM SHALL mostrar um cabeçalho fixo no topo (sticky) com altura máxima de 64 px no desktop, marca textual, menu com indicação da página atual por traço e sublinhado (nunca só cor), tema e idioma.
- **FR-007 (Must)** WHEN o menu de celular abre, THE SYSTEM SHALL manter o comportamento atual (Escape fecha, o foco volta ao botão) e mostrar o painel sem cobrir o conteúdo sem controle.
- **FR-008 (Must)** THE SYSTEM SHALL mostrar um rodapé com identidade e os créditos atuais em composição de "créditos finais", mantendo **um único link** (para a home do idioma), como fixa a 002 (`Footer.test.tsx`). Navegação secundária e canais de contato no rodapé ficam fora: não estavam previstos e mudariam um contrato aprovado (princípio 9).
- **FR-009 (Should)** WHEN o visitante navega entre páginas no cliente e não pediu menos movimento, THE SYSTEM SHALL usar uma transição curta (≤ 320 ms) sem atrasar a navegação nem esconder conteúdo pré-renderizado na primeira pintura.

### Páginas
- **FR-010 (Must)** A home SHALL abrir com uma hero de duas colunas no desktop (texto e retrato próprio) e uma coluna no celular, com nome em escala display, posicionamento, resumo, foco atual, chamada primária para projetos e secundárias para currículo e contato, só com dados existentes.
- **FR-011 (Must)** A home SHALL mostrar, nesta ordem: prateleira dos projetos em destaque, faixa de números reais, atividade recente, índice de acesso rápido (projetos, currículo, estudo de caso, acadêmico, contato, GitHub e, no fim, `/pessoal` quando publicado e o terminal, contratos da 008 CL-02 e da 009) e um fechamento com chamada para contato. O `/pessoal` e o terminal ficam fora da prateleira e do topo da home.
- **FR-012 (Must)** Os links do acesso rápido SHALL levar à página no idioma atual (hoje levam sempre ao endereço em português).
- **FR-013 (Must)** O catálogo SHALL ter cabeçalho com título, contagem real e estado dos filtros; filtros agrupados com seleção visível sem depender de cor; grade 6/4/3/2; estado vazio em PT e EN; lista completa no HTML sem JavaScript.
- **FR-014 (Must)** O detalhe do projeto SHALL ter uma hero com faixa no tom do projeto, pôster sobreposto, título em escala forte, linha de período e estado, painel de nota e ações só para links existentes; depois, corpo em duas colunas no desktop (sinopse e versões à esquerda, ficha técnica fixa à direita) e uma coluna no celular.
- **FR-015 (Must)** As imagens do detalhe SHALL abrir num lightbox acessível (teclado, Escape, foco administrado), com `loading="lazy"`, largura e altura explícitas.
- **FR-016 (Must)** As versões do projeto SHALL aparecer como linha do tempo vertical na ordem do dado, sem datas que o dado não tenha.
- **FR-017 (Must)** O estudo de caso SHALL ter largura de leitura controlada, hierarquia editorial (título grande, resumo como veredito, seções com sobretítulo numerado do índice existente) e índice lateral só a partir de 1024 px.
- **FR-018 (Must)** O currículo SHALL manter a impressão sem perda (testes de `print.test.ts` e `resume-print.e2e.ts`) e alinhar-se ao sistema de layout e tipografia.
- **FR-019 (Should)** O acadêmico, o contato, o `/pessoal` e suas subpáginas, o GitHub, Serviços, Agora, Setup e a 404 SHALL usar o sistema de layout e o cabeçalho de página comum (sobretítulo, título, introdução), cada um com a composição do seu conteúdo.
- **FR-020 (Should)** A página Serviços SHALL deixar de usar emojis e o visual antigo (pílulas, efeitos), mantendo o conteúdo.
- **FR-021 (Must)** O terminal SHALL manter comandos, histórico, ajuda e teclado; só ajuste visual.

### Estados
- **FR-022 (Must)** Todo texto novo de interface SHALL existir em PT e EN no módulo de i18n, coberto pelo teste de paridade.

## Requisitos não funcionais
- **NFR-001** Nenhum hex fora de `tokens.css`; sem degradê; sem fonte nova; sem imagem de terceiro; sem dependência nova.
- **NFR-002** WCAG 2.1 AA: axe sem violação nos e2e existentes nos dois temas; foco visível; um `h1` por página; alvos de 44 px.
- **NFR-003** Sem rolagem horizontal de 360 a 1920 px em todas as rotas capturadas.
- **NFR-004** Orçamento de JavaScript do 1º acesso (`measureBundle.mjs`) e de CSS respeitados; LCP, INP e CLS medidos por `npm run prova` quando o ambiente permitir.
- **NFR-005** O conteúdo principal de cada página continua no HTML pré-renderizado (`nojs.e2e.ts`, `checkDist.mjs`).
- **NFR-006** `prefers-reduced-motion: reduce` neutraliza todo movimento (regra global de `base.css`).
- **NFR-007** Lint sem aviso, tipos, Prettier, suíte de unidade e build verdes; e2e `site` e `shell` verdes.

## Fora do escopo
Dado novo (notas, frases, papéis, equipes, datas, capturas), integração ou API nova, busca, diário, listas, player de música, vídeo, analytics, troca de stack, mudança de rota, reescrita do interpretador do terminal.
