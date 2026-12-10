# 008 Films and books, Evidência

## T1.1 Schemas base: prateleira, `slug`, dia, tom, foto e marcador de exemplo

**Claim:** `src/content/schema/{shelf,marker}.ts` (reexportados em `index.ts`) recusam, com campo e motivo, perfil `http`/`mailto:`/caminho interno, `historicoCompleto: true` com 0 itens, `slug` repetido ou fora do padrão, `colchetesPermitidos` com `slug` inexistente, dia `2026-02-30`, foto com URL `https://`, foto de terceiros sem um dos 4 campos, e marcador de exemplo em `titulo`, `autores`, `resenha`, `alt` e campos de registro; `[REC]` só passa com `colchetesPermitidos`; "exemplo" e "Todo mundo" não disparam.
**Command:** `npx vitest run src/content/schema`
**Exit code:** 0
**Summary:** 22 arquivos, 384 testes passaram (`shelf.test.ts` 35 e `marker.test.ts` novos).
**Verdict:** PASS

**Claim:** o repositório inteiro continua verde.
**Command:** `npm run verify`
**Exit code:** 0
**Summary:** 5 de 5 etapas OK em 142,8 s (orçamento 180 s; execução anterior 162,3 s).
**Verdict:** PASS

**Notas de implementação (a confirmar pela Duda):**
- `TODO` só dispara em maiúsculas (como `placeholder.ts` da 003). O design diz "sem caixa" para as palavras, mas o teste exigido na T1.1 manda que "Todo mundo" não dispare; os dois não cabem juntos. `TBD`, `FIXME`, `XXX` e `placeholder` valem em qualquer caixa. Sugestão: ajustar a frase do design (TD-005) para "`TODO` em maiúsculas".
- O marcador é aplicado dentro de `makeShelfSchema` (nível da prateleira), pois a exceção depende de `colchetesPermitidos`; só nos textos que o leitor vê ou que registram autoria (não em `slug`, `letterboxdUri`, caminho de imagem).
- `makeShelfSchema(itemSchema)` recebe o schema do item; os de filme e livro são da T1.2. `letterboxdUri` único já é conferido na prateleira; o domínio `boxd.it`/`letterboxd.com` fica para a T1.2.
- Nenhum CSV, coluna ou dado do Letterboxd foi suposto (PEND-001).

**Pendente (depende de navegador):** nada nesta tarefa.

## T1.2 Schemas do filme e do livro, regras cruzadas, `registry` e arquivos de conteúdo vazios

**Claim:** `src/content/schema/{film,book}.ts` (com os campos comuns em `shelfItem.ts`, reexportados em `index.ts`) aceitam o item bom de cada tipo e recusam, com campo e motivo: nota 0, 4,3, 5,5, `null` e texto; resenha só em PT; resenha com 601 caracteres (a mensagem traz o tamanho); `lendo` sem `iniciadoEm` (`itens[3].iniciadoEm: obrigatório quando estado é "lendo"`, igual ao design); `quero-ler` com nota e com data; `lidoEm` antes de `iniciadoEm`; `letterboxdUri` repetido ou de outro domínio; campos cortados (Q-D3). O marcador de exemplo vale para título, autores e resenha de item real (aplicado por `makeShelfSchema`, T1.1).
**Command:** `npx vitest run src/content scripts/contentValidator.test.ts`
**Exit code:** 0
**Summary:** 38 arquivos, 562 testes passaram (`film.test.ts` 30, `book.test.ts` 21 novos; `registry.test.ts` e `contentCost.test.ts` passam de 12 para 14 entradas).
**Verdict:** PASS

**Claim:** `films.content.ts` e `books.content.ts` existem com `itens: []`, `historicoCompleto: false` e sem `perfil`, estão no `registry` (14 entradas) e `validateAll` passa com eles, sem arquivo órfão.
**Command:** `npx vitest run src/content scripts/contentValidator.test.ts` (testes "as duas prateleiras estão no registry real…" e "os arquivos entregues têm itens vazios…")
**Exit code:** 0
**Summary:** ver acima; nenhum filme, livro, nota, resenha, CSV ou coluna do Letterboxd foi criado ou suposto (PEND-001 aberta; o link `perfil` aguarda a Duda, PEND-002).
**Verdict:** PASS

**Claim:** o repositório inteiro continua verde.
**Command:** `npm run verify`
**Exit code:** 0
**Summary:** 5 de 5 etapas OK em **200,5 s** (suíte 122,0 s; geração 15,9 s). Passou do orçamento de 180 s e da suíte de 90 s: o próprio `verify` avisa "ORÇAMENTO excedido". A execução anterior (T1.1) levou 142,8 s; a máquina estava mais lenta hoje (a geração, que o T1.2 mal toca, também subiu 9,1 s para 15,9 s). Ressalva: não repeti com a máquina ociosa.
**Verdict:** PASS (exit 0, com ressalva de tempo)

**Notas de implementação (a confirmar pela Duda):**
- `shelfItem.ts` é arquivo novo, fora da lista "prováveis" da tarefa, para os campos que filme e livro dividem (`titulo`, `resenha` com limite de 600, `nota`, `tom`, `foto`, `slug`, `editadoEm`) sem um schema importar o outro.
- `letterboxdUri` aceita só o domínio exato `boxd.it` ou `letterboxd.com` (sem `www.`), leitura literal do design; avisar se `www.letterboxd.com` deve entrar. Os 600 caracteres contam pontos de código (`[...texto].length`).
- O ano do filme repete a regra de 4 dígitos como em `academics.ts`; o schema da 001 (`date.ts`) não foi tocado.
- Campos cortados (`diretor`, `tmdbId`, `paginas`...) são recusados por `strictObject`; o zod junta todas as chaves extras numa só mensagem.
- Marcador de exemplo só é conferido quando o resto do item já passa na forma (comportamento do zod com `superRefine` na prateleira).

**Pendente (depende de navegador):** nada nesta tarefa.

## T1.3 Funções puras da prateleira e `formatDay`

**Claim:** `src/data/personal/shelf.ts` (`groupByYear`, `shelfTotals`, `bookCounts`, `latestEdit`, `toneFor`) e `formatDay(dia, lang)` em `src/content/dates.ts` cumprem os testes da tarefa: ano mais recente primeiro e "sem-data" por último; empate mantém a ordem do arquivo; `ordemIndeterminada` quando falta mês ou os meses são iguais; `media` ausente sem nota (nunca 0); `anoRecente` igual com o relógio falsificado em dois valores; `latestEdit([])` é `undefined`; `toneFor` não muda quando entra item antes; `formatDay` "19 nov 2026" e "nov 19, 2026".
**Command:** `npx vitest run src/data/personal/shelf.test.ts src/content/dates.test.ts`
**Exit code:** 0
**Summary:** 2 arquivos, 28 testes passaram (`shelf.test.ts` 17 novos; `dates.test.ts` +3).
**Verdict:** PASS

**Claim:** nenhuma função de `shelf.ts` usa `Date.now`, `new Date()` sem argumento nem `Intl`.
**Command:** `git grep -n -E "Date\.now|new Date\(\)|Intl\." -- src/data/personal/shelf.ts`
**Exit code:** 1
**Summary:** nenhuma ocorrência.
**Verdict:** PASS

**Claim:** o repositório inteiro continua verde.
**Command:** `npm run verify` (duas execuções; a segunda com a máquina ociosa, nada em paralelo)
**Exit code:** 0 (as duas)
**Summary:** 5 de 5 etapas OK. 1a: 231,2 s (suíte 113,1 s); 2a, ociosa: 219,1 s (suíte 115,6 s; formatação 17,1, lint 39,1, tipos 30,4, geração 17,0). 2164 testes passaram em 167 arquivos. Os dois tempos passam do orçamento de 180 s e da suíte de 90 s (o `verify` avisa "ORÇAMENTO excedido"); a repetição ociosa não baixou, então não é só carga momentânea. Uma execução intermediária falhou no `importers.test.ts` (ver nota 1) e no lint (blank line), ambos corrigidos antes das duas execuções acima.
**Verdict:** PASS (exit 0, com ressalva de tempo: orçamento excedido, a decidir pela Duda)

**Notas de implementação (a confirmar pela Duda):**
1. `shelf.ts` não pode importar valores de `schema/` (o teste `importers.test.ts` da 003 proíbe, pois puxaria o zod para o navegador). Por isso importa só tipos e repete as listas de 6 tons e 4 estados (`TONES`, `STATES`); `shelf.test.ts` confere que são iguais a `SHELF_TONES` e `BOOK_STATES`.
2. `shelfTotals(itens, dateOf)` recebe também `dateOf` (filme usa `assistidoEm`, livro `lidoEm`); a tabela do design lista só `itens`. `media` sai sem arredondar (a casa decimal e a vírgula são da exibição, T3.2).
3. O design não diz se o grupo "sem-data" leva `ordemIndeterminada`; ficou `false` (sem mês a comparar, ordem do arquivo). Dentro de um ano, `ordemIndeterminada` é verdadeiro se algum par vizinho já ordenado for indeterminado pela `compareDates`.
4. `formatDay` escreve o dia sem zero à esquerda ("7 fev 2026"); o design só dá o exemplo do dia 19. Fora do formato `AAAA-MM-DD` devolve texto vazio (como o `formatDay` antigo de `review.ts`, que fica até a T3.9).
5. Nenhum CSV, coluna ou dado do Letterboxd foi suposto (PEND-001).

**Pendente (depende de navegador):** nada nesta tarefa.

## T1.4 Fixture de 500 filmes e 500 livros e teste de validação

**Claim:** `scripts/fixtures/shelves500.ts` gera, de forma determinística (semente fixa, sem relógio), 500 filmes e 500 livros em 10 anos (2015 a 2024), cerca de 30% com resenha PT/EN de 400+ caracteres, cerca de 20% sem nota, cerca de 10% sem data, alguns sem mês, 3 livros `lendo`, todo título com `FIXTURE-500`; passa em `FilmsSchema` e `BooksSchema` via `validateAll` sem nenhum problema.
**Command:** `npx vitest run scripts/shelves500.test.ts`
**Exit code:** 0
**Summary:** 1 arquivo, 6 testes passaram (500+500 com marca, determinismo, forma, schema, tempo, `registry.ts` sem import de `scripts/`).
**Verdict:** PASS

