# 012 Visual cinema — Requirements
**Versão:** 1.0 · **Data:** 2026-12-10 · **Origem:** pedido da Duda no chat (2026-12-10): "movie-like, IMDb, Letterboxd, Rotten Tomatoes, i want look and feel", e a delegação dela no mesmo chat: "just do everything, you have the permission to approve stuff". Proposta de origem: `.ai/sdd/PROPOSTA-visual-cinema.md`.

## Contexto
O site já tem o conceito de acervo de cinema (capas 2:3, nota por critérios, ficha técnica, créditos e elenco). Esta spec muda **o visual e a hierarquia**, não o conteúdo: o site passa a parecer um site de cinema usando as **convenções do gênero**, nunca a assinatura de uma marca (nome, logo, paleta, ícones ou layout exato de Letterboxd, IMDb ou Rotten Tomatoes).

## Decisões da proposta (respondidas pelo Claude sob a delegação da Duda, 2026-12-10)
- **Q-C1:** `product.md` passa a dizer "não é clone de nenhum site de cinema" (Letterboxd, IMDb, Rotten Tomatoes).
- **Q-C2:** acento escuro coral-cortina `#FF6B6B` sobre fundo quase preto quente `#0C0B0A`.
- **Q-C3:** a faixa de cinco cores (002, FR-038) fica como está (6 px, fixados no design da 002); só a cor do primeiro tom no escuro muda com o acento.
- **Q-C4:** histograma de notas **fora**: hoje nenhum projeto tem nota (`projectCatalog.content.ts`), então ele nunca apareceria. Volta quando houver 3 projetos avaliados, com spec.
- **Q-C5:** o tema claro fica (creme atual), só o padrão muda.
- **Q-C6:** sem vocabulário de cinema nos rótulos ("direção", "elenco" no detalhe): o RH escaneia termos de engenharia. A metáfora fica no visual.

## Requisitos funcionais
- **FR-001 (Must)** WHEN o visitante abre o site sem escolha de tema gravada e com JavaScript, THE SYSTEM SHALL aplicar o tema escuro. **Substitui o FR-003 da 002** nesse caso; sem JavaScript o CSS continua seguindo `prefers-color-scheme`.
- **FR-002 (Must)** THE SYSTEM SHALL usar no tema escuro a paleta "sala de cinema" (fundo, superfície, texto, secundário, acento, borda, divisor) com contraste conferido por `contrast.test.ts` (texto 4,5:1, controles 3:1).
- **FR-003 (Must)** THE SYSTEM SHALL mostrar o catálogo como grade densa de pôsteres: 6 colunas a partir de 1280 px, 4 a partir de 1024 px, 3 a partir de 640 px e 2 abaixo disso, sem rolagem horizontal de 360 a 1920 px.
- **FR-004 (Must)** WHEN o pôster recebe o mouse ou o foco do link do cartão, THE SYSTEM SHALL destacá-lo (contorno no acento e leve elevação), sem esconder nenhuma informação em nenhum estado; sob `prefers-reduced-motion` não há movimento.
- **FR-005 (Must)** THE SYSTEM SHALL mostrar no detalhe do projeto uma faixa de destaque (backdrop) decorativa no tom da capa, com o pôster sobreposto a ela e título grande ao lado; o texto nunca fica sobre a faixa.
- **FR-006 (Should)** THE SYSTEM SHALL mostrar os títulos de seção (h2) do catálogo, do detalhe e do caso como cabeçalho de catálogo: caixa alta, Plex Mono pequena, com divisor abaixo.
- **FR-007 (Should)** THE SYSTEM SHALL mostrar o cabeçalho do estudo de caso como resenha: selo, título grande e o resumo como veredito em destaque (borda no acento).

## Requisitos não funcionais
- **NFR-001** Nenhuma cor literal fora de `tokens.css`; sem degradê; sem fonte nova; sem imagem de terceiro (regras da 002 e do steering).
- **NFR-002** Nenhuma mudança de conteúdo, de rota ou de texto de interface.
- **NFR-003** `npm run verify` verde.

## Fora do escopo
Histograma, diário, listas, vocabulário de cinema nos rótulos, imagens de pôster, qualquer elemento de marca dos sites citados.
