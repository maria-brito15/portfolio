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