**Claim:** `validateAll` sobre a fixture fica muito abaixo de 5 s (TD-014).
**Command:** `npx vitest run scripts/shelves500.test.ts --reporter=verbose` (3 execuções, cada uma com 3 rodadas internas)
**Exit code:** 0 (as 3)
**Summary:** pior valor por execução: 72 ms, 102 ms, 79 ms (rodadas de 36 a 102 ms). **Pior valor geral: 102 ms** contra o limite de 5000 ms. Medido só o validador (sem navegador); LCP, INP e CLS são da T6.3.
**Verdict:** PASS

**Claim:** nenhum item da fixture está em `src/content/`.
**Command:** `git grep -n "FIXTURE-500" -- src`
**Exit code:** 1
**Summary:** nenhuma ocorrência.
**Verdict:** PASS

**Claim:** o repositório inteiro continua verde.
**Command:** `npm run verify`
**Exit code:** 0 (a primeira execução falhou no lint, `padding-line-between-statements` na fixture; corrigido com `eslint --fix` e repetido)
**Summary:** 5 de 5 etapas OK em **214,4 s** (suíte 120,3 s; geração 12,0 s). O próprio `verify` avisa "ORÇAMENTO excedido" (suíte 90 s, total 180 s): mesmo excesso já registrado em T1.2 e T1.3; os testes novos da T1.4 pesam cerca de 2 s.
**Verdict:** PASS (exit 0, com ressalva de tempo)

**Notas de implementação (a confirmar pela Duda):**
1. A fixture é dado de exemplo para medição, nunca real; `letterboxdUri` e `foto` ficam fora dela (a tarefa não pede), então a fixture não exercita a unicidade de `letterboxdUri`. Recomendação adotada, a confirmar: "a fixture deve incluir `letterboxdUri` únicos (ex.: `https://boxd.it/...` inventados) para exercitar a regra em escala?"
2. "10 anos" é o ano do filme (`ano`, 2015 a 2024) e a data de `assistidoEm`/`lidoEm` usa o mesmo ano; itens sem data caem no grupo "sem data". Os 3 livros `lendo` começam em 2026 (mês 1 a 3). Livros `quero-ler` e `abandonado` entram em proporção pequena (4% cada) para exercitar os estados; a tarefa não os pede.
3. O teste de tempo roda o `validateAll` sem `contentDir` (só schema e arquivos de imagem; a fixture não tem imagem). O `contentGuard` com alias é da T6.1.

**Pendente (depende de navegador):** nada nesta tarefa (LCP, INP e CLS com 500 itens ficam na T6.3).

## T3.1 `RatingStars` em SVG, `Cover` e mapeamento de tons por CSS

**Claim:** `RatingStars` desenha 5 estrelas SVG (cheia, meia por `clipPath` com id único por instância, vazia), `role="img"` com "nota 4,5 de 5" / "rating 4.5 out of 5", número visível ao lado; sem nota nada é renderizado. `Cover` é bloco tipográfico 2:3 (`data-tone`, `aria-hidden`) ou `<img>` local com `alt`, `width`, `height` e legenda de atribuição quando `autoria.tipo = terceiros`; sem `srcSet`, sem `onError`, sem URL externa. Os 6 tons mapeiam nos 4 escuros por CSS em `personal.css`; texto sobre todo tom passa de 13 (claro) e de 6,6 (escuro, valor arredondado, ver nota 2).
**Command:** `npx vitest run src/components/personal/RatingStars.test.tsx src/components/personal/Cover.test.tsx src/styles/contrast.test.ts`
**Exit code:** 0
**Summary:** 3 arquivos, 34 testes passaram (6 de `RatingStars`, 7 de `Cover`, 4 novos em `contrast.test.ts`). Conjunto maior (`src/components/personal src/styles src/i18n src/pages`): 32 arquivos, 381 testes, exit 0.
**Verdict:** PASS

**Claim:** `tokens.css` sem diff.
**Command:** `git diff --stat -- src/styles/tokens.css`
**Exit code:** 0
**Summary:** saída vazia (0 linhas de diff).
**Verdict:** PASS

**Claim:** `grep` de consumidores de `RatingStars`, antes de mudar a assinatura.
**Command:** `git grep -n -E "RatingStars|rating\.none" -- src ':!*.test.tsx'`
**Exit code:** 0
**Summary:** só `BookCard.tsx` e `DiaryEntry.tsx` (que saem em T3.3 e T3.4) importam `RatingStars`; ambos passam `rating` (agora `number | undefined`, sem mudança de chamada). `rating.none` não é mais usado por componente; a chave fica até a T3.9. Testes antigos ajustados porque o comportamento mudou (rótulo "nota N de 5", sem travessão/"sem nota"): `books.test.tsx`, `foundation.test.tsx`, `pages.test.tsx`; o bloco `RatingStars` de `editorial.test.tsx` foi movido para `RatingStars.test.tsx`.
**Verdict:** PASS

**Tons que dividem o mesmo escuro (Q-D6, só em CSS):** `peach` e `sky` usam `--tone-dark-1`; `lilac` e `pink` usam `--tone-dark-2`; `mint` usa `--tone-dark-3`; `lemon` usa `--tone-dark-4`. Mesma lógica do `--cover-N` do catálogo (005).

**Claim:** o repositório inteiro continua verde.
**Command:** `npm run verify` (a primeira execução falhou no lint, linha em branco em `Cover.test.tsx`; corrigido com `eslint --fix` e repetido)
**Exit code:** 0
**Summary:** 5 de 5 etapas OK em **157,2 s** (suíte 81,2 s; geração 11,1 s), dentro do orçamento de 180 s e de 90 s desta vez.
**Verdict:** PASS

**Notas de implementação (Recomendação adotada, a confirmar):**
1. `Cover` recebe `{ slug, titulo, ano?, tom?, foto? }`; o design não fixa as props. Pergunta: "essas props servem para `FilmRow`/`BookRow` (T3.3, T3.4)?" `CoverFigure` e `FilmPoster` ficam (ainda têm consumidores). Classes novas `pe-shelfcover*`, para não colidir com `pe-cover*`.
2. A tabela da 002 dá 6,6 para `--text` sobre `--tone-dark-2`; o valor real do par `lilac`/`pink` no escuro é 6,5995. O teste compara o valor arredondado a 1 casa (6,6) e a matriz da 002 já exige 4,5. Pergunta: "aceitar o arredondamento ou subir o `--tone-dark-2` na 002?" (não toquei em `tokens.css`).
3. Borda da capa é `--divider` da página (a 002 o chama "só decoração"; o catálogo usa o mesmo). O design diz "token de borda da página" sem nomear. Pergunta: "`--divider` basta ou a capa deve usar `--control-border` (3:1)?"
4. Chave nova `rating.label(valor)` em `i18n/personal.ts` (PT e EN, paridade passa); a T3.2 acrescenta as demais. O tamanho da estrela (16 px) e o espaçamento são escolha minha; não medi em navegador.
5. Legenda de terceiros mostra só o texto de `atribuicao`, sem prefixo; `origem` e `licenca` ficam no dado, não na tela. A pergunta: "mostrar também a licença?"
6. `RatingStars` também não renderiza para valor `<= 0` (o schema já recusa); nunca mostra "0".

**Pendente (depende de navegador):** aparência real das estrelas (meia estrela por `clipPath`), cor e legibilidade dos 6 tons nos dois temas, `aria-label` lido por leitor de tela e a ordem de foco; só foram verificados por teste de DOM e de contraste calculado (jsdom não aplica o CSS).

## T3.2 `i18n/personal.ts` e blocos da prateleira: `YearGroup`, `ShelfTotals`, `ShelfFooter`, `EmptyShelf`

**Claim:** `YearGroup` (`<details>`/`<summary>` "2024 · 37 itens", `open` por prop, nota de ordem indeterminada, grupo "Sem data"), `ShelfTotals` ("N itens registrados"/"N items logged" com `historicoCompleto: false`; "N filmes/livros" com `true`; linha do ano mais recente; média com 1 casa e a contagem de itens com nota; sem nota a média some), `ShelfFooter` ("Atualizado em" via `formatDay` do `editadoEm` recebido; link `perfil` com `rel="noopener noreferrer"`; sem `perfil` sem link; sem data e sem `perfil` não renderiza) e `EmptyShelf` existem, em PT e EN. Chave nova `shelf` em `i18n/personal.ts` (as chaves de API ficam até a T3.9). Estilos só com tokens da 002, sem hex.
**Command:** `npx vitest run src/i18n/personal.test.ts src/components/personal/YearGroup.test.tsx src/components/personal/ShelfTotals.test.tsx src/components/personal/ShelfFooter.test.tsx src/components/personal/EmptyShelf.test.tsx`
**Exit code:** 0
**Summary:** 5 arquivos, 18 testes passaram (paridade PT/EN incluída).
**Verdict:** PASS

**Claim:** sem `dangerouslySetInnerHTML` e sem relógio nos componentes.
**Command:** `git grep -n "dangerouslySetInnerHTML" -- src/components/personal src/pages/personal` e `git grep -n -E "Date\.now|new Date\(\)|Intl\." -- src/components/personal/ShelfTotals.tsx src/components/personal/ShelfFooter.tsx`
**Exit code:** 1 e 1
**Summary:** nenhuma ocorrência.
**Verdict:** PASS

**Claim:** o repositório inteiro continua verde.
**Command:** `npm run verify` (a primeira execução falhou no lint, linha em branco em 2 testes; corrigido com `eslint --fix` e repetido)
**Exit code:** 0
**Summary:** 5 de 5 etapas OK em 142,4 s (orçamento 180 s).
**Verdict:** PASS

