# PROPOSTA: visual de site de cinema (specs 002, 005 e 006)

**Estado:** aceita em 2026-12-10 (delegação da Duda no chat); virou a spec `012-visual-cinema`, que registra as respostas de Q-C1 a Q-C6.

## Pedido que origina esta proposta
A Duda pediu (2026-12-10) que o site tenha o "look and feel" de um site de cinema: "movie-like, IMDb, Letterboxd, Rotten Tomatoes".

## Conflito com o steering (princípio 10)
`product.md` diz: "Não é um clone do Letterboxd: sem nome, logo, paleta ou ícones dele." Esta proposta **mantém essa regra e a estende** aos três sites citados. Ela empresta as **convenções do gênero** (o que todo site de cinema tem em comum e ninguém possui) e recusa a **assinatura de cada marca**. Copiar a identidade de um deles traz risco de conjunto-imagem (trade dress) e contradiz o steering aprovado.

| Pode (convenção do gênero) | Não pode (assinatura de marca) |
| --- | --- |
| Grade densa de "pôsteres" em proporção 2:3 | Paleta Letterboxd (cinza-azulado `#14181C` com laranja, verde e azul), os três pontos |
| Faixa de destaque (backdrop) no topo do detalhe | Selo amarelo do IMDb, a palavra "IMDb", a nota "/10" com estrela amarela |
| Nota em estrelas com média e contagem | Tomate, mancha verde, "Fresh"/"Rotten", "Tomatometer", "Certified Fresh" |
| Ficha técnica: direção, elenco, duração, ano | Ícones, logos, fontes próprias ou o layout exato de qualquer um deles |
| Histograma da distribuição das notas | Nomes de seção que imitem os deles ("Popular this week", "Top 250") |
| Resenha com veredito curto e texto longo | |
| Tema escuro como padrão, "sala de cinema" | |

## O que já existe e combina com isso
Boa parte do conceito já está aprovada; a proposta é **visual e de hierarquia**, não de conteúdo:
- Projetos como acervo com nota por critérios públicos e ficha técnica (005, FR-007, FR-008).
- Rodapé de créditos e "elenco" (002, FR-036, FR-037).
- Casos de estudo como resenhas (006).
- Capas como bloco tipográfico colorido, sem imagem de terceiros (`tech-stack.md`).

## Mudanças propostas (rascunho, sem ID definitivo)

### Na 002 (tokens e casca)
| Proposta | Mudança |
| --- | --- |
| P-C-a | **Tema escuro como padrão da primeira visita** quando o sistema não pedir nada (hoje: segue o sistema; FR-003). O claro continua disponível. |
| P-C-b | **Paleta escura "sala de cinema" própria:** fundo quase preto levemente quente (ex.: `#0F0D0C`), superfície `#1A1716`, um acento único que não seja laranja, verde, azul Letterboxd nem amarelo IMDb (candidato: vermelho-cortina `#E5484D` ou o lilás atual `#8F98FF`). Contraste recalculado em `contrast.test.ts` antes de aprovar (Q-C2). |
| P-C-c | **Cabeçalho fino e escuro** com menu em caixa alta pequena (Plex Mono), como barra de navegação de catálogo. A faixa decorativa de cinco cores (FR-038) vira uma faixa de "película" ou sai (Q-C3). |
| P-C-d | **Escala tipográfica de cartaz:** título de página grande e condensado em peso 600 da Plex Sans, metadados em Plex Mono pequena. Sem fonte nova (respeita TD-016 e o orçamento). |

### Na 005 (catálogo)
| Proposta | Mudança |
| --- | --- |
| P-C-e | **Grade de pôsteres 2:3**, 6 colunas no desktop, 3 em 390 px; o pôster é a capa tipográfica atual (título, ano, tom de fundo), nunca imagem baixada. |
| P-C-f | **Ao passar o mouse ou focar**, o pôster mostra nota em estrelas e stack, sem esconder nada de quem usa teclado ou leitor de tela (o texto existe no DOM). |
| P-C-g | **Detalhe do projeto como página de filme:** faixa de destaque com o tom da capa, pôster à esquerda, título e ano grandes, "ficha técnica" (papel = "direção", equipe = "elenco", período = "duração"), nota com a quebra por critério em barras horizontais. |
| P-C-h | **Histograma das notas** no topo do catálogo, calculado do conteúdo (P-008-g já exige números calculados, nunca digitados). Só aparece com 3 ou mais projetos avaliados (Q-C4). |

### Na 006 (casos de estudo)
| Proposta | Mudança |
| --- | --- |
| P-C-i | **Layout de resenha:** linha de veredito curta em destaque, nota, data "assistido em" (data do caso), depois o texto longo. |

### Fora desta proposta
Diário, listas, ano em revisão e busca continuam fora do MVP (`product.md`). Nenhum contador de visitante, curtida ou comentário.

## Perguntas abertas
- **Q-C1: o pedido muda o `product.md`?** *Sugestão:* não. Trocar "Não é um clone do Letterboxd" por "Não é um clone de nenhum site de cinema (Letterboxd, IMDb, Rotten Tomatoes): usa as convenções do gênero, nunca nome, logo, paleta, ícones ou layout de um deles."
- **Q-C2: acento da paleta escura.** *Sugestão:* vermelho-cortina `#E5484D` (lê "cinema", não pertence a nenhum dos três). Alternativa: manter o lilás `#8F98FF` e só escurecer o fundo.
- **Q-C3: faixa de cinco cores (FR-038).** *Sugestão:* manter, mais fina (3 px), como marca própria do site.
- **Q-C4: histograma com poucos projetos.** *Sugestão:* esconder abaixo de 3 projetos avaliados, para não parecer dado inflado.
- **Q-C5: tema claro.** *Sugestão:* manter, com o creme atual; só o padrão muda (P-C-a).
- **Q-C6: o vocabulário de cinema ("direção", "elenco") no detalhe do projeto ajuda ou atrapalha o RH?** *Sugestão:* usar o termo de cinema como rótulo pequeno e o termo de engenharia como valor visível ("Direção · papel: back-end"), para o escaneio de 60 segundos não depender da metáfora.

## Caminho depois da aprovação
1. A Duda responde Q-C1 a Q-C6.
2. As mudanças entram como nova versão dos `design.md` da 002, 005 e 006 (e, se Q-C1 for aceita, do `product.md`), com `.status` voltando para `design:draft` só nas partes tocadas, ou como uma spec nova `012-visual-cinema` (o maior prefixo hoje é 011). *Sugestão:* spec nova, para não reabrir três specs aprovadas.
3. Tarefas, aprovação e só então código, com a verificação de sempre (contraste, axe, Lighthouse, 390 px, sem JavaScript).
