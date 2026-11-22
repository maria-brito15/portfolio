# 005 Spike T0.1: rota-padrão `projeto` e medição da entrada
**Data:** 2026-11-22 · **Feito por:** agente de implementação (leitura do código + medição do build real; nada do spike foi commitado como produto).

## Gate G0
`src/content/projects.content.ts` existe (6 projetos); `validateAll` roda no `verify` (verde na base); `003-content-migration/evidence.md` tem a T6.1 fechada. G0 atendido (decisão G-01 do design: não exige `review:done`).

## As 6 respostas
1. **`pattern: true` + `findPageByPath`:** viável. `findPageByPath` hoje compara `path`/`enPath` por igualdade; basta um ramo a mais para rotas com `pattern` (um segmento `[a-z0-9-]+` depois do prefixo `/projetos/` ou `/en/projects/`). Rotas exatas têm prioridade (`/projetos` nunca casa o padrão: o padrão exige o segmento).
2. **`prerenderPaths()`:** viável. `prerenderPaths` é função de Node chamada pelo `seoPlugin` (que o `vite.config` já carrega com TypeScript). Ela pode importar `src/content/projects.content.ts` (só dado) e expandir a rota-padrão em (id x idioma). `outputFileFor('/projetos/ecoshop')` já devolve `projetos/ecoshop.html` e `/en/projects/ecoshop` devolve `en/projects/ecoshop.html`. O sitemap do `seoPlugin` itera `routes` e precisa pular `pattern` (senão gravaria `/projetos/:slug`) e listar os detalhes.
3. **`serveDist`:** já serve. `resolveFile` tenta `<caminho>` e `<caminho>.html`, então `projetos/ecoshop` abre `projetos/ecoshop.html`; id desconhecido cai em `404.html`/`en/404.html` com status 404. Só falta teste (T2.2).
4. **Entrada medida (base, `npm run build:prova`, 10 s):** `index-*.js` = **97,94 KB gzip**; `_prova.html` = JS 98,4 KB (2 arquivos), CSS 13,7 KB. Folga até 100 KB = 2,06 KB; o orçamento de +0,5 KB da entrada (TD-011) cabe. A rota-padrão custa um objeto na tabela e um ramo em `findPageByPath` (estimativa < 0,3 KB; a medição real vem na T2.1).
5. **Consumidores da tabela que precisam pular `pattern`:** `src/data/seoHead.ts` (hreflang/canonical: usa `route.path`; o detalhe precisa do slug, via `projectMeta`/caminho concreto), `scripts/seoPlugin.ts` (sitemap), `scripts/prerender.ts` (`prerenderPaths`), `src/data/suggestRoutes.ts` e `Header`/menu (usam só `menu: true`: a rota não tem, então já não aparece), `directories`/terminal `ls`/`cd` (exigem `name` e `!hidden`: a rota não tem `name`), paleta (`paletteItems.ts`), `legacyHashes` (lista fixa de ids, não inclui `projeto`), `LanguageSwitch`/`LanguageContext.pathInLang` (usam `equivalentPath(route, lang)`: precisa manter o slug). A T2.1 acrescenta um teste que percorre cada consumidor.
6. **Campos reais da 003 x "Contrato esperado":** o design v0.2 já descreve o contrato real (`name` localizado, `start`, `stack` como `TagSet`, `repo?`, `caseStudy?` caminho interno, `images`, `badge?`, `description` rica, `versions?`). Diferença única a anotar: o EcoShop tem 3 imagens (a capa do EcoShop não será bloco, e a T1.5 não assume "6 blocos"). Nada muda de decisão.

## Veredito
**viável.** Entrada +0 KB hoje (97,94 KB); orçamento de +0,5 KB sem sinal de estouro. Sem necessidade de voltar à Duda nem de trocar para a alternativa (a) do TD-003.