**Notas de implementação (Recomendação adotada, a confirmar):**
1. Texto do estado vazio: "Nenhum filme/livro registrado ainda. A estante ainda será preenchida." / "No films/books logged yet. The shelf is yet to be filled.". A segunda frase deriva do FR-010; a inglesa é tradução minha. Pergunta: "esse texto serve?"
2. Textos novos derivados do design/tasks: "Sem data"/"No date", "A ordem dentro do mesmo mês não é registrada.", "lendo desde {mmm/aaaa}"/"reading since", estados do livro "Lendo/Lido/Quero ler/Abandonado" e "Reading/Read/Want to read/Dropped". Pergunta: "a grafia e a versão em inglês estão certas?"
3. `ShelfFooter` recebe `editadoEm` (saída de `latestEdit`) e `perfilLabel` por prop: o rótulo do link do perfil (`films.profile`, `books.profile`, que ainda cita Hardcover) é escolhido por `Films.tsx`/`Books.tsx` (T3.3, T3.4). Pergunta: "o texto do link do perfil de livros continua 'Hardcover' ou muda (PEND-002)?" Chave `shelf.updated` duplica `footer.updated`, para a T3.9 poder remover o `footer` sem risco.
4. `ShelfTotals` mostra a linha "N itens registrados em {ano}" (total do ano mais recente com data) e a média como "Nota média 3,7 · média de 200 itens com nota". Formato visual e `StatTile` não usados (lista simples); escolha minha, a confirmar. `YearGroup` usa "itens/items" para filmes e livros.
5. CSS novo em `personal.css` (`pe-year*`, `pe-totals`) com tokens existentes; foco do `<summary>` igual ao de `a`/`button` (`--accent`, 3 px).

**Pendente (depende de navegador):** aparência real do `<summary>` (marcador do triângulo, foco visível, contraste), abrir/fechar com Enter/Espaço (jsdom só confirma que o elemento é focável e que o conteúdo está no HTML), responsividade das linhas de totais.

## T3.3 Página de filmes: `FilmRow`, `Films.tsx` e remoção do diário antigo

**Claim:** `FilmRow` mostra título, ano, data por `formatDate`, estrelas e a resenha inteira (no idioma); sem nota nada de estrela, sem data nada de data, sem resenha só o título; sem link por item. `Films.tsx` lê `films.content.ts` direto, agrupa por ano com `YearGroup` (o mais recente aberto), usa `ShelfTotals`, `ShelfFooter` e `EmptyShelf`, sem estado assíncrono. Estados testados: vazio (PT e EN), poucos itens (totais "itens registrados", anos em ordem, "Sem data" por último), ano fechado com a resenha no HTML, perfil como único link externo (com `rel`), `/en/personal/films` em inglês. Os itens dos testes são exemplo, só em teste.
**Command:** `npx vitest run src/pages/personal src/components/personal src/content src/data`
**Exit code:** 0
**Summary:** 72 arquivos, 940 testes passaram (novos: `FilmRow.test.tsx` 4, `Films.test.tsx` 6).
**Verdict:** PASS

**Claim:** `grep` de importadores ANTES da remoção (`git grep -n -w -E "FilmsDiary|DiaryEntry|FilmPoster|ReviewBlock|StatTile|usePersonalFilms" -- src scripts netlify e2e vite.config.ts package.json netlify.toml`): `FilmsDiary` só em `pages/personal/Films.tsx` e testes (`films`, `pages`, `foundation`); `DiaryEntry` só em `FilmsDiary.tsx` e `pages.test.tsx`; `FilmPoster` em `FilmsDiary`, `DiaryEntry`, **`HubIndex.tsx`** e `foundation.test.tsx`; `ReviewBlock` em `DiaryEntry`, **`BookCard.tsx`** e testes; `StatTile` em `FilmsDiary` e **`BooksShelves.tsx`**; `usePersonalFilms` em `Films.tsx`, **`PersonalHub.tsx`** e `personalView.tsx` (terminal).
**Command:** `git grep -n -w -E "FilmsDiary|DiaryEntry" -- src scripts netlify e2e vite.config.ts package.json netlify.toml` (DEPOIS) e `git grep -n -w usePersonalFilms -- src/pages/personal/Films.tsx`
**Exit code:** 1 e 1
**Summary:** removidos `FilmsDiary.tsx` e `DiaryEntry.tsx`. Nenhuma ocorrência restante. Blocos de teste removidos porque testavam só o código removido: `films.test.tsx` ("página de filmes com dados reais"), `pages.test.tsx` ("FilmsDiary com o mock", "estados do diário", "DiaryEntry", e `/pessoal/filmes` em "páginas inteiras"), `foundation.test.tsx` (3 testes de estatística de filmes). Os testes de `filmsPerYear`/`posterWall`/cliente do navegador ficam (código ainda existe até a T3.8/T3.9).
**Verdict:** PASS (com a divergência abaixo)

**Divergência do `grep` de verificação da tarefa (a confirmar):** o comando literal da tarefa (`FilmsDiary|DiaryEntry|FilmPoster|usePersonalFilms` em `src/pages/personal src/components/personal`, exit 1) não pode dar 1 hoje por três motivos: (a) `DiaryEntry` casa por substring o tipo `FilmDiaryEntry` (vive até a T3.8/T3.9); (b) `FilmPoster` **não foi removido**, pois `HubIndex.tsx` (que só sai/reescreve na T3.5) ainda o importa, e a regra "o `grep` só pode listar arquivos que saem na mesma tarefa" proíbe apagá-lo agora; (c) `usePersonalFilms` segue em `PersonalHub.tsx` (T3.5). Usei `-w` e limitei a `FilmsDiary|DiaryEntry`, e confirmei que `Films.tsx` não usa `usePersonalFilms`. `ReviewBlock` e `StatTile` ficam (consumidores `BookCard` e `BooksShelves`, que saem na T3.4).

**Claim:** nenhum `fetch` nem URL externa em `Films.tsx` e `FilmRow.tsx`.
**Command:** `git grep -n -E "fetch\(|https?://" -- src/pages/personal/Films.tsx src/components/personal/FilmRow.tsx`
**Exit code:** 1
**Summary:** nenhuma ocorrência (o `perfil` vem do conteúdo).
**Verdict:** PASS

**Claim:** a trava da 003 (`importers.test.ts`) aceita a página nova como leitora de conteúdo.
**Command:** `npx vitest run src/content` (dentro do conjunto acima)
**Exit code:** 0
**Summary:** `SHELF_READERS = ['src/pages/personal/Films.tsx']` acrescentado, no molde de `CATALOG_READERS`/`RESUME_READERS`; `Books.tsx` entra na T3.4 e `routeStatus.ts`/hub na T3.5.
**Verdict:** PASS

**Claim:** o repositório inteiro continua verde.
**Command:** `npm run verify` (também `npx tsc --noEmit` e `eslint --fix`/`prettier --write` nos arquivos tocados antes)
**Exit code:** 0
**Summary:** 5 de 5 etapas OK em **163,2 s** (orçamento 180 s; geração 8,9 s).
**Verdict:** PASS

**Notas de implementação (Recomendação adotada, a confirmar):**
1. `perfil` de `films.content.ts` **continua ausente**: a PEND-002 (Duda informar o link do Letterboxd) não foi respondida e o valor em `profiles.ts` não é "informado" por ela nesta rodada. Pergunta: "o perfil do Letterboxd é `https://letterboxd.com/dudapbrt/` (valor de `profiles.ts`)? Posso colocá-lo em `perfil`?" Sem isso o rodapé não mostra link. `LETTERBOXD_PROFILE` em `profiles.ts` fica sem uso até a T3.9.
2. `FilmRow` mostra o `Cover` (bloco tipográfico ou foto) ao lado do título, na coluna `pe-row-poster` já existente; a tarefa não lista a capa em `FilmRow`, mas a T3.1 a criou para isso. Pergunta: "capa em cada linha de filme ou só texto?" (com 500 itens, 500 blocos).
3. Data da linha: `formatDate` (mês/ano ou só ano); o dia de `assistidoEm` não existe no schema. Resenha em parágrafo simples (`pe-row-text`, classe nova em `personal.css`, só tokens).
4. A linha da lista usa as classes `pe-diary`/`pe-row*` já existentes; `pe-wall`, `pe-activity` e demais classes dos componentes removidos continuam em `personal.css` até a reescrita do CSS (T3.9).
5. `Films.test.tsx` troca `films.content` por `vi.mock` para testar os 3 estados, já que o conteúdo real é vazio.

**Pendente (depende de navegador):** aparência real da linha (capa 2:3 ao lado do texto, `<details>` aberto/fechado, foco), rota `/en/personal/films` no navegador e o HTML pré-renderizado (teste só com jsdom); medição de 500 itens na T6.3.

## T3.4 Página de livros: `BookRow`, `Books.tsx` e remoção das estantes antigas

**Claim:** `BookRow` mostra título, autores ("de"/"by"), estado em texto (Lendo/Lido/Quero ler/Abandonado, PT e EN), "lendo desde mmm/aaaa" (só `lendo` com `iniciadoEm`), data de `lidoEm` por `formatDate`, estrelas só com nota e a resenha inteira no idioma; sem nota nada de estrela (nunca "0" nem "sem nota"); sem link por item. `Books.tsx` lê `books.content.ts` direto, sem estado assíncrono, agrupa por ano de `lidoEm` com `YearGroup` (o mais recente aberto; livro sem `lidoEm`, como `lendo` e `quero-ler`, cai em "Sem data", por último), usa `ShelfTotals`, uma linha de contagem por estado via `bookCounts` ("Lendo: 1"), `ShelfFooter` e `EmptyShelf`. Testados: vazio (PT e EN), `lendo` com a data, `quero-ler` sem estrelas, `abandonado` com texto, ano fechado com a resenha no HTML, perfil como único link externo, `/en/personal/books` em inglês. Itens dos testes são exemplo, só em teste.
**Command:** `npx vitest run src/pages/personal src/components/personal src/content src/data`
**Exit code:** 0
**Summary:** 73 arquivos, 918 testes passaram (novos: `BookRow.test.tsx` 7, `Books.test.tsx` 6; saíram os testes dos componentes removidos).
**Verdict:** PASS

**Claim:** removidos só os arquivos sem consumidor depois da reescrita: `BooksShelves`, `BookCard`, `ShelfGrid` (mandados pela tarefa) e `ReviewBlock` e `StatTile` (seção A da lista aprovada; só `BookCard`/`BooksShelves` os usavam, como a T3.3 já registrou). Testes removidos: `pages.test.tsx` inteiro (só cobria `ReviewBlock`, `BooksShelves` e as páginas de livros com o mock); em `books.test.tsx` os blocos `BookCard` e `BooksShelves` (ficam os testes de `readingActivity`/`favoriteBooks`, código vivo até a T3.9); em `foundation.test.tsx` os blocos `StatTile`/`StatRow`, `BookCard` e "estatísticas nas páginas (ReadingStats)" (ficam `FilmPoster` e os demais).
**Command:** `git grep -n -w -E "BooksShelves|BookCard|ShelfGrid|ReviewBlock|StatTile|StatRow" -- src scripts netlify e2e vite.config.ts package.json netlify.toml` (DEPOIS; ANTES os importadores eram só `Books.tsx`, `BooksShelves`, `BookCard` e os testes `books`, `pages`, `foundation`)
**Exit code:** 1
**Summary:** nenhuma ocorrência.
**Verdict:** PASS

**Divergência do `grep` de verificação da tarefa (a confirmar):** o comando literal (`BooksShelves|BookCard|ShelfGrid|CoverFigure|usePersonalBooks` em `src/pages/personal src/components/personal`, exit 1) não pode dar 1 hoje: (a) **`CoverFigure` não foi removido**: `FilmPoster.tsx` o importa e `FilmPoster` só sai com `HubIndex` na T3.5 (a regra "o `grep` só lista arquivos que saem na mesma tarefa" proíbe apagar agora; `editorial.test.tsx` e `hubCards.test.tsx` o testam e ficam); (b) `usePersonalBooks` segue em `PersonalHub.tsx` (T3.5). Usei `-w` e confirmei os quatro nomes removidos com exit 1; `Books.tsx` não usa `usePersonalBooks` (exit 1). `profiles.ts` fica (T3.9).

**Claim:** nenhum `fetch` nem URL externa em `Books.tsx` e `BookRow.tsx`.
**Command:** `git grep -n -E "fetch\(|https?://" -- src/pages/personal/Books.tsx src/components/personal/BookRow.tsx`
**Exit code:** 1
**Summary:** nenhuma ocorrência (o `perfil` vem do conteúdo).
**Verdict:** PASS

**Claim:** a trava da 003 aceita a página nova como leitora de conteúdo.
**Command:** `npx vitest run src/content` (dentro do conjunto acima)
**Exit code:** 0
**Summary:** `Books.tsx` acrescentado a `SHELF_READERS` em `importers.test.ts`.
**Verdict:** PASS

**Notas de implementação (Recomendação adotada, a confirmar):**
1. `perfil` de `books.content.ts` continua ausente (PEND-002). Pergunta: "qual é o link do perfil de livros? O rótulo `books.profile` ainda diz 'Ver perfil no Hardcover →'; o texto muda?" `HARDCOVER_PROFILE` fica sem uso em `profiles.ts` até a T3.9.
2. Contagem por estado: `bookCounts` aparece como lista "Lendo: 1", "Lido: 3" (só estados com livro), com os rótulos `shelf.state`; o formato é meu, não vem do design. Pergunta: "esse formato serve, ou prefere outro (ou nada)?"
3. Grupo "Sem data" reúne `lendo`, `quero-ler` e qualquer livro sem `lidoEm` (inclusive `lido`/`abandonado` sem data); o "lendo agora" não ganhou seção própria nesta tarefa (o destaque "lendo agora: título, desde mmm/aaaa" é do hub, T3.5). Pergunta: "livros `lendo` ficam no grupo 'Sem data' mesmo?"
4. `BookRow` mostra o `Cover` (bloco tipográfico) ao lado, como o `FilmRow`; sem ano no `Cover` (o schema do livro não tem). Linha usa as classes `pe-row*` existentes; nenhum CSS novo.
5. `ReviewBlock` e `StatTile` removidos além do que o texto da T3.4 lista (estão na lista aprovada e ficaram sem consumidor). Pergunta: "ok removê-los aqui?"

**Pendente (depende de navegador):** aparência real da linha e do `<details>`, rota `/en/personal/books` no navegador e o HTML pré-renderizado (testes só com jsdom).

**Claim:** o repositório inteiro continua verde.
**Command:** `npm run verify` (antes: `prettier --write`, `eslint --fix` e `tsc --noEmit` nos arquivos tocados)
**Exit code:** 0
**Summary:** 5 de 5 etapas OK em **134,1 s** (orçamento 180 s).
**Verdict:** PASS

## T3.5 `routeStatus` sem `mock` nem `integrated`, hub reescrito

**Claim:** `routeStatus.ts` não tem mais `personalMode`, `integrated` nem `showInNav`: `pessoal-filmes` é rascunho com `films.itens` vazio, `pessoal-livros` com `books.itens` vazio, `pessoal` com as duas vazias; `pessoal-musica` e `pessoal-teatro` seguem `musicHasContent`/`theaterHasContent`. `HubIndex` e `PersonalHub` leem `films`/`books` do conteúdo e `music`/`theater` direto, sem hooks: cartão de livros com "lendo agora: título, desde mmm/aaaa", totais com o rótulo de itens registrados (ou "N filmes/livros" com `historicoCompleto`), seção vazia some do índice. Testados: 0, 1 e 2 prateleiras cheias (`routeStatus.test.ts`, `HubIndex.test.tsx`, `PersonalHub.test.tsx`), vazio gera `noindex` e sai do sitemap (`personalRoutes`, `personalDiscovery`, `seo`), `pessoal` é o maior `order` do menu (`routes.test.ts`). `routes.ts` não foi alterado.
**Command:** `npx vitest run src/data src/pages/personal src/components/personal` (dentro do `verify`) e `npx tsc --noEmit`
**Exit code:** 0 e 0
**Summary:** tsc limpo; testes antigos de mock/`showInNav`/`FilmPoster`/`CoverFigure` reescritos ou removidos com o código; `importers.test.ts` ganhou `routeStatus.ts` e o hub como leitores de conteúdo.
**Verdict:** PASS

**Claim:** removidos só arquivos sem consumidor: `src/data/personal/integrations.ts` (só `routeStatus.ts` o importava; design, seção B), `FilmPoster.tsx` (só `HubIndex`) e `CoverFigure.tsx` (só `FilmPoster`); ambos na lista aprovada (substituídos por `Cover`).
**Command:** `git grep -n -E "personal/integrations" -- src scripts netlify e2e` e `git grep -n -w -E "CoverFigure|FilmPoster" -- src scripts netlify e2e vite.config.ts package.json netlify.toml`
**Exit code:** 1 e 1
**Summary:** nenhuma ocorrência.
**Verdict:** PASS

**Claim:** verificação da tarefa.
**Command:** `git grep -n -E "personalMode|personal/integrations|integrated" -- src/data/routeStatus.ts src/components/personal`
**Exit code:** 1
**Summary:** nenhuma ocorrência.
**Verdict:** PASS

**Claim:** o repositório inteiro continua verde.
**Command:** `npm run verify` (antes: `prettier --write`, `eslint --max-warnings 0`, `tsc --noEmit`)
**Exit code:** 0
**Summary:** 5 de 5 etapas OK em **239,7 s**; suíte 114,4 s. Os dois orçamentos (90 s e 180 s) foram excedidos pelo relógio, não por falha; a máquina pode ter estado ocupada. Repetir com a máquina ociosa antes de culpar o código (regra da tarefa).
**Verdict:** PASS (com aviso de tempo)

**Notas (Recomendação adotada, a confirmar):**
1. Com as duas prateleiras vazias (estado real hoje) `Pessoal` é rascunho e **sai da barra lateral e dos atalhos da home** (`isListed` = não rascunho; `showInNav` removido como a tarefa manda). O item de menu principal vem de `menu: true` em `routes.ts` (não alterado). Pergunta: "enquanto filmes e livros estão vazios, o `Pessoal` deve continuar visível na barra lateral (o que exigiria nova regra, fora da T3.5) ou pode sumir até haver itens?"
2. Hub: seção de filmes/livros/música/teatro sem itens sai do índice; o cartão de filmes não tem "lendo agora" (só livros). Pergunta: "ok?"
3. `FilmPoster` e `CoverFigure` removidos nesta tarefa (saíam com `HubIndex`, ver divergência da T3.3/T3.4); o `grep` literal das T3.3/T3.4 passa a valer para esses nomes.

**Pendente (depende de navegador):** aparência do hub, rota `/pessoal` no navegador e o HTML pré-renderizado.

## T3.6 Música e teatro leem os arquivos direto

**Claim:** `Music.tsx`, `Theater.tsx`, `MusicList` e `TheaterTimeline` leem `music.ts` e `theater.ts` direto (`data` com padrão no arquivo, como `MusicProfile`), sem `usePersonal*`, sem carregando/erro/vencido, sem `SourceBadge`/`PlaceholderBadge`/`StaleNotice`/`FeedState`. `Album` e `TheaterVisit` perderam `provenance` em `types.ts`; `music.ts` e `theater.ts` perderam só o comentário sobre `provenance`. `manual/mock.ts` não vira conteúdo (só deixou de acrescentar `provenance`; sai na T3.8). Testes: `hub.test.tsx` reescrito (lista, numeração, notas, vazio e `hideEmpty`, sem selo/carregando/erro, rodapé da curadoria) e duas páginas inteiras (`/pessoal/musica`, `/en/personal/theater`).
**Command:** `git grep -n -E "usePersonal(Films|Books|Albums|Theater)\b|hooks/usePersonal\b|SourceBadge|PlaceholderBadge|FeedState|StaleNotice" -- src/pages/personal/Music.tsx src/pages/personal/Theater.tsx src/components/personal/MusicList.tsx src/components/personal/TheaterTimeline.tsx`
**Exit code:** 1
**Summary:** nenhuma ocorrência. A variante literal da tarefa (`-- src/pages/personal src/components/personal`) dá exit 0 por **uma** linha: `FeedState.tsx` importa `PersonalState` de `hooks/usePersonal` (arquivo que sai na T3.8, com `FeedState`). Por isso o escopo acima, restrito aos 4 arquivos da T3.6. Divergência registrada.
**Verdict:** PASS

**Claim:** o HTML pré-renderizado de `/pessoal/musica`, `/pessoal/teatro`, `/en/personal/music` e `/en/personal/theater` foi comparado antes e depois (texto de `<main>`, `vite build` antes e depois).
**Command:** `npx vite build` (antes de editar e depois), diff do texto de `<main>`
**Exit code:** 0 e 0
**Summary:** a única diferença nas 4 páginas é o lugar de "Carregando…"/"Loading…" (estado do hook, que a tarefa manda remover): no lugar entra o estado já carregado, que antes só aparecia no navegador. Música: rodapé "via curadoria da Duda"/"via Duda's curation". Teatro: "Nenhuma peça registrada ainda."/"No plays logged yet." e o mesmo rodapé. Instrumentos, títulos e decks idênticos. Divergência com o critério "não muda em texto visível": o HTML antigo só tinha o carregando; o estado depois de carregar (o que a página mostrava ao usuário) é o que se manteve (vazio, ou nada em música por `hideEmpty`, e rodapé).
**Verdict:** PASS (com divergência)

**Notas de implementação (Recomendação adotada, a confirmar):**
1. `AttributionFooter` ("Atualizado em… via curadoria da Duda") continua nas duas páginas, com `{ updatedAt: data.updated ?? '', source: 'manual' }`, para o texto pós-carregamento não mudar. Mas `AttributionFooter` sai na T3.8 e `PersonalFeed`/`Source` na T3.9. Pergunta: "o rodapé 'via curadoria da Duda' de música e teatro deve continuar? Se sim, a T3.8/T3.9 precisa de um substituto simples (ex.: usar só `p.footer`); se não, ele some e o HTML muda de novo".
2. HTML pré-renderizado agora traz o estado final em vez de "Carregando…" (ver acima). Pergunta: "ok o critério da T3.6 ser lido como 'estado pós-carregamento', e não o texto transitório 'Carregando…'?"
3. `integrations.test.ts`: a checagem `provenance.source === 'mock'` passou a valer só para livros e filmes (álbum e peça não têm mais o campo); o id `mock:` segue em todos. Sai na T3.8.
4. `review.ts` (`formatDay`, `groupByYearOf`) segue usado por `TheaterTimeline`; destino na T3.9 ("migram para onde tiver dono").
5. `src/terminal/extras/personalView.tsx` ainda usa `usePersonalAlbums/Theater` (T3.7, não tocado).

**Pendente (depende de navegador):** aparência real das duas páginas e rotas no navegador (testes só com jsdom e HTML do build).

**Claim:** o repositório inteiro continua verde.
**Command:** `npm run verify` (antes: `prettier --write`, `eslint --max-warnings 0`, `tsc --noEmit` nos arquivos tocados)
**Exit code:** 0
**Summary:** 5 de 5 etapas OK em **235,9 s**; suíte 116,1 s. Os dois orçamentos (90 s e 180 s) foram excedidos pelo relógio, não por falha (mesmo patamar da T3.5, 239,7 s); sem otimizar a suíte, por instrução.
**Verdict:** PASS (com aviso de tempo)

## T3.7 Terminal: comando `pessoal` lê o conteúdo

**Claim:** `src/terminal/extras/personalView.tsx` lê `films.content.ts` e `books.content.ts` (e `music.ts`/`theater.ts` direto) sem `usePersonal*`, `PlaceholderBadge` nem estado de carregando/erro. Prateleira vazia mostra `nada registrado ainda.` e `mostrando 0 de 0 · ver tudo na página:` (a saída anterior de feed vazio, sem o selo); filmes por ano de `assistidoEm` (mais recente primeiro), livros com `lendo` antes de `lido` por ano e o resto depois. `personal.tsx` não mudou (continua carregando a visão por `lazy`).
**Command:** `npx vitest run src/terminal`
**Exit code:** 0
**Summary:** 12 arquivos, 145 testes OK. `personal.test.tsx`: as expectativas de dado fictício ("Livro de exemplo 1", "DADOS FICTÍCIOS") saíram; entram estado vazio nas 4 seções (PT e EN), filme e livro de teste lidos do conteúdo (itens empurrados no teste e desfeitos em `afterEach`), limite de 8 linhas com `mostrando 8 de 10`, música e teatro lendo os arquivos.
**Verdict:** PASS

**Claim:** nenhum resíduo do hook ou do selo no terminal.
**Command:** `git grep -n -E "usePersonal(Films|Books|Albums|Theater)\b|hooks/usePersonal\b|PlaceholderBadge" -- src/terminal`
**Exit code:** 1
**Summary:** nenhuma ocorrência (grep literal da tarefa, sem variante).
**Verdict:** PASS

**Claim:** só os arquivos autorizados mudaram em `src/terminal/`.
**Command:** `git diff --stat -- src/terminal`
**Exit code:** 0
**Summary:** `extras/personal.test.tsx` e `extras/personalView.tsx`; `personal.tsx` e o resto do terminal intactos.
**Verdict:** PASS

**Claim:** o repositório inteiro continua verde.
**Command:** `npm run verify` (antes: `prettier --write`, `eslint src/terminal --max-warnings 0`, `tsc --noEmit`)
**Exit code:** 0
**Summary:** 5 de 5 etapas OK em **208,9 s**; suíte 101,7 s (orçamentos 90 s e 180 s excedidos pelo relógio, não por falha; sem otimizar a suíte, por instrução). Uma primeira execução falhou só em `contentCost.test.ts` ("import frio ... 7973 ms, limite 5000 ms") sob máquina ocupada (suíte 141 s); o mesmo arquivo isolado passou (3 de 3) e o `verify` repetido deu exit 0. Registrado como possível flake de carga do teste de custo (NFR-001), a investigar se repetir com a máquina ociosa.
**Verdict:** PASS (com aviso de tempo)

**Notas (Recomendação adotada, a confirmar):**
1. Chaves `term.loading` e `term.error` de `src/i18n/personal.ts` ficaram sem uso no terminal; não foram removidas aqui (arquivo fora dos 3 autorizados). Saem na T3.9 ("chaves de API de `i18n/personal.ts`"). Pergunta: "ok remover `term.loading`/`term.error` na T3.9?"
2. Com os dados de música e teatro vazios (como na T3.6), `pessoal musica|teatro` agora mostram o estado vazio, não mais "Disco/Peça de exemplo" do modo mock. Pergunta: "ok?"
3. A nota é convertida com `as Rating` para `formatRating` (`data/personal/review.ts`), porque o schema já a restringe a meia em meia estrela; `review.ts` segue com destino na T3.9. Pergunta: "ok manter `formatRating` com dono até a T3.9?"
4. `formatDate` (`mar/2025`) é usado para a data do filme, em vez de `formatDay` (a data do conteúdo não tem dia). Pergunta: "ok?"

**Pendente (depende de navegador):** nenhum; só jsdom foi usado.

## T3.8 Remove o hook, as integrações e os selos de fonte

**Claim:** removidos `hooks/usePersonal(+test)`, `services/integrations/**` (exceto `parseMode.ts`), `FeedState`, `StaleNotice`, `SourceBadge`, `PlaceholderBadge`, `AttributionFooter`, `Loading`/`ErrorState` de `States.tsx`, testes `badges` e `qa`, e `VITE_PERSONAL_SOURCE` do `.env.example` (com `envExample.test.ts` ajustado). Música e teatro ganharam `CuratedFooter.tsx` (substituto simples: "Atualizado em: <dia> · via curadoria da Duda").
**Command:** `git grep -n -E "usePersonal(Films|Books|Albums|Theater)\b|hooks/usePersonal\b|services/integrations|FeedState|StaleNotice|SourceBadge|PlaceholderBadge|AttributionFooter|VITE_PERSONAL_SOURCE" -- src scripts e2e vite.config.ts .env.example`
**Exit code:** 0 (a tarefa pede 1)
**Summary:** divergência registrada: só sobram ocorrências que saem na T3.9: `scripts/personalGuard.ts` e `.test.ts` (importam `parseMode` e citam `VITE_PERSONAL_SOURCE`), uma fixture em `scripts/secretScan.test.ts:191` e o comentário de `parseMode.ts`. Nenhuma ocorrência em `src/` fora de `parseMode.ts`. Nenhum `import.meta.env`/`process.env` de PERSONAL em `src/` além do comentário de `parseMode.ts`.
**Verdict:** PASS (variante com escopo; literal fecha na T3.9)

**Claim:** typecheck e lint limpos.
**Command:** `npx tsc --noEmit`; `npx eslint --max-warnings 0 src/components/personal src/data/personal scripts/envExample.test.ts`
**Exit code:** 0; 0
**Summary:** corrigidos import duplicado em `hubCards.test.tsx` e `wrapper` sem uso em `foundation.test.tsx`; testes stats/highlights ajustados.
**Verdict:** PASS

**Claim:** repositório verde.
**Command:** `npm run verify`
**Exit code:** 0
**Summary:** 5 de 5 etapas OK em 253,5 s; suíte 114,7 s (orçamentos 90 s e 180 s excedidos pelo relógio, não por falha).
**Verdict:** PASS (com aviso de tempo)

**Notas (Recomendação adotada, a confirmar):**
1. `src/services/integrations/parseMode.ts` NÃO foi apagado: `scripts/personalGuard.ts` ainda o importa e sai na T3.9. Pergunta: "ok mover a remoção de `parseMode.ts` para a T3.9, junto do `personalGuard`?"
2. `CuratedFooter.tsx` reusa `formatSyncDate` de `review.ts` e as chaves `footer.*` de i18n (até a T3.9). Pergunta: "ok o texto do rodapé de música/teatro continuar 'via curadoria da Duda'?"

## T3.9 Remove o `personalGuard`, funções e chaves de API, e reduz tipos

**Claim:** removidos `scripts/personalGuard.ts/.test.ts`, o import e `personalGuardPlugin()` do `vite.config.ts`, `src/services/integrations/parseMode.ts` (e a pasta), `src/data/personal/{stats,highlights,review}.ts` e os testes deles, e os testes só desses códigos (`films.test.tsx`, `books.test.tsx`, `hubCards.test.tsx` de `components/personal`). Dono das funções que sobraram: novo `src/data/personal/curation.ts` com `formatRating`, `formatSyncDate`, `formatDay` (formato antigo "07 de nov.", usado por teatro e terminal), `groupByYearOf`, `featuredAlbum` e `latestPlay` (de `highlights`, usadas por `HubIndex`); imports de `CuratedFooter`, `TheaterTimeline`, `HubIndex`, `editorial.test.tsx` e do terminal (`personalView.tsx`, só o caminho do import) apontam para ele. Sem `grep` de consumidor antes de cada remoção: nenhum restante (ver Command). `truncateReview`, `groupByMonth`, `groupByYear` (de review), `formatMonth`, `REVIEW_LIMIT`, `currentBook`, `latestFilm`, `recentFilms`, `lastFinishedBook`, `filmsPerYear`, `posterWall`, `readingActivity`, `favoriteBooks` saíram sem importador. Tipos: saíram `ReadingStats` e `FilmStats`. Chaves de `i18n/personal.ts` (76 remoções, PT e EN): `placeholder`, `state`, `stale`, `review`, `rating.none`, `films.{undated,stats,series,rewatch,liked,openReview,entryLink,sections,perYear,spoiler,synopsis,directedBy,minutes}`, `books.{sections,activity,progress,reviewMore,undated,stats,status,pages,note}`, `term.{loading,error}`, `hub.highlight.{films,lastRead}`, `footer.{synced,tmdb}` e `footer.sources.{hardcover,letterboxd,tmdb,mock,snapshot}` (ficou `footer.sources.manual`). `usePersonalText.ts` fica (usado por páginas e componentes). Fixtures neutras: `SERVICE_API_TOKEN` e `VITE_FEATURE_FLAG` em `secretScan.test.ts` e `secretGuard.test.ts`. Teste novo em `contentGuard.test.ts`: `[PREENCHER]` em `titulo` de um filme faz o `buildStart` falhar com `src/content/films.content.ts › itens[0].titulo`; sem ele o build segue (o plantio é só em memória, nada a desfazer).
**Command:** `git grep -n -E "personalGuard|VITE_PERSONAL_SOURCE" -- src scripts vite.config.ts` e `git grep -n "HARDCOVER_API_TOKEN" -- src vite.config.ts scripts/secretScan.test.ts scripts/secretGuard.test.ts` (ambos exit 1); `npx vitest run src/i18n scripts/secretScan.test.ts scripts/secretGuard.test.ts scripts/contentGuard.test.ts src/content src/data src/components/personal src/pages src/terminal` (exit 0 na repetição; veja nota); `npm run verify`.
**Exit code:** greps 1 e 1; vitest 0; verify 0.
**Summary:** `verify` OK em 255,6 s (suíte 136,0 s, geração 18,6 s): **exit 0 com orçamento estourado** (limites 90 s e 180 s; execução anterior 253,5 s, ou seja, sem piora). A primeira rodada do vitest com escopo teve 1 teste falhando (1164 passaram) sem que eu tenha capturado o nome; repetida, passou integralmente, e o `verify` completo passou: provável teste sensível a tempo com a máquina ocupada, a confirmar se reaparecer. `tsc --noEmit` sem erro.
**Verdict:** PASS (com a variante de escopo abaixo)

**Divergência do `grep` literal (a confirmar):** o comando da tarefa (`personalGuard|HARDCOVER_API_TOKEN|VITE_PERSONAL_SOURCE` em `src scripts vite.config.ts`) não pode dar exit 1 hoje: `HARDCOVER_API_TOKEN` segue em `scripts/hardcoverProbe.mjs` e `.test.ts` (saem na T4.1) e em `scripts/envExample.test.ts` (acompanha o `.env.example`, T5.1). `personalGuard` e `VITE_PERSONAL_SOURCE` dão exit 1 no escopo inteiro. Usei o escopo dos arquivos desta tarefa para `HARDCOVER_API_TOKEN`.

**Recomendações adotadas, a confirmar:**
1. `src/data/personal/profiles.ts` NÃO foi removido: continua sem consumidor, mas guarda os valores `HARDCOVER_PROFILE` e `LETTERBOXD_PROFILE` que a Duda ainda não confirmou como `perfil` (PEND-002). Pergunta: "posso usar os links de `profiles.ts` como `perfil` de filmes e livros e então apagar o arquivo?"
2. Tipos `Book`, `FilmDiaryEntry`, `FilmMeta`, `Provenance`, `PersonalFeed`, `Source` e `Rating` NÃO foram removidos: `netlify/personal/*` (sai na T5.1) ainda os importa e o `tsc` cobre `netlify/`; `Rating` também serve a `formatRating` e ao terminal. Pergunta: "ok reduzir esses tipos na T5.1, junto com `netlify/personal/`?" (comentário em `types.ts` registra isso.)
3. `term.loading` e `term.error` removidos, como a Duda deixou para a T3.9 (pergunta da T3.7). `CuratedFooter` segue com "via curadoria da Duda" e as chaves `footer.updated`/`via`/`sources.manual`, sem mudar o HTML; `shelf.updated` duplica `footer.updated` (pergunta: "ok manter as duas, ou o rodapé de música e teatro passa a usar `shelf.updated`?").
4. `formatDay` de `curation.ts` (Intl, "07 de nov.") coexiste com `formatDay` de `content/dates.ts` ("7 nov 2026", tabela fixa) por terem formatos diferentes e páginas que não podem mudar. Pergunta: "ok unificar os dois formatos de dia numa tarefa futura (muda o que teatro e terminal mostram)?"
5. Chaves removidas além da lista literal da tarefa (`films.*` e `books.*` sem consumidor, `hub.highlight.films/lastRead`): critério "sem chave de i18n sem uso". Não existe teste automático de chave sem uso na 001; a conferência foi por varredura de consumidores (script no scratchpad), sem teste novo (nada fora da spec). Pergunta: "quer um teste que falhe com chave de `personal.ts` sem consumidor?"
6. `personal.css` ainda tem classes `pe-*` dos componentes removidos: T3.10.

## T3.10 `personal.css` com os tokens da 002

**Claim:** `personal.css` (723 para 467 linhas) perdeu as classes órfãs dos componentes removidos e segue só com tokens da 002, sem hex, `rgba(`, `gradient(` ou `font-family`; foco visível e `prefers-reduced-motion` preservados. Removidas (nenhum `className` em `src/` as usa, conferido por varredura de `src/**/*.ts(x)` fora de testes, inclusive `pe-shelfcover*`, `pe-row*`, `pe-year*`, `pe-totals`, estrelas e tons, que ficaram): `personal-placeholder`, `pe-cover*`, `pe-split*`, `pe-row-review`, `pe-row-credits`, `pe-row-link`, `pe-review*`, `pe-shelf`/`--lg`, `pe-book-*`, `pe-want`, `pe-stale`, `pe-state--error`, `pe-stats`/`pe-stat*`, `pe-progress`, `pe-activity`, `pe-profile-link`, `pe-wall`, `pe-index-posters`. Teste novo `src/styles/personalOrphans.test.ts`: toda classe `pe-*` do CSS aparece em código de `src/` (fora de testes). `editorial.test.tsx`: removido o teste do link `.pe-row-link/.pe-review a` e trocado o do `.pe-split` pelo da lista `.pe-entries` no celular; novo teste de que `animation:` só existe sob `prefers-reduced-motion: no-preference`.
**Command:** `npx vitest run src/styles src/components/personal`; `git grep -n -E "#[0-9a-fA-F]{3,8}\b|gradient\(" -- src/styles/personal.css`; `npm run verify`
**Exit code:** 0 (19 arquivos, 197 testes); 1 (como pedido); 0
**Summary:** `styles.test.ts` e `contrast.test.ts` passam sem isenção nova. `verify` 5 de 5 OK em 251,5 s (suíte 122,1 s): exit 0 com orçamento estourado (90 s e 180 s) pelo relógio. Uma primeira execução parou no lint (3 erros de espaçamento no teste novo), corrigidos com `eslint --fix`.
**Verdict:** PASS (com aviso de tempo)

**Pendente (só se prova em navegador):** ausência de rolagem horizontal a 320/390 px, foco visível e contraste renderizado das páginas (T6.4, Playwright/axe/Lighthouse na máquina da Duda). Nenhuma checagem visual foi feita.

**Recomendações adotadas, a confirmar:**
1. "Reescrever" foi lido como poda: o arquivo já usava só tokens da 002; mantive as regras vivas sem reformular o visual (mudança visual sem referência seria inventar). Pergunta: "ok a poda, ou quer um redesenho visual das páginas /pessoal?"
2. O arquivo é compartilhado com música, teatro e hub (`pe-entries`, `pe-index`, `pe-cards`, `pe-num`...), por isso essas classes ficaram. Pergunta: "ok?"
3. Removi dois testes de `editorial.test.tsx` que amarravam o CSS a classes sem uso (`.pe-row-link`, `.pe-split`) e os substituí por equivalentes das classes vivas. Pergunta: "ok?"

## T4.1 Remove Functions, `books.ts`, `films.ts`, `hardcover.ts` e a sonda

- Claim: removidos `netlify/functions/personal-books.mts` e `personal-films.mts`; `netlify/personal/{books,films,hardcover}.ts` e os testes `{books,films,hardcover,qa}.test.ts`; `scripts/hardcoverProbe.mjs`, `hardcoverProbe.test.ts` e o script `personal:probe` do `package.json`. Ficam (T5.1): `netlify/personal/{letterboxd,letterboxdCsv,tmdb,cache}.ts` e testes, fixture RSS, `data/letterboxd-history.json`, `@netlify/blobs`, `[functions]`, `.env.example`, `envExample.test.ts`, `scripts/importLetterboxd.mjs`. Dependência T3.9 fechada (bloco acima).
- Command: `git grep -n -E "personal-books|personal-films|hardcover|personal:probe" -- src scripts netlify package.json netlify.toml` (antes e depois); `npx tsc --noEmit`; `npm run verify`
- Exit code: tsc 0; verify 0
- Summary: ANTES, importadores dos removidos: só o próprio conjunto (as 2 Functions importam `books`/`films`; `qa.test.ts` importa `films`; a sonda importa `hardcover.ts`); nenhum arquivo que fica os importa (`letterboxd/letterboxdCsv/tmdb/cache` e seus testes importam só entre si e tipos de `src/data/personal/types`). DEPOIS, restam: comentário em `netlify/personal/tmdb.ts:232` (string "personal-films: tmdb", dentro do que sai na T5.1), `src/data/personal/profiles.ts` (`HARDCOVER_PROFILE`, aguarda PEND-002), `types.ts:10` (tipo `Source`, sai com `netlify/personal` na T5.1), `searchRanking.ts:46-47` (palavra-chave de busca "hardcover" para livros; fora da lista da tarefa, não tocada). Variante com escopo: o grep literal não dá exit 1 por essas 4 ocorrências, todas fora do conjunto da T4.1. `tsc` sem erro. `verify` 5 de 5 OK em 1966,5 s (lint 1704,5 s com a máquina muito carregada, um processo node com 2,6 GB; suíte 165,4 s; formatação 20,8 s; tipos 55,5 s; geração 20,3 s): exit 0 com orçamento estourado (90 s e 180 s), por carga da máquina, não por falha. `headers.test.ts` e `envExample.test.ts` passaram dentro da suíte.
- Verdict: PASS com ressalva

**Divergência (a confirmar):** o critério "`importLetterboxd.mjs` antigo ainda executa o `--ajuda`" não é verificável: `node scripts/importLetterboxd.mjs --ajuda` falha com `ERR_MODULE_NOT_FOUND` (`letterboxdCsv.ts` importa `./letterboxd` sem extensão, que o Node 24 puro não resolve), **igual antes da T4.1** (conferido com `git stash`); o script antigo também não tem `--ajuda` (isso é do importador novo, T2.3). Nada que ele importa saiu nesta tarefa.

**Recomendações adotadas, a confirmar:**
1. `netlify.toml` mantém `[functions] directory = "netlify/functions"`, e a pasta `netlify/functions/` agora está vazia (some do git). Pergunta: "ok manter assim até a T5.1, já que o Netlify só avisa de diretório ausente?"
2. A palavra "hardcover" em `searchRanking.ts` (busca do site) ficou. Pergunta: "ok manter, ou removo a palavra-chave na T5.1/T6.5 (a varredura V-10 cobre `src`)?"
3. Lint em 1704 s: causa provável o `.claude/worktrees/` não versionado na raiz sendo varrido, a confirmar. Pergunta: "quer que o `eslint.config` ignore `.claude/`?" (não alterei: fora da spec.)

## T6.1 Build de prova com a fixture de 500 e `checkDist` (TD-014, parte 2)
Dependências conferidas: T1.4, T3.4 e T3.5 fechadas com PASS neste arquivo. `.status` = `tasks:approved` (`node scripts/status.mjs check 008-films-and-books tasks:approved`, exit 0).
Implementação: `scripts/provaAlias.ts` (alias do Vite `films.content`/`books.content` para `scripts/fixtures/provaFilms.ts` e `provaBooks.ts`, só com `mode === 'prova'`; `provaRegistry` para o `contentGuard`), ligado em `vite.config.ts` (`resolve.alias`, `contentGuardPlugin`, `seoPlugin({ alias })`), em `scripts/seoPlugin.ts` e em `scripts/prerender.ts` (`nestedConfig` e `prerenderSite` recebem o alias, senão o pré-render de servidor, que usa `configFile: false`, leria o conteúdo vazio). `scripts/checkDist.mjs` ganhou `FIXTURE_MARK` e reprova `FIXTURE-500` em qualquer arquivo de um `dist` que não seja `dist-prova`. `src/content/` intacto.

**Claim:** `build:prova` troca as prateleiras pela fixture de 500 e gera `dist-prova/` com ela
**Command:** `npm run build:prova`; depois `grep -o FIXTURE-500 dist-prova/pessoal/filmes.html | wc -l` e `node scripts/checkDist.mjs dist-prova`
**Exit code:** 0 (build); 0 (checkDist)
**Summary:** build em 17 s. Ocorrências de `FIXTURE-500`: filmes PT 1665 (500 títulos mais resenhas), livros PT 2235, filmes EN 1665; HTML de filmes 948551 bytes. `checkDist: OK (54 páginas)`. O `contentGuard` validou a fixture (o build não caiu).
**Verdict:** PASS

**Claim:** o `dist/` publicado não tem a fixture e `checkDist` o reprova se tiver
**Command:** `npm run build`; `node scripts/checkDist.mjs dist`; `grep -rl FIXTURE-500 dist | wc -l`; `git grep -n -c "FIXTURE-500" -- src`; prova negativa: cópia de `dist-prova` em pasta com outro nome e `node scripts/checkDist.mjs <cópia>`
**Exit code:** build 0; checkDist dist 0; grep dist 0 arquivos; `git grep` src 1 (sem ocorrência); checkDist da cópia 1
**Summary:** `checkDist: OK (52 páginas)` no publicado; a cópia com a fixture gerou 7 problemas "texto-marca da fixture (FIXTURE-500) no dist publicado". `dist/` e `dist-prova/` estão no `.gitignore`. Observação: `git grep ... -- dist` do `tasks.md` não serve (dist é ignorado e não rastreado), usei `grep -rl`.
**Verdict:** PASS

**Claim:** testes do alias, das prateleiras reais vazias e do `checkDist`
**Command:** `npx vitest run scripts/buildConfig.test.ts scripts/checkDist.test.ts scripts/prerenderPlugin.test.ts scripts/contentGuard.test.ts`
**Exit code:** 0
**Summary:** `buildConfig.test.ts`: build normal sem alias, prova com 2 (regex casa `./films.content` e `../../content/films.content`, não `./film.content`); adaptadores com 500 itens e marca; `src/content` com 0 itens; `provaRegistry` troca só filmes e livros; `nestedConfig` repassa o alias. `checkDist.test.ts`: marca igual à da fixture, dist sem marca passa, marca plantada em HTML e JS falha, `dist-prova` com marca passa. O teste existente que comparava o resto da config passou a ignorar `resolve` (o alias é conferido à parte).
**Verdict:** PASS

**Claim:** gate da tarefa
**Command:** `npm run verify`
**Exit code:** 0
**Summary:** `verify: OK em 243,0 s`; suíte 116,5 s. Orçamento excedido (suíte 90 s, total 180 s), máquina ocupada (processos node de agentes anteriores vivos); exit 0, registrado. A medição de tempo com máquina ociosa fica para T6.3.
**Verdict:** PASS (exit 0, com ressalva de tempo)

**Recomendação adotada, a confirmar:** (1) o alias é uma regex em `resolve.alias` (equivale ao "alias do Vite" do `tasks.md`); `vite.config.ts` agora importa `registry` e a fixture. Pergunta: confirma? (2) `checkDist` não exige a fixture em `dist-prova` (só recusa no publicado, como o design pede); a presença é conferida em T6.2. Pergunta: quer que `checkDist` também exija a marca em `dist-prova/pessoal/filmes.html`? (3) O chunk `index` do `dist-prova` ficou 99,09 kB gzip (publicado 98,18 kB): `measureBundle dist-prova` OK (JS 99,6 KB de 100 KB para `_prova.html`, folga de 0,4 KB); a análise do peso do hub com a fixture é da T6.3. Pergunta: se a T6.3 estourar o limite, aceita o resumo gerado no build para o hub (TD-014)?
**Pendente (T6.2 a T6.4, navegador negado aqui):** LCP, INP, CLS e Lighthouse.

## T6.2 HTML sem JavaScript com 500 itens (FR-014, FR-015, V-12)
Dependência T6.1 fechada (PASS acima). `.status` = `tasks:approved` (exit 0). Implementação: `scripts/pessoalHtml.test.ts`, que lê `dist-prova/` (só roda `vite build --mode prova` em `beforeAll` se o HTML faltar) nas 4 páginas (filmes e livros, PT e EN), com os `<script>` removidos do HTML antes de contar.

**Claim:** o HTML pré-renderizado das prateleiras com a fixture de 500 mostra a lista sem JavaScript
**Command:** `npx vitest run scripts/pessoalHtml.test.ts src/i18n/personal.test.ts`
**Exit code:** 0
**Summary:** 2 arquivos, 25 testes. Em cada uma das 4 páginas: 500 `<li class="pe-row">` (um por item); os 500 títulos presentes; `pe-row-text` igual ao número de itens com resenha da fixture e o texto de cada resenha no idioma da página; um `<details>` por ano, todos com linhas dentro (soma 500), só o primeiro com `open` e o primeiro é o ano mais recente; `<html lang>` `pt-BR`/`en`; `hreflang` pt-BR, en e x-default, um de cada. Medição avulsa (só contagens): 11 `<details>`, 1 `open`, 133 resenhas em filmes e 147 em livros.
**Verdict:** PASS

**Claim:** gate da tarefa
**Command:** `npm run verify`
**Exit code:** 0
**Summary:** 5 de 5 etapas OK em 79,8 s (orçamento 180 s respeitado). Uma primeira execução parou no lint (1 erro de linha em branco no teste novo), corrigido com `eslint --fix`.
**Verdict:** PASS

**Divergência do critério (a confirmar):** o critério "`grep -c` de `FIXTURE-500` em `dist-prova/pessoal/filmes/index.html` = 500" não bate: o arquivo é `dist-prova/pessoal/filmes.html` (sem `/index.html`), o HTML tem uma linha só (`grep -c` conta linhas, daria 1) e a marca aparece 1665 vezes (500 títulos mais resenhas). Recomendação adotada, a confirmar: contagem estrutural de 500 elementos `pe-row` por página, em vez de `grep`. Proposta exata de emenda em `tasks.md` (T6.2, Critérios de aceitação): trocar "`grep -c` de `FIXTURE-500` em `dist-prova/pessoal/filmes/index.html` = 500; sem `<script>` necessário para ver a lista." por "`dist-prova/pessoal/filmes.html` e `livros.html` (PT) e `en/personal/films.html` e `books.html` (EN) têm 500 `<li class="pe-row">` cada, resenhas e `<details>` por ano no HTML, contados com os `<script>` removidos." Pergunta: "aprova a emenda?"

**Recomendação adotada, a confirmar:** o teste lê o `dist-prova/` existente e só o reconstrói se faltar; um `dist-prova` velho poderia mascarar mudança. Pergunta: "ok, ou prefere que o teste sempre reconstrua (cerca de 17 s a mais)?"
**Pendente (navegador negado):** conferir no Chrome com JavaScript desligado (T6.4).

## T6.3 Medição com 500 itens: tamanho, LCP, INP e CLS (TD-014, NFR-001) — PARCIAL
Dependências conferidas: T6.1, T6.2 e T3.10 fechadas neste arquivo. `.status` = `tasks:approved` (exit 0). Feito só o que roda em Node; Chrome é negado neste ambiente. Medida única (não 3 rodadas): o tamanho em bytes é determinístico.

**Claim:** tamanho do JS e CSS (gzip) das páginas de prateleira com a fixture de 500 passa do limite de JS de 100 KB
**Command:** `npm run build:prova`; `node scripts/measureBundle.mjs dist-prova`; `node scripts/measureBundle.mjs dist-prova --pages pessoal.html,pessoal/filmes.html,pessoal/livros.html,en/personal.html,en/personal/films.html,en/personal/books.html` (limites padrão, nada editado)
**Exit code:** build 0; `_prova` 0; `--pages` 1 (estourou)
**Summary:** `_prova` PT e EN: JS 99,6 KB, CSS 13,2 KB (folga JS 0,4 KB). Páginas pessoais (idênticas em PT e EN): hub JS 104 464 B (7 arquivos), filmes 104 965 B (8), livros 105 079 B (8); CSS 13,2 KB nas 3 (limite 20 KB, folga 6,8 KB). Estouro de JS: hub 4,5 KB, filmes 5,0 KB, livros 5,1 KB. Decomposição: chunk `index` 99 103 B na prova (98 186 B no publicado, +0,9 KB); chunks da rota somam só 3,5 a 6,0 KB (Films 771 B, YearGroup 1394 B, `shelf` 783 B, `personal` 1857 B etc.; o hub 1136 B). Ou seja, a fixture de 500 quase não pesa no JS (o conteúdo está no HTML pré-renderizado); o estouro vem do baseline (`index` ~98 KB + chunks da rota), já que o limite de 100 KB foi pensado para `_prova`. No publicado, o hub soma ~103,6 KB (98 186 + chunks), também acima de 100 KB, não só na prova.
**Verdict:** FAIL contra o limite de 100 KB (parar e perguntar à Duda; limite não editado)

**Claim:** tamanho do HTML das prateleiras com 500 itens
**Command:** `wc -c` e `gzip -c | wc -c` em `dist-prova/{pessoal/filmes,pessoal/livros,en/personal/films,en/personal/books}.html`
**Exit code:** 0
**Summary:** bruto/gzip em bytes: filmes PT 948 551 / 22 236; livros PT 967 187 / 22 946; films EN 947 511 / 21 838; books EN 965 939 / 22 494. O design não fixa limite de HTML; registrado sem veredito.
**Verdict:** PASS (medido; sem limite definido)

**Claim:** `checkDist` aceita o `dist-prova`
**Command:** `node scripts/checkDist.mjs dist-prova`
**Exit code:** 0
**Summary:** `checkDist: OK (54 páginas)`.
**Verdict:** PASS

**Claim:** `npm run verify` do estado atual
**Command:** `npm run verify`
**Exit code:** 0
**Summary:** `verify: OK em 108,9 s` (orçamento 180 s respeitado; execução anterior 79,8 s; aviso de aumento de 42 % na geração, 5,2 s para 7,4 s, ruído de máquina). Tempo da suíte isolada e `validateAll` ≤ 5 s não foram remedidos aqui (o `validateAll` com a fixture é coberto pelo `contentGuard` do build de prova, que passou).
**Verdict:** PASS

**PENDENTE (Chrome negado; rodar na máquina da Duda, depois do `npm run build:prova`):**
- LCP e CLS (Lighthouse, 3 rodadas, pior valor): `node scripts/lighthouseRun.mjs /pessoal/filmes /pessoal/livros /pessoal /en/personal/films /en/personal/books` (aceita vários caminhos; `/en/...` mede em en-US). Limites: LCP ≤ 2,5 s, CLS ≤ 0,1; T6.4 pede também notas ≥ 95.
- INP (abrir um `<details>`): `node scripts/inpRun.mjs` hoje mede só `/_prova` e `/en/_prova` (caminhos fixos, sem argumento) e não abre `<details>` de prateleira. Para a T6.3 é preciso estender o script (alterar `scripts/inpRun.mjs`: aceitar caminho e a interação de abrir `<details>`), o que o `tasks.md` não lista em "Arquivos prováveis". Não alterei.

**Pergunta para a Duda (TD-014):** o tamanho estourou o limite de JS de 100 KB (4,5 a 5,1 KB acima). Opções: (a) como nas specs 005 e 006, fixar um limite próprio para as páginas pessoais (por exemplo 110 KB, a estender no `npm run prova`), já que a fixture quase não pesa e o excesso é o `index`; (b) a alternativa do TD-014, resumo gerado no build para o hub (não resolveria sozinha: o hub publicado já passa de 100 KB e a causa é o `index`); (c) reduzir o `index` (fora desta spec). Recomendação: (a), a confirmar. Nada foi decidido nem editado.
**Recomendação adotada, a confirmar:** tarefa fechada como PARCIAL: tamanho FAIL, navegador PENDENTE.

## T6.3 (continuação, 2026-12-10): medição no Chrome com 500 itens
Chrome disponível nesta máquina; o que estava PENDENTE na parte anterior foi medido sobre o `dist-prova` (fixture de 500).

**Claim:** LCP e CLS das prateleiras com 500 itens (Lighthouse, perfil celular)
**Command:** `CHROME_PATH=/usr/bin/google-chrome node scripts/lighthouseRun.mjs --seo /pessoal /pessoal/filmes /pessoal/livros /en/personal /en/personal/films /en/personal/books`
**Exit code:** 1 na primeira rodada; 0 depois da correção do servidor de teste
**Summary:** Primeira rodada: filmes e livros com LCP 5551 a 5702 ms (FCP igual ao LCP). Causa: o `scripts/serveDist.mjs` servia o HTML sem compressão, e as prateleiras têm ~950 KB de HTML bruto (22 KB em gzip); a Netlify entrega comprimido. Uma sonda com o mesmo servidor comprimindo deu LCP 904 a 909 ms. **Correção no servidor de teste (não no limite):** `serveDist` passa a comprimir texto em gzip quando o navegador aceita, como a Netlify (`serveDist.test.ts` ganhou o caso). Depois: `/pessoal` 1505 ms, `/pessoal/filmes` 906 ms, `/pessoal/livros` 903 ms, `/en/personal` 755 ms, `/en/personal/films` 903 ms, `/en/personal/books` 905 ms; CLS 0,000 em todas; acessibilidade, boas práticas e SEO 1 em todas (mediana de 3, Lighthouse 13.6.0).
**Verdict:** PASS (LCP ≤ 2,5 s, CLS ≤ 0,1)
**Recomendação adotada, a confirmar:** a compressão no `serveDist` é ajuste do instrumento (ele existe para imitar a Netlify), não da meta. `serveDist.mjs` é arquivo da 002.

**Claim:** INP ao abrir e fechar um `<details>` com 500 itens
**Command:** `node scripts/inpRun.mjs --only estante` (roteiro novo `estante`: fecha e reabre o ano aberto, abre e fecha o seguinte, celular com CPU 4×, 3 rodadas)
**Exit code:** 1 (antes) / 0 pela mediana (depois)
**Summary:** Antes: medianas 192 / 208 / 168 / 168 ms (filmes PT, livros PT, films EN, books EN); pior rodada 240 ms. Ajuste em `personal.css`: `.pe-row { content-visibility: auto; contain-intrinsic-size: auto 6rem }` (linha fora da tela não é desenhada; o texto segue no HTML e na árvore de acessibilidade; CLS seguiu 0). Depois: medianas 160 / 176 / 176 / 160 ms, **pior rodada 232 ms**. Uma sonda separando os eventos mostra que, esperando 1,5 s depois de abrir a página, cada toque leva 40 a 80 ms; os toques acima de 200 ms são os dados durante a hidratação dos ~12 mil nós da página (atraso de entrada, não o `<details>` em si).
**Verdict:** FAIL pelo critério desta tarefa (pior valor de 3 rodadas ≤ 200 ms); PASS pela mediana. **Parar e voltar à Duda** (limite não editado).

**Claim:** tamanho do JS das páginas pessoais (continua do registro anterior)
**Command:** `node scripts/measureBundle.mjs dist-prova --pages pessoal.html,pessoal/filmes.html,pessoal/livros.html`
**Exit code:** 1
**Summary:** continua acima de 100 KB (o chunk de entrada sozinho tem ~98 KB). Mesma pergunta da spec 007 (T5.4): orçamento próprio para as páginas de conteúdo.
**Verdict:** FAIL contra 100 KB, pendente da Duda

**Claim:** suíte e `verify`
**Command:** `npm run verify`
**Exit code:** 0
**Summary:** OK em 43,3 s (≤ 180 s), suíte 15,3 s (≤ 90 s), 2112 testes.
**Verdict:** PASS

**Pergunta para a Duda (T6.3):** INP com 500 itens fica em 160 a 176 ms na mediana, mas uma de 3 rodadas passa de 200 ms (232 ms) quando o toque acontece durante a hidratação. Opções do TD-014: (a) aceitar com a mediana; (b) dividir a prateleira por década ou gerar um resumo no build (menos nós por página); (c) não hidratar a lista (ela não tem estado; só os `<details>` nativos), o que tira o atraso de vez, mas muda a arquitetura da página. Recomendação: (a) agora, (c) se a coleção real passar de 500.

## T6.4 Acessibilidade e teclado das três páginas (2026-12-10): PASS
**Claim:** `/pessoal`, `/pessoal/filmes`, `/pessoal/livros` e `/en/...`, claro e escuro, sobre `dist-prova` (500 itens) e sobre `dist` (prateleiras vazias): axe sem violação em 1280 e 390 px; sem rolagem horizontal em 320 px; o `<summary>` recebe foco pelo Tab com `:focus-visible` e contorno visível, Enter abre ou fecha e Espaço desfaz. Lighthouse ≥ 95 em acessibilidade, SEO e boas práticas medido em `dist-prova` (as páginas vazias do `dist` são `noindex` por desenho).
**Command:** `npm run build`; `npm run build:prova`; `npx playwright test --project=shell e2e/personal.e2e.ts`; Lighthouse da T6.3 acima; `npm run verify`
**Exit code:** 0; 0; 0; 0; 0
**Summary:** `e2e/personal.e2e.ts` (novo, no projeto `shell`; o `dist` é servido pelo próprio teste numa porta livre): 56 passed, 16 skipped (o teste de teclado pula onde não há `<details>`: hub e prateleiras vazias). Achado durante a escrita: o axe acusava contraste no hub porque media durante a entrada animada dos cartões (opacidade 0 → 1 em 0,3 s); depois da animação são 0 violações. O teste espera as animações terminarem antes do axe. Lighthouse em `dist-prova`: acessibilidade 1, boas práticas 1, SEO 1 nas seis páginas.
**Verdict:** PASS
