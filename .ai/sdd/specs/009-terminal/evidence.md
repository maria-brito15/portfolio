# 009 Terminal, Evidência

## T0.1 Conferir a base e medir a linha de base (TD-011), 2026-11-24

Pré-condições: `node scripts/status.mjs check 009-terminal tasks:approved` saiu 0. `tasklist` antes de começar: 4 processos `node.exe` pequenos (2 a 5 MB cada, sem vitest/vite rodando); nenhum ocupava a máquina.

### (1) Estado da 003 e da base de conteúdo
```
Claim: a 003 está implementada e registrada (gate da 009)
Command: node scripts/status.mjs read 003-content-migration
Exit code: 0
Summary: tasks:approved (o `.status` da 003 não foi promovido; o gate da 009 aceita "implementada", G-01). `src/content/registry.ts` importa e lista os arquivos (projects, projectCatalog, resume, academics, contact, experiences, films, books, now, skills, rubric, credits, case whatsapp-dispatcher). `003/evidence.md` tem a T6.1 com "Verdict: PASS com ressalva" (a 1ª execução do verify estourou por carga da máquina; a 2ª ficou dentro).
Verdict: PASS
```

### (2) `git diff src/App.test.tsx` e `git status --short`
```
Claim: não há diff alheio em src/App.test.tsx; status só com itens que não são desta tarefa
Command: git diff src/App.test.tsx | wc -l ; git status --short
Exit code: 0
Summary: diff de App.test.tsx = 0 linhas (o diff não commitado citado pela spec em 2026-11-19 não existe mais). `git status --short` antes do evidence.md: " D roadmap-personas-site.md" e "?? .claude/worktrees/" (ambos fora desta tarefa, não tocados).
Verdict: PASS
```

### (3) Linha de base de tamanho (`build:prova`, gzip, KB = 1000 bytes)
```
Claim: linha de base medida antes de qualquer mudança da 009
Command: npm run build:prova ; node scripts/measureBundle.mjs dist-prova
Exit code: 0 (build) e 0 (measureBundle)
Summary:
- JS do 1º acesso (`_prova.html` e `en/_prova.html`): 99,6 KB gzip, 2 arquivos (index-Ccj2f9Jo.js 99,10 KB + index-CQgKCrt3.js 1,49 KB). Limite 100 KB: FOLGA DE SÓ ~0,4 KB.
- CSS do 1º acesso: 13,2 KB gzip, 1 arquivo (index-BCL2yMUD.css, 65,53 KB bruto). Limite 20 KB.
- Chunk atual de `TerminalPage` (JS): 53,44 KB bruto, 16,23 KB gzip (TerminalPage-Dpn2iafY.js). Fora do 1º acesso (lazy).
- `terminal.css`: 607 linhas, 11 529 bytes brutos, 3 378 bytes gzip isolado (`gzip -c`). Hoje NÃO é chunk: `src/main.tsx` linha 8 o importa e ele está dentro de index-BCL2yMUD.css (1º acesso). Não existe CSS de chunk do terminal no build.
- Orçamento TD-011 (DQ-005): chunk do terminal novo <= 10 KB JS e <= 3 KB CSS gzip; lançador <= 1 KB; 1º acesso sem aumento. Linha de base do atual: 16,23 KB JS e 3,38 KB CSS (o novo precisa ficar abaixo).
Verdict: PASS (medição); orçamentos ainda não comparados (T5.2)
```

### (4) Classes de `terminal.css` usadas por `NotFound.tsx` e `Prompt.tsx`
```
Claim: lista das classes que a 404 e o Prompt pedem a terminal.css
Command: leitura de src/pages/NotFound.tsx e src/terminal/Prompt.tsx; grep -rn "\.<classe>" src/styles
Exit code: 0
Summary: classes e onde são definidas hoje.
- NotFound.tsx: `term-line` (terminal.css:76; também `.term-entry > *:not(.term-line)` linha 73), `not-found-cmd` (terminal.css:358), `t-input` (:92), `t-err` (:103, e `.not-found .t-err` :364), `t-dim` (:96), `not-found-suggest` (terminal.css: `ul` :499, `li + li` :504, `a` :597, `a:hover` :601, `a:focus-visible` :604). `not-found` e `btn` já estão em `base.css` (:127, :81), fora do terminal.css.
- Prompt.tsx: `t-prompt` (:82), `t-user` (:85), `t-dim` (:96), `t-path` (:89).
- União a migrar na T0.2 (para shell.css ou arquivo da 404): term-line, t-prompt, t-user, t-path, t-input, t-dim, t-err, not-found-cmd, `.not-found .t-err`, regras de `.not-found-suggest`.
- CSS da 404 hoje: não há arquivo próprio; `.not-found` vive em `base.css`. Indicação para a T0.2: `shell.css` já está no 1º acesso (main.tsx linha 9); base.css também (onde `.not-found` já mora, talvez o lugar mais coerente). A Duda/T0.2 escolhe.
Verdict: PASS
```

### Divergências entre a base de HOJE e o que tasks.md/design supõem (spec NÃO editada)
1. **terminal.css é usado fora da 404.** A varredura achou, em componentes carregados no 1º acesso (fora de `src/terminal/`), as classes `t-dim` (CommandPalette, FeaturedProjects, QuickAccess, GithubStats, InfoBodies, GithubPage, Home, InfoPages, Resume, Prova), `t-accent` (CommandPalette, Home), `t-kv` (GithubStats, InfoBodies, InfoPages), `t-group` (InfoBodies, InfoPages) e `term-input` (GlobalOverlays; também em responsive.css). `t-accent`, `t-kv` e `t-group` só existem em `terminal.css`. O design/T0.2 só prevêem mover as classes de `NotFound` e `Prompt`; se a T3.3 tirar `terminal.css` do `main.tsx` assim, `t-accent`, `t-kv`, `t-group` e `term-input` perdem estilo em Home/Info/GitHub. A T0.2 (e o teste `notFoundCss.test.ts`) precisa cobrir essas classes ou a spec precisa dizer o que fazer com elas. Proposta de alteração da spec, a aprovar: ampliar a lista da T0.2 para "toda classe `term-*`/`t-*` usada em componentes carregados fora do chunk do terminal". Nenhuma edição feita.
2. **O 1º acesso está a ~0,4 KB do teto da 002** (99,6 de 100 KB). O critério "sem aumento no 1º acesso" (TD-011) fica apertado: qualquer acréscimo, mesmo o `lazy()` do lançador no `App`, pode estourar. Planejar a T4.1/T5.2 sabendo disso; se estourar, parar e levar à Duda (limite não editado).
3. **`src/terminal/extras/personalView.tsx` ainda existe** e agora lê `films`/`books` de `src/content/` (008 T3.7), mas ainda importa `src/data/personal/{curation,shelf,music,theater}`, `src/i18n/personal` e `Rating`. A lista de remoção do design (`extras/` inteira) continua válida e a T3.1/T3.3 apaga o arquivo; porém, ao removê-lo, conferir o que 008 deixou: `src/data/personal/*` e `src/i18n/personal.ts` têm outros consumidores (008) e ficam. O design diz "Os dados de `src/data/personal/*` ficam para a 008": consistente.
4. **Spec 008 removeu `src/services/integrations/**`, `usePersonal` etc.**: `src/services` só tem `emailService*`. Nenhuma referência a isso na lista de remoção da 009; sem impacto.
5. **Resíduos que a T3.x removerá, ainda presentes (esperado)**: `terminalUrl`/`CommandCatalog`/`RunButton`/`TerminalProvider` em `appImports.test.ts`(6), `CommandCatalog.tsx`(3), `RunButton.tsx`(1), `routes.test.ts`(3), `routes.ts`(1), `TerminalPage.tsx`(5), `Workspace.test.tsx`(4), `TerminalSession.tsx`(1), `catalog.ts`(2), `extras/personal.test.tsx`(6). Compatível com o design.
6. **`terminal.css` não é chunk hoje**; o texto "CSS do terminal ≤ 3 KB gzip" parte de 3,38 KB gzip (607 linhas) que vão encolher; não há como comparar chunk a chunk antes da T3.3.
7. O `.status` da 003 continua `tasks:approved` (nunca foi para `implementation:*`); o gate da 009 (G-01) aceita isso.
8. Registro: o relatório de `verify` anterior mostrava 108,9 s; esta execução 104,1 s.

### Recomendações adotadas, a confirmar
- **R-T0.1-1 (classes de terminal.css fora da 404):** adotei a opção conservadora (não mudar nada, só registrar). Pergunta exata para a Duda: "A T0.2 pode ampliar a lista de classes a mover de `terminal.css` para incluir `t-accent`, `t-kv`, `t-group`, `term-input` (usadas por Home, páginas de info, GitHub e overlays), além das da 404 e do Prompt?" Enquanto isso, a T0.2 só pode seguir a lista atual do tasks.md se a Duda confirmar que o resto fica num CSS que não sai do 1º acesso.
- **R-T0.1-2 (folga de 0,4 KB):** pergunta exata: "Se o `lazy()` do lançador na 404 elevar o JS do 1º acesso acima de 100 KB, prefere subir o teto da 002 ou cortar o código do lançador?" (não decidi; só registrei).

### Fechamento (gate)
```
Claim: nenhum arquivo de código foi alterado; só evidence.md novo; verify verde
Command: npm run verify ; git status --short
Exit code: 0
Summary: `verify: OK em 104,1 s (orçamento 180 s)`, 5 etapas OK. `git status --short` mostra apenas `?? .ai/sdd/specs/009-terminal/evidence.md` desta tarefa (mais os dois itens alheios, " D roadmap-personas-site.md" e "?? .claude/worktrees/").
Verdict: PASS
```
Pendências manuais: nenhuma (Playwright/Chrome/Lighthouse não fazem parte da T0.1; ficam para T5.1/T5.2).

## T0.2 Mover para o CSS da casca as classes de terminal.css usadas fora do terminal, 2026-11-24

### O que mudou
- Destino: `src/styles/shell.css` (início do arquivo, antes das regras da casca; ele já está no 1º acesso e vinha depois de `terminal.css` no `main.tsx`, então a ordem de cascata entre o movido e o `shell.css` não muda).
- Movidas de `terminal.css` (sem mudar valor, só tokens existentes, sem hex nem degradê): `.sr-only`, `.term-line`, `.t-prompt`, `.t-user`, `.t-path`, `.t-input`, `.t-dim`, `.t-accent`, `.t-err`, `.term-input` (+`::placeholder`), `.t-kv` (base, `> div`, `dt`, `dd`, regra `max-width: 720px`), `.t-group + .t-group`, `.not-found-cmd`, `.not-found .t-err`, regras de `.not-found-suggest` (`ul`, `li + li`, `a`, `a:hover`, `a:focus-visible`).
- Os seletores agrupados de `.t-help dl` e `.t-kv` foram separados: `.t-help` ficou em `terminal.css` e `.t-kv` foi para a casca (mesmos valores). `.t-neofetch .t-kv` e `.term-entry > *:not(.term-line)` ficam em `terminal.css` (são do terminal).
- `.sr-only` também foi movida: é usada por `DecisionsTable.tsx` e `GithubPage.tsx` e só existia em `terminal.css` (achado novo, além dos de T0.1).
- Fora do 1º acesso não há mudança: `NotFound.tsx` e `Prompt.tsx` não foram editados; `main.tsx` não foi editado (a remoção do import é a T3.3).
- Teste novo `src/styles/notFoundCss.test.ts` (4 testes).

### Evidência
```
Claim: cada classe movida não está mais só em terminal.css (o teste falha sem a mudança e passa com ela)
Command: git stash push src/styles/shell.css src/styles/terminal.css ; npx vitest run src/styles/notFoundCss.test.ts ; git stash pop ; npx vitest run src/styles/notFoundCss.test.ts src/styles/styles.test.ts
Exit code: antes da mudança: 1 (4 testes falharam); depois: 0
Summary: depois da mudança, 2 arquivos, 18 testes passam (notFoundCss 4, styles.test sem hex fora de tokens.css e sem `gradient(`).
Verdict: PASS
```
```
Claim: verify verde
Command: npm run verify
Exit code: 0 (uma 1ª execução parou no lint por 9 erros de estilo do teste novo, corrigidos com eslint --fix; a 2ª ficou verde)
Summary: 5 etapas OK. ORÇAMENTO excedido por carga da máquina: suíte 114,8 s (limite 90 s), total 234,6 s (limite 180 s); a T0.1 mediu 104,1 s no total e a 1ª execução desta tarefa parou em 59,9 s. Limites não editados. Reexecutar com a máquina ociosa.
Verdict: PASS com ressalva (tempo)
```
```
Claim: o visual não mudou na 404, Home, InfoPages, GitHub e overlays
Command: nenhum (o CSS não roda no vitest; Playwright/Chrome/Lighthouse negados)
Exit code: n/a
Summary: verificação por diff de regras: valores idênticos, só mudou o arquivo; ordem relativa ao shell.css preservada. Limitação: não houve comparação visual nem e2e da 404 da 002.
Verdict: PENDENTE (conferência visual e e2e da 404 em Chrome)
```

### Proposta de emenda do texto da T0.2 (tasks.md NÃO editado)
Trocar "as regras da lista da T0.1" por "toda classe de `terminal.css` usada fora de `src/terminal/` (404, Prompt, Home, páginas de informação, GitHub, barra de comandos, sobreposições e `DecisionsTable`)", destino `shell.css`, e o teste `notFoundCss.test.ts` por "toda classe de `terminal.css` citada fora de `src/terminal/` está definida fora dele".

### Recomendação adotada, a confirmar
- **R-T0.2-1:** ampliei a lista (t-accent, t-kv, t-group, term-input, sr-only) e usei `shell.css`. Pergunta exata: "Posso manter as classes t-accent, t-kv, t-group, term-input e sr-only na casca (`shell.css`) e emendar o texto da T0.2 como acima? E `term-input` (hoje só citada em `GlobalOverlays` por `closest` e em `responsive.css`) deve continuar existindo depois da T3.3?" Em `responsive.css` ainda há regras de `t-run`, `t-ls`, `term-quick` e `term-input` que só valem para o terminal antigo; ficam para a T3.x.

## T1.1 `blocks.ts` e `match.ts` (TD-004, TD-006), 2026-11-24

Dependência T0.1: fechada (bloco acima). Arquivos novos: `src/terminal/blocks.ts`, `src/terminal/match.ts`, `src/terminal/match.test.ts`. Terminal antigo intacto. Sem DOM, sem importar `src/content`; `match.ts` importa só `fold` de `src/data/routes.ts` (reexportado) e `levenshtein` de `src/utils/suggest.ts`.

```
Claim: fold, candidates, closest e commonPrefix se comportam como a T1.1 pede
Command: npx vitest run src/terminal/match.test.ts
Exit code: 0
Summary: 1 arquivo, 13 testes passam (Projetos/PROJETOS/projêtos casam; candidatos de "p" em PT e EN com o idioma da rota primeiro; projt sugere projetos; trilhas, xyz, removidos e vazio não sugerem; prefixo comum; vazio não casa).
Verdict: PASS
```
```
Claim: repositório verde
Command: npm run verify
Exit code: 0
Summary: 5 etapas OK, `verify: OK em 154,6 s (orçamento 180 s)`. Aviso do runner: etapa geração +26 % (9,1 s para 11,5 s), ruído de carga; sem relação com a T1.1 (arquivos novos ainda não entram no bundle).
Verdict: PASS
```

### Recomendações adotadas, a confirmar
- **R-T1.1-1 (regra de "mais parecido" não bate com o teste exigido):** a spec manda "distância ≤ 2 e menor que metade do tamanho" e o teste `projt` sugerir `projetos`. Só que `levenshtein("projt","projetos") = 3` (e `"projects"` também 3), então a regra literal reprova o teste. Adotei a opção mais conservadora que cumpre os dois: a distância é o menor valor entre o texto e o nome inteiro e entre o texto e o começo do nome do mesmo tamanho do texto (`projt` x `proje` = 1); a condição é distância ≤ 2 e distância menor que metade do tamanho do **texto digitado**. Pergunta exata: "Posso emendar TD-006/T1.1 para: 'distância ≤ 2 e menor que metade do tamanho do texto, medida contra o nome inteiro ou contra o começo do nome do mesmo tamanho'?" Spec não editada.
- **R-T1.1-2 (nomes dos comandos):** `candidates` e `closest` precisam dos nomes PT e EN dos oito comandos, mas `commands.next.ts` só nasce na T1.4 (e importaria `match.ts`). Pus a tabela `COMMAND_NAMES` e `COMMAND_IDS` em `blocks.ts` (interface, não conteúdo; nomes de FR-005) para a T1.4 reusar em `Command.names`. Pergunta: "Serve a tabela de nomes em `blocks.ts`, ou prefere que ela nasça na T1.4 e `match.ts` receba os nomes por parâmetro?"
- **R-T1.1-3 (`RouteId`):** o Data Model cita `RouteId`, mas `routes.ts` tipa o id como `string`. `blocks.ts` declara `type RouteId = string`. Pergunta: "Aceita `RouteId = string` até a tabela de rotas ter um tipo próprio?"
- **R-T1.1-4 (`closest` devolve `CommandId | null`):** o nome no idioma da rota (para "Quis dizer “projects”?") fica para a T1.4 escolher por `COMMAND_NAMES[id][lang]`.

## T1.2 Texto da interface: bloco `terminal` em `ui.ts` (PT e EN), 2026-11-24

Dependência T0.1: fechada. Arquivos: `src/i18n/ui.ts` (bloco `terminal` novo antes de `notFound`, em `pt` e `en`; bloco `term` antigo intacto), `src/terminal/parity.test.ts` (novo). Terminal antigo intacto. Chaves: `exit`, `title`, `hint`, `intro`, `commandLabel`, `shortcutsLabel`, `usage(name)`, `notFound(text)`, `didYouMean(name)`, `candidates`, `noJs`, `openOn404`, `closeOn404`, `opening`, `openFailed`, `pagesLabel` e `descriptions` (oito, por `CommandId`). Origem dos textos: mockup `Terminal.dc.html` (descrições PT, intro, dica, "Sair do terminal"), design TD-006/TD-009/TD-010/G-03 (erros, noJs, abrir/fechar, opening, openFailed, pagesLabel). EN: tradução das mesmas frases. Sem `bash:`.

```
Claim: PT e EN do bloco terminal têm as mesmas chaves, nenhum valor vazio, nenhum "bash:", oito descrições, frases com argumento corretas e sem texto de conteúdo
Command: npx vitest run src/terminal/parity.test.ts src/i18n
Exit code: 0
Summary: 6 arquivos, 42 testes passam (5 novos em parity.test.ts; paridade geral de ui.ts da 001 continua verde com o bloco novo).
Verdict: PASS
```
```
Claim: repositório verde
Command: npm run verify
Exit code: 0
Summary: 5 etapas OK, `verify: OK em 142,3 s (orçamento 180 s)`. Aviso do runner: etapa geração +27 % (11,5 s para 14,6 s), ruído de carga.
Verdict: PASS
```
```
Claim: o JS do 1º acesso continua dentro de 100 KB gzip
Command: npm run build:prova && node scripts/measureBundle.mjs dist-prova
Exit code: 1 (measureBundle)
Summary: 100044 B gzip (100,0 KB) contra o limite de 100000 B: estourou por 44 B. Linha de base da T0.1: 99,6 KB. O bloco novo mora em `ui.ts` (index) e soma ~0,4 KB. O limite não foi editado.
Verdict: FAIL (medição) · PENDENTE: decisão da Duda
```

### Recomendações adotadas, a confirmar
- **R-T1.2-1 (limite de 100 KB do 1º acesso, +44 B):** o bloco `terminal` convive com o `term` antigo até a T3.2, que remove o `term` (e `ui.term` é bem maior que o bloco novo), então a folga volta. Adotei seguir (o `verify` não mede esse limite; só o `measureBundle`). Pergunta exata: "Aceita o estouro transitório de 44 B no 1º acesso entre a T1.2 e a T3.2, a ser conferido de novo na T3.2 e na T5.2, ou prefere que o bloco novo nasça em módulo próprio (`terminalText.ts`, fora do `index`) já agora?" (Mudaria o Interface Contract, que diz `ui.terminal`; por isso não fiz.)
- **R-T1.2-2 (chaves sem texto no mockup, escolhi o mais neutro):** `shortcutsLabel` = "Atalhos de comandos" / "Command shortcuts"; `candidates` = "Candidatos:" / "Candidates:"; `commandLabel` = "Comando" / "Command" (do mockup, `aria-label="Comando"`). Pergunta exata: "Aceita esses três rótulos?"
- **R-T1.2-3 (`intro` e `hint` sem nome):** o mockup tem "duda@portfolio — digite “ajuda”…"; como o critério proíbe nome no bloco, `intro` ficou "digite “ajuda” para ver os comandos" e `hint` "dica: digite “ajuda”" (o mockup põe `ajuda` em negrito; a T2.3 decide a marcação). Pergunta exata: "O prefixo `duda@portfolio —` da introdução deve voltar (lido de `portfolio`/conteúdo, na T2.2) ou fica sem?"
- **R-T1.2-4 (EN do `exit` e `descriptions`):** "Exit the terminal" (o requisito dá só o PT "Sair do terminal") e traduções livres das oito descrições do mockup ("lists the commands", "lists the site sections", "who I am", "lists the projects", "resume summary", "education and courses", "email, GitHub and LinkedIn", "back to the start"); `pagesLabel` EN "Prefer no terminal?". Pergunta exata: "Aprova esses textos em EN?"
- **R-T1.2-5 (forma das descrições):** as oito vivem em `descriptions` (objeto por `CommandId`), não como oito chaves soltas. Pergunta: "Serve?"

## T1.3 `sources.ts`: o único adaptador de conteúdo (TD-008), 2026-11-24

Dependências: T1.1 fechada (bloco acima); gate da 003 conferido (conteúdo em `src/content/`, no `registry`; `resume`, `academics`, `projects` e `contact` têm todos os campos usados; nenhum campo faltou, nada inventado). Arquivos: `src/terminal/sources.ts`, `src/terminal/equivalence.test.ts` (novos), `src/content/importers.test.ts` (nova lista `TERMINAL_READERS = ['src/terminal/sources.ts']`, no molde de RESUME/CATALOG/SHELF_READERS), `design.md` (tabela "Saída de cada comando" e nota v0.2.1). Terminal antigo intacto. Nada importa `sources.ts` ainda, então o bundle do 1º acesso não muda (o terminal novo ficará em chunk próprio quando a T2.2 o ligar).

### Campos fixados (Q-T2; a Duda revê no fechamento)
- `profileLine(lang)`: `"<resume.name> · <resume.headline[lang]>"`.
- `projectLines(lang)`: `{ id, date, name }[]`; `date` = `formatDate(start)` (só o ano sem mês; `mês/ano` com mês confirmado); ordem: ano mais recente primeiro, ordem do conteúdo quando indeterminada (`compareDates`).
- `resumeSummary(lang)`: `{ about, currentProgram?, skillAreaCount }`: primeira frase de `resume.summary[0]`; `degree` do programa com semestre `inProgress`; `resume.skillAreas.length`.
- `academicSummary(lang)`: por programa, mais recente primeiro (mesma ordem da página): `{ degree, institution, period: "start–end", expected, current }`. Sem nota, disciplina, carga horária ou modalidade.
- `contactChannels()`: `{ key, value, href }` de e-mail, GitHub e LinkedIn (`contact.servicesEmail` fica de fora).
- Rotas (lidas da tabela): `pageHref(routeId, lang)` (lança se a rota não existe) e `menuRoutes(lang)` (rotas com `menu: true` por `order`, `label`, `desc` só se existir, `href` por `pathInLang`).
- Sem texto de interface: rótulos ("previsão", "Para ver os detalhes, abra", link do formulário) ficam para a T1.4 em `ui.terminal`.

```
Claim: equivalência com o conteúdo (V-06): nomes e contagem de projetos, datas sem mês só com ano, campos do acadêmico, canais, rotas do ls pela tabela, varredura de imports e de literais de conteúdo em src/terminal
Command: npx vitest run src/terminal/equivalence.test.ts src/content/importers.test.ts
Exit code: 0
Summary: 2 arquivos, 26 testes passam (equivalence.test.ts novo; importers.test.ts verde com a nova lista).
Verdict: PASS
```
```
Claim: repositório verde
Command: npm run verify
Exit code: 0 (uma 1ª execução parou na etapa 1 por formatação do teste novo, corrigida com prettier --write)
Summary: 5 etapas OK, `verify: OK em 147,0 s` (orçamento 180 s; testes 60,8 s). `npm run content:check` roda dentro das etapas de testes e geração do verify.
Verdict: PASS
```

### Recomendações adotadas, a confirmar
- **R-T1.3-1 (API além das cinco funções):** acrescentei `pageHref` e `menuRoutes`, porque `sources.ts` é o único do terminal que lê a tabela de rotas (TD-008) e a T1.4 precisa de links e do `ls`. Pergunta: "Serve ter `pageHref` e `menuRoutes` em `sources.ts`?" (nota: `match.ts` da T1.1 já importa `fold` de `routes.ts`; a varredura da T1.3 vale só para `src/content`.)
- **R-T1.3-2 (retorno é dado, não Block[]):** as funções devolvem objetos tipados e a T1.4 monta os `Block[]` com os rótulos do `ui.terminal` (que ainda não tem chaves para "previsão", "áreas de competência" etc.). Pergunta: "Aceita que a T1.4 acrescente essas chaves PT/EN ao bloco `terminal`?"
- **R-T1.3-3 (linha do `whoami`):** "nome · cargo" usa `resume.headline` (cargo almejado: "Estágio em Engenharia de Software ..."). Alternativa: `resume.location` (curso e cidade). Pergunta: "Prefere o curso (`location`) em vez do `headline` no `whoami`?"
- **R-T1.3-4 (canais):** só e-mail, GitHub e LinkedIn; `servicesEmail` omitido (é do contato de serviços). Rótulos "E-mail", "GitHub", "LinkedIn" são nomes próprios fixos em `sources.ts`. Pergunta: "Inclui o e-mail de serviços no `contato`?"
- **R-T1.3-5 (ordem dos projetos):** mais recente primeiro (como a página de projetos); itens sem ordem determinável mantêm a ordem do conteúdo. Pergunta: "Serve?"
- **R-T1.3-6 (links de projeto):** `projectLines` não traz link por projeto (o design manda link só para `/projetos`). Pergunta: "O terminal deve linkar cada projeto para `/projetos/<slug>`?"

## T1.4 `commands.next.ts`: os oito comandos (TD-002, TD-006, TD-007), 2026-11-24

Dependências T1.1, T1.2, T1.3: fechadas (blocos acima). Arquivos: `src/terminal/commands.next.ts`, `src/terminal/commands.test.ts`, `src/terminal/removed.test.ts` (novos); `src/i18n/ui.ts` (seis chaves novas em `ui.terminal`, PT e EN). Terminal antigo intacto. Nada importa `commands.next.ts` ainda (chunk próprio quando a T2.2 o ligar). Conteúdo só via `sources.ts`; `commands.next.ts` não importa `src/content`.

API: `runCommand(input, lang): RunResult | null`, com `RunResult = { output: (lang) => Block[] } | { navigate: string }`. `output` é pura e re-chamável por idioma (TD-002); `home` devolve `{ navigate: pageHref('home', lang) }`; vazio devolve `null`. Tabela `commands: Command[]` (ordem de `COMMAND_IDS`; `routeId` em whoami, projetos, curriculo, academico, contato; `ajuda`, `ls` e `home` sem `routeId`).

```
Claim: oito comandos em PT e EN (caixa, acento, espaços), uso:, desconhecido por idioma, quis dizer, entrada hostil como texto, sem fetch/eval, inventário exato e removidos desconhecidos, routeId na tabela e href por pathInLang
Command: npx vitest run src/terminal/commands.test.ts src/terminal/removed.test.ts src/terminal/equivalence.test.ts src/terminal/parity.test.ts src/i18n
Exit code: 0
Summary: 9 arquivos, 92 testes passam (inclui commands.test.ts e removed.test.ts novos, equivalence e paridade verdes com as chaves novas).
Verdict: PASS
```
```
Claim: repositório verde
Command: npm run verify
Exit code: 0
Summary: 5 etapas OK, `verify: OK em 165,6 s (orçamento 180 s)`. Aviso do runner: geração +35 % (12,2 s para 16,5 s), ruído de carga.
Verdict: PASS
```
```
Claim: o JS do 1º acesso continua dentro de 100 KB gzip
Command: npm run build:prova && node scripts/measureBundle.mjs dist-prova
Exit code: 0 no build; measureBundle imprimiu "ESTOUROU a meta" (o exit code do measureBundle não foi capturado: a saída passou por `tail`; o resultado vale pela mensagem)
Summary: 100174 B gzip contra o limite de 100000 B (+174 B). Antes da T1.4: 100044 B (T1.2). As 6 chaves novas de `ui.terminal` somam ~130 B no `index` (ui.ts). Limite não editado.
Verdict: FAIL (medição) · PENDENTE: decisão da Duda (ver R-T1.2-1 e R-T1.4-1)
```

### Recomendações adotadas, a confirmar
- **R-T1.4-1 (chaves novas em `ui.terminal`, resposta à pergunta da T1.3 / R-T1.3-2):** acrescentei seis chaves PT/EN, derivadas do design (tabela "Saída de cada comando") e da TD-006: `helpHint` ("Digite “ajuda”." / "Type “help”."; dica depois de `uso:`, G-03), `detailsPrefix` ("Para ver os detalhes, abra" / "For the details, open"; frase do design), `expectedMark` ("previsão" / "expected"; marcador `expected`), `currentProgramLabel` ("curso atual" / "current program"), `skillAreasLabel` ("áreas de competência" / "skill areas"; campos do `curriculo` fixados na T1.3), `contactFormLabel` ("formulário de contato" / "contact form"; "link para o formulário"). Consequência: `ui.ts` fica no `index` e o 1º acesso passou de 100 044 B para 100 174 B (estouro de 174 B contra o teto da 002). Pergunta exata: "Aprova as seis chaves e os textos PT/EN? E, como o `ui.terminal` já estoura o teto de 100 KB do 1º acesso (+174 B), prefere (a) esperar a T3.2, que remove o `ui.term` antigo e devolve a folga, ou (b) mover o bloco `terminal` para um módulo fora do `index` já agora (muda o Interface Contract, que diz `ui.terminal`)?" Não editei o limite nem o contrato.
- **R-T1.4-2 (forma do retorno):** `runCommand` devolve `{ output }`/`{ navigate }`/`null`, não `Block[]` direto, para o `Entry.output(lang)` poder redesenhar erros (`uso:`, desconhecido) por idioma sem reexecutar. Pergunta: "Serve esse formato para a T2.1/T2.2?"
- **R-T1.4-3 (desconhecido ecoa só o 1º token):** `abrir x y` responde "abrir: comando não encontrado..." e o "quis dizer" usa o 1º token. Pergunta: "Prefere ecoar a linha inteira digitada?"
- **R-T1.4-4 (rótulo dos links de página):** o `label` do link é o próprio caminho (`/projetos`, `/en/projects`), como o design ("abra /projetos"), vindo de `pageHref`; o link do formulário usa `contactFormLabel`. Pergunta: "Serve o caminho como texto do link?"
- **R-T1.4-5 (formato das linhas):** `projetos` = linhas chave/valor (ano ou mês/ano, nome); `academico` = período (com "(previsão)" quando `expected`) e "curso · instituição"; `ls` = rótulo, descrição da rota (ou o caminho se a rota não tiver `desc`) e link; `curriculo` = frase do sobre, curso atual, contagem de áreas e link para `/curriculo`. O visual final é da T2.2. Pergunta: "Serve o formato?"
- **R-T1.4-6 (regra "mais parecido"):** usa `closest` da T1.1 com a regra adotada em R-T1.1-1 (menor distância entre o texto e o nome inteiro ou o começo do nome do mesmo tamanho; ≤ 2 e menor que metade do texto), sem mudança.
- **R-T1.4-7 (descrição do `academico`):** o texto de `ui.terminal.descriptions.academico` ("formação e disciplinas", do mockup) fala em disciplinas, mas a saída do `academico` não mostra disciplinas (design: sem notas nem disciplinas). Pergunta: "Troco a descrição para 'formação' / 'education' ou mostro disciplinas?" (não alterei).

## T2.1 `useTerminal.next.ts`: estado, histórico e Tab (TD-004, TD-005), 2026-11-24

Dependência T1.1: fechada. Arquivos novos: `src/terminal/useTerminal.next.ts` (reducer puro `terminalReducer`, `tabComplete`, `clip`, hook `useTerminal({ lang, onNavigate })`), `src/terminal/useTerminal.test.ts`. Terminal antigo intacto. Nada importa o hook ainda (só o chunk do terminal o fará na T2.2), então o `index` não cresce. Sem `setTimeout`, sem armazenamento, sem `fetch`, sem importar `src/content` (varredura no teste). Texto novo de interface: nenhum (usa `ui.terminal.candidates` e `ui.terminal.opening`, já existentes).

```
Claim: histórico (↑/↓, rascunho, limite 50, sem vazias, sem repetir a anterior), Enter, Tab (um candidato completa; vários completam até o prefixo comum e listam no registro; sem candidato ou campo vazio devolve "não tratou" sem mudar o estado), corte em 200 e 51ª entrada derruba a mais antiga
Command: npx vitest run src/terminal/useTerminal.test.ts
Exit code: 0
Summary: 1 arquivo, 17 testes passam.
Verdict: PASS
```
```
Claim: repositório verde
Command: npm run verify
Exit code: 0
Summary: 5 etapas OK, `verify: OK em 180,0 s` (orçamento 180 s: no limite, carga da máquina; execução anterior 165,6 s). O chunk `index` caiu de 99,1x para 98,82 KB gzip no build normal (sem relação com a T2.1: o hook não entra no bundle).
Verdict: PASS (tempo no limite)
```
Limitação: o hook (a camada fina de `useReducer`/`useCallback`) não tem teste com DOM nesta tarefa (os testes são `.ts`, ambiente node); o `Terminal.next.test.tsx` da T2.2 cobre a ligação (Enter, Tab, ↑/↓ pela tela, `preventDefault` só quando `tab()` devolve `true`).

### Recomendações adotadas, a confirmar
- **R-T2.1-1 (linha de candidatos):** a linha do Tab ambíguo é uma `Entry` com `input` = texto digitado (eco com `$`) e saída "Candidatos: a  b", sem entrar no histórico. Pergunta exata: "A linha de candidatos deve ecoar o texto digitado (como um shell) ou aparecer sem eco?"
- **R-T2.1-2 (`home` no registro):** o comando de navegação entra no registro com a linha "Abrindo…" (`ui.terminal.opening`, tom `dim`) e o hook chama `onNavigate(href)`; o componente da T2.2 decide como navegar. Pergunta: "Serve a linha 'Abrindo…' para `home`?"
- **R-T2.1-3 (Tab ambíguo sem avanço):** se o prefixo comum não é maior que o digitado (ex.: `c`), o texto fica igual e a lista aparece mesmo assim. Pergunta: "Serve?"
- **R-T2.1-4 (histórico guarda o texto aparado):** `trim` antes de gravar; entradas com comando desconhecido também entram no histórico (só vazias são excluídas, como na TD-005). Pergunta: "Serve?"
- **R-T2.1-5 (forma da API):** reducer e `tabComplete` exportados puros; o hook expõe `{ entries, value, change, submit, tab(): boolean, up, down }`. Pergunta: "Serve para a T2.2?"
- **R-T2.1-6 (`maxLength` e colagem):** o reducer corta em 200 (`clip`); o atributo `maxLength` do campo fica para a T2.2.

## T2.3 `hint.ts`: dica de primeira visita (TD-012), 2026-11-24

Dependência T0.1: fechada. Arquivos novos: `src/terminal/hint.ts`, `src/terminal/hint.test.ts` (jsdom pela diretiva `// @vitest-environment jsdom`, prevista em `vite.config.ts`). Terminal antigo intacto. Nada importa `hint.ts` ainda (T2.4 o ligará dentro do chunk do terminal/da página lazy), então o `index` não cresce. Texto de interface novo: nenhum (a T1.2 já tem `ui.terminal.hint`).

API: `HINT_KEY = 'portfolio-terminal-hint'`, `readHintSeen()`, `markHintSeen()` (ambos em try/catch; `localStorage` indefinido, vazio ou que lança vale "não vista"), `useTerminalHint(markOnOpen = true): boolean` (`true` = já vista, esconder). `useSyncExternalStore` com snapshot de servidor `false`; o snapshot do cliente é lido uma vez e guardado por módulo (uma visita), e o store nunca notifica; a marca é gravada no `useEffect` de abertura direto em `localStorage`. A 404 chama com `markOnOpen = false`.

```
Claim: 1ª visita mostra e 2ª não; dica continua visível após a gravação na mesma visita; 404 não grava; localStorage que lança (ou indefinido, ou getter que lança) mostra em toda visita sem lançar; snapshot de servidor é "não vista"; nenhum outro arquivo do terminal usa armazenamento
Command: npx vitest run src/terminal/hint.test.ts
Exit code: 0
Summary: 1 arquivo, 7 testes passam.
Verdict: PASS
```
```
Claim: repositório verde
Command: npm run verify
Exit code: 0 (uma 1ª execução parou no lint por uma linha em branco no teste, corrigida com eslint --fix)
Summary: 5 etapas OK, `verify: OK em 176,8 s` (orçamento 180 s, no limite por carga; testes 70,0 s, dentro dos 90 s).
Verdict: PASS (tempo no limite)
```
Medição do JS do 1º acesso: não rodada (a tarefa não muda o `index`: `hint.ts` não é importado por ninguém; o estouro transitório de ~174 B segue como registrado em R-T1.2-1 e R-T1.4-1).

### Recomendações adotadas, a confirmar
- **R-T2.3-1 (snapshot por módulo):** o snapshot é guardado no módulo, então, dentro de uma mesma sessão de página (SPA), sair de `/terminal` e voltar ainda mostra a dica (a visita é a carga da página); só uma nova carga a esconde. Alternativa seria reler a cada montagem, o que faria a dica sumir ao voltar. Pergunta exata: "Serve 'visita = carga da página', ou a dica deve sumir quando o visitante volta ao `/terminal` na mesma sessão?"
- **R-T2.3-2 (forma da API):** hook único `useTerminalHint(markOnOpen)` que devolve "já vista" (esconder) e grava no efeito; `markOnOpen = false` na 404. Pergunta: "Serve, ou prefere dois hooks separados (leitura e gravação) na T2.4/T4.1?"
- **R-T2.3-3 (valor gravado):** a marca é a string `'1'` (só a presença da chave importa). Pergunta: "Serve, ou prefere gravar a data da 1ª abertura?" (adotei `'1'`: sem dado pessoal nem data.)
- **R-T2.3-4 (teste em jsdom no `.test.ts`):** `hint.test.ts` usa jsdom pela diretiva de arquivo, para manter o nome pedido pela tarefa. Pergunta: "Serve, ou prefere `hint.test.tsx` no projeto `dom`?"

## T2.2 `Terminal.next.tsx`, `TerminalOutput.next.tsx` e `terminal.next.css` (TD-003, TD-014), 2026-11-24

Dependências T1.4, T2.1, T0.2: fechadas (blocos acima). Arquivos novos: `src/terminal/Terminal.next.tsx`, `src/terminal/TerminalOutput.next.tsx`, `src/styles/terminal.next.css`, `src/terminal/Terminal.next.test.tsx`. Terminal antigo, `main.tsx`, `ui.ts`, `importers.test.ts` e specs intactos (nenhuma chave nova de texto; nenhuma trava da 003 exigiu leitor, pois os componentes não importam conteúdo). Textos só de `ui.terminal` (`intro`, `title` como nome da seção, `commandLabel`, `shortcutsLabel`) e nomes dos comandos de `COMMAND_NAMES`.

Como ficou:
- `Terminal`: `section aria-label=title`; introdução (`p`) fora do log; `div role="log" aria-live="polite"` vazio na montagem, uma `div` por entrada (chave = `entry.id`, só acrescenta; `entry.output(lang)` é chamada no desenho, então trocar o idioma redesenha sem reexecutar); eco com `$` `aria-hidden`; `form` com `label.sr-only`, `maxLength` 200, `autocomplete=off`, `autocapitalize=none`, `spellcheck=false`, `enterkeyhint=send`; `role="group"` com um botão por comando. Sem autofoco. `home` navega com `navigate` do roteador (`onNavigate`).
- Teclas: Tab chama `preventDefault` só quando `tab()` devolve `true` (Shift+Tab e modificadores nunca são interceptados); ↑/↓ chamam `preventDefault` e o hook; nada de Ctrl+L, Ctrl+C ou Esc.
- Atalho: grava o nome no campo e, no efeito da renderização seguinte, chama o mesmo `submit` do Enter e devolve o foco ao campo.
- Rolagem: `scrollIntoView({ block: 'nearest', behavior: 'auto' | 'smooth' })` conforme `prefersReducedMotion()`, após cada nova entrada.
- `TerminalOutput`: linha, chave/valor (`dl.t-kv`, valor vira link quando há `href`) e link, tudo como nó de texto; caminho `/...` vai por `Link` do roteador, o resto por `a`. Sem `dangerouslySetInnerHTML`.
- `terminal.next.css`: só tokens, sem hex, degradê, `animation` ou `transition`; alvo mínimo 44 px (campo e atalhos), foco visível 3 px com `--accent`. Reaproveita `t-*`, `t-kv`, `sr-only` de `shell.css`. `prefers-reduced-motion`: sem movimento em lugar nenhum, vale por construção e pela regra global da `base.css`.

```
Claim: Enter, Tab (completa, ambíguo lista, sem candidato não chama preventDefault), ↑/↓ com rascunho, atalhos devolvem o foco, log vazio e educado, intro fora do log, sem autofoco, limite de 50, PT e EN, troca de idioma sem reexecutar nem perder nós, entrada hostil como texto, varredura sem dangerouslySetInnerHTML/eval/fetch/timer/conteúdo/armazenamento, CSS sem hex/degradê/animation/transition
Command: npx vitest run src/terminal/Terminal.next.test.tsx
Exit code: 0
Summary: 1 arquivo, 29 testes passam (a 1ª rodada falhou em 2 testes meus: um Tab com "proje", que é prefixo de projetos e de projects, logo ambíguo; e a varredura casando um comentário. Corrigidos no teste, não no código).
Verdict: PASS
```
```
Claim: repositório verde
Command: npm run verify
Exit code: 0 (uma 1ª execução parou na etapa 1 por formatação de 2 arquivos novos, corrigida com prettier --write)
Summary: 5 etapas OK. `verify: OK em 180,6 s` (limite 180 s excedido por 0,6 s; carga da máquina, como nas T0.2, T2.1 e T2.3; limite não editado). O `index` ficou em 98,82 KB gzip no build normal; o terminal novo ainda não é importado por ninguém.
Verdict: PASS com ressalva (tempo)
```
```
Claim: o terminal novo fica em chunk próprio (lazy), fora do index
Command: nenhum nesta tarefa
Exit code: n/a
Summary: nada importa `Terminal.next.tsx` ainda; ele nasce fora do `index` por não estar no grafo. O `lazy()`/`import()` que o liga é da T2.4 (página, lazy já existente) e da T4.1 (404). O tamanho do chunk e do CSS (≤ 10 KB e ≤ 3 KB gzip) só se mede na T5.2.
Verdict: PENDENTE (T2.4/T4.1/T5.2)
```
```
Claim: visual, contraste AA, foco visível e alvo de 44 px no navegador
Command: nenhum (o CSS não roda no vitest; Playwright/Chrome/Lighthouse negados)
Exit code: n/a
Summary: conferido só por leitura do CSS (tokens, `min-height: 44px`, `:focus-visible`); o contraste usa pares de tokens já cobertos por `contrast.test.ts` da 002, mas as combinações `--dim`/`--err` sobre `--surface` e `--text` sobre `--bg` neste componente não têm teste próprio.
Verdict: PENDENTE (T5.1: axe, contraste e captura em Chrome)
```

### Recomendações adotadas, a confirmar
- **R-T2.2-1 (primeiro item focável é da página):** "Sair do terminal" é da `TerminalPage` (T2.4), não do `Terminal`; o teste desta tarefa renderiza um link "Sair" de teste antes do `Terminal` só para provar que o `Terminal` não rouba o foco nem tem autofoco. V-02 de verdade (e a ordem da 404) fica para T2.4/T4.1. Pergunta exata: "Serve que o teste de ordem de foco com a página real seja da T2.4 (e o da 404 da T4.1)?"
- **R-T2.2-2 (valor é o link):** em `rows`, o `href` liga o **valor** (design: "valor pode ser link"); no `ls` isso faz a descrição virar o link e o rótulo ficar texto. Pergunta exata: "No `ls`, o link deve estar no rótulo (nome da seção) em vez da descrição?" (exigiria mudar `commands.next.ts` ou o tipo `Block`.)
- **R-T2.2-3 (atalho sobrescreve o campo):** clicar num atalho substitui o texto que estava no campo e executa. Pergunta: "Serve, ou o atalho deve preservar o rascunho?"
- **R-T2.2-4 (introdução sem prefixo):** `intro` sem `duda@portfolio —` (segue R-T1.2-3, ainda sem resposta).
- **R-T2.2-5 (prompt `$`):** `$` decorativo com `t-accent`; sem o `Prompt.tsx` (design TD-010). Eco do Tab ambíguo mostra o texto digitado (R-T2.1-1).
- **R-T2.2-6 (foco na montagem, T4.1):** o `Terminal` não tem prop de foco inicial; a T4.1 precisa dela (ou de um `ref`) para "foco na linha de comando ao abrir pela 404". Pergunta: "Posso acrescentar uma prop `autoFocus` opcional (falsa por padrão) na T4.1?"
- **R-T2.2-7 (classes novas):** prefixo `terminal-*` (sem colisão com `term-*` do CSS antigo, que ainda é carregado no `main.tsx`). `terminal-ok` existe para o tom `ok`, que nenhum comando usa hoje.
- **Pendente herdado:** estouro transitório do 1º acesso (R-T1.2-1, R-T1.4-1) não foi remedido (esta tarefa não muda o `index`).

## T2.4 `TerminalPage.next.tsx` e o HTML pré-renderizado (TD-009), 2026-11-24

Dependências T2.3 e T1.2 (e T2.2): fechadas. Arquivos novos: `src/pages/TerminalPage.next.tsx`, `scripts/prerenderTerminal.test.ts`. Alterados: `src/styles/terminal.next.css` (acréscimo `.tpage*`, só tokens, sem animation/transition), `src/terminal/Terminal.next.test.tsx` (ver R-T2.4-5). Rota e `lazyPages` atuais, terminal antigo e `.status` intactos; nada importa a página nova ainda (a T3.1 a liga), então o `index` não cresce.

Como ficou: `div.tpage` dentro do `main` da casca `bare`, na ordem do DOM: `Link` "Sair do terminal" (para `pageHref('home', lang)`), `h1` "Terminal", dica (`p[hidden]` quando `useTerminalHint()` diz já vista), `Terminal.next` só depois da hidratação (`useSyncExternalStore`, servidor `false`), `nav` com a lista "Prefere sem terminal?" (um link por rota de menu, de `menuRoutes`, com `desc` quando existe) e `<noscript>` com `ui.terminal.noJs`, depois da lista (por isso "acima" no texto vale). Textos só de `ui.terminal`; nenhuma chave nova. O `prerender` (react-dom/static) emite o conteúdo do `<noscript>`: o fallback do TD-009 não foi necessário.

```
Claim: HTML pré-renderizado de /terminal e /en/terminal (V-10): um main, um h1, lang e data-shell=bare, "Sair do terminal" primeiro e link para a home do idioma, lista de rotas do menu como links (contagem e hrefs da tabela), dica e mensagem sem JavaScript, sem form, input nem role=log, /terminal fora da lista, canonical e hreflang recíprocos (G-09), rota bare e fora do menu
Command: npx vitest run scripts/prerenderTerminal.test.ts
Exit code: 0
Summary: 1 arquivo, 13 testes passam (projeto unit, Node, 3,7 s).
Verdict: PASS
```
```
Claim: repositório verde
Command: npm run verify
Exit code: 0 (3 execuções anteriores pararam: tipos e lint no teste novo, corrigidos; depois a suíte falhou 2 vezes por timeout de 20 s no teste de 50 entradas da T2.2 sob carga, ver R-T2.4-5)
Summary: 5 etapas OK, `verify: OK em 166,9 s` (orçamento 180 s; testes 75,4 s, 2176 passam).
Verdict: PASS
```
```
Claim: build e dist válidos
Command: npm run build && node scripts/checkDist.mjs dist
Exit code: 0 e 0
Summary: `checkDist: OK (52 páginas)`.
Verdict: PASS
```
```
Claim: a página nova não piora o JS do 1º acesso
Command: nenhum (a página não está no grafo: nada a importa até a T3.1, que a liga pelo `lazy` já existente)
Exit code: n/a
Summary: o estouro transitório de ~174 B (R-T1.2-1, R-T1.4-1) não foi remedido. Medição do chunk e do CSS fica na T5.2.
Verdict: PENDENTE (T3.1/T5.2)
```
```
Claim: sem divergência de hidratação e sem CLS ao montar o terminal; ordem de foco com a página real; visual
Command: nenhum (exige navegador; Playwright/Chrome/Lighthouse negados). O teste de hidratação existente da 002 (`src/mount.test.tsx`) roda no verify, mas a página nova só entra na rota na T3.1
Exit code: n/a
Summary: por construção o servidor e a 1ª hidratação renderizam o mesmo (terminal só depois, snapshot `false`; dica com snapshot de servidor `false`). Altura do `hidden` da dica e reserva de espaço do terminal não medidos.
Verdict: PENDENTE (T3.1: hidratação com a rota real; T5.1/T5.2: CLS, axe, foco)
```

### Recomendações adotadas, a confirmar
- **R-T2.4-1 (`nav` nomeado pelo rótulo visível, não `aria-label="Páginas"`):** o design diz `nav aria-label="Páginas"`, mas `ui.terminal` não tem texto "Páginas"/"Pages" (e o critério proíbe chave nova). Usei `aria-labelledby` apontando para o texto visível "Prefere sem terminal?" / "Prefer no terminal?". Pergunta exata: "Aceita o nome do `nav` ser 'Prefere sem terminal?', ou crio a chave `terminal.pagesNav` ('Páginas'/'Pages')?"
- **R-T2.4-2 (dica com `hidden`, altura):** a dica some com o atributo `hidden` (display none) quando já vista; o design pede "sem mudar a altura da linha", o que o `hidden` não garante (o layout é uma grade com `gap`, então a coluna sobe uma linha). Não mexi para evitar CSS sem medição. Pergunta exata: "A dica deve esconder com `visibility: hidden` (mantém a altura, mas deixa um vazio) ou com `hidden` (some, e o conteúdo sobe uma linha após a hidratação, possível CLS)?" Medir na T5.2.
- **R-T2.4-3 (terminal sem marcador reservado):** como a T2.2 já está fechada, a seção do terminal usa o `Terminal.next` real, só no cliente; sem altura reservada no HTML estático (o formulário e os atalhos entram depois da hidratação, empurrando a lista de páginas). Pergunta exata: "Reservo uma altura mínima no servidor para o terminal (evita CLS, deixa um vazio sem JavaScript) ou aceita o deslocamento?" Medição na T5.2 decide.
- **R-T2.4-4 (importação estática do terminal na página):** `TerminalPage.next` importa `Terminal.next` estático (mesmo chunk lazy da página), em vez de `lazy()` próprio; assim o HTML da página e o terminal chegam juntos e a página nunca fica sem o terminal depois da hidratação. Pergunta: "Serve, ou prefere `lazy()` separado para o terminal (a lista de páginas sai mais cedo, o terminal chega depois)?"
- **R-T2.4-5 (ajuste de teste da T2.2, fora do escopo estrito):** `Terminal.next.test.tsx` > "o registro guarda no máximo 50 entradas" levava ~13 s sozinho e estourava o timeout de 20 s sob carga, derrubando o `verify` (e os testes seguintes em cascata). Troquei `user.type('{Enter}')` por `fireEvent.submit(form)` (mesmo caminho do Enter pelo `onSubmit`), e o teste caiu para ~8,5 s. Nenhum limite de orçamento ou timeout global foi editado. Pergunta: "Serve o ajuste? Ele ainda leva ~8,5 s: prefere reduzir para menos iterações ou elevar o timeout só desse teste?"
- **R-T2.4-6 (teste em `.ts` com `createElement`):** o teste é `.ts` (projeto `unit`, Node, sem jsdom, como `prerender.test.ts`) e usa `createElement` com `children` por prop, com `eslint-disable react/no-children-prop` só nesse trecho (necessário porque o tipo do provedor exige `children` e a regra proíbe a forma de argumentos extra com os overloads). Pergunta: "Serve, ou prefere o teste em `.tsx` no projeto `dom` (jsdom, mais lento)?"
- **R-T2.4-7 (estilo da página):** classes novas `tpage*` em `terminal.next.css` (fora do `terminal.css` antigo, ainda carregado no `main.tsx`); layout simples (uma coluna de até 48 rem), alvos ≥ 44 px, foco visível de 3 px. Visual não conferido em navegador. Pergunta: "O visual da página (coluna única, lista de páginas abaixo do terminal) segue o mockup `Terminal.dc.html`?"
- **Pendente herdado:** estouro transitório do 1º acesso (R-T1.2-1, R-T1.4-1); `useTerminalHint(true)` grava a marca ao montar a página (não ao montar o `Terminal`), igual a DQ-008 ("ao abrir").

## T3.1 Trocar o terminal e remover `src/terminal/` antigo (TD-001), 2026-11-24

Dependências T2.2, T2.4, T1.4 e a 003: fechadas (blocos acima; 003 implementada, G-01). `node scripts/status.mjs check 009-terminal tasks:approved` saiu 0. `git diff src/App.test.tsx` estava vazio antes de editar (regra do diff alheio): as edições do arquivo nesta tarefa são todas minhas.

### Mapa de consumidores (fora de `src/terminal/`), antes de apagar
- `src/pages/TerminalPage.tsx` (antigo): importava `Terminal`, `TerminalSession`, `CommandCatalog`. Substituído por `TerminalPage.next.tsx` renomeado. `lazyPages.ts` não mudou (`./TerminalPage`), `App.tsx` e `routes.ts` não mudaram.
- `src/components/CommandCatalog.tsx` (importava `terminal/catalog`) e `RunButton.tsx` (importava `terminal/sessionContext`): só o `TerminalPage` antigo os usava.
- Testes que dirigiam o terminal antigo: `App.test.tsx`, `appImports.test.ts`, `Overlays.test.tsx`, `InfoPages.test.tsx`, `Workspace.test.tsx`, `components/shell/SiteShell.test.tsx`, `data/themes.test.tsx`, e `src/styles/notFoundCss.test.ts` (achado: `TerminalPage` passou a contar como "fora de src/terminal").
- Sem consumidor de produção: `Home`, palette, overlays, `NotFound` (só `Prompt`, que fica), `sections`, `main.tsx`, `router.tsx`. `sectionViews`, `commands.tsx`, `TerminalProvider`, `CommandInput`, `catalog` e `extras/*` só eram usados dentro de `src/terminal/` e pelo `TerminalPage` e `CommandCatalog` antigos. `terminalUrl` e `fortunes.ts` não têm mais leitor de produção (ficam para T3.3 e T3.2).
- `importers.test.ts`: a lista de leitores nunca citou arquivo do terminal antigo; `TERMINAL_READERS = ['src/terminal/sources.ts']` segue valendo e passa. Nada a tirar.

### Feito
- Renomeados (git mv): `commands.next.ts` para `commands.ts`; `useTerminal.next.ts` para `useTerminal.ts`; `Terminal.next.tsx` para `Terminal.tsx`; `TerminalOutput.next.tsx` para `TerminalOutput.tsx`; `Terminal.next.test.tsx` para `Terminal.test.tsx`; `src/pages/TerminalPage.next.tsx` para `TerminalPage.tsx`; `src/styles/terminal.next.css` para `terminal.css` (substitui o `terminal.css` antigo de 607 linhas; o novo tem 116). Imports e comentários dos testes atualizados.
- Removidos (lista aprovada DQ-010, dentro de `src/terminal/`): `extras/` inteira (`Boot.test.tsx`, `Boot.tsx`, `Matrix.tsx`, `ascii.test.ts`, `ascii.ts`, `extras.test.tsx`, `fun.tsx`, `gitlog.tsx`, `index.ts`, `neofetch.tsx`, `pages.tsx`, `personal.test.tsx`, `personal.tsx`, `personalView.tsx`, `phase3.test.tsx`, `stats.tsx`), `commands.tsx`, `TerminalSession.tsx`, `sessionContext.ts`, `outputs.tsx`, `views.tsx`, `sectionViews.tsx`, `sectionsHelpers.ts`, `pageIndex.tsx`, `catalog.ts`, `CommandInput.tsx`, `deadCode.test.ts`, `redirect.test.tsx`, `sections.index.test.tsx`, `sections.nav.test.tsx`, `sections.pagesA.test.tsx`, `sections.pagesB.test.tsx`; mais os `Terminal.tsx`, `TerminalOutput.tsx`, `useTerminal.ts`, `Terminal.test.tsx`, `TerminalPage.tsx` e `terminal.css` antigos (substituídos pelos renomeados).
- Removidos fora da lista da T3.1, antecipados da T3.2 por obrigação: `src/components/CommandCatalog.tsx` e `src/components/RunButton.tsx` (ver R-T3.1-1).
- Ajustados (só testes): `appImports.test.ts` (o caso da sessão/RunButton virou "TerminalPage é lazy e monta o Terminal"); `App.test.tsx` (rótulo "Comando", página nova, `/?cmd=` sem a checagem de query); `Overlays.test.tsx` (tirado o caso `atalhos`/`ajuda` no terminal antigo e os helpers); `InfoPages.test.tsx` (tirados os casos `setup`, `agora`, `ls`/`cd` no terminal antigo e o teste de comandos `agora`/`setup`); `Workspace.test.tsx` (tirados `github` e o catálogo de comandos); `SiteShell.test.tsx` (nenhum `nav` fora do `main`; o novo `nav` "Prefere sem terminal?" fica dentro dele); `themes.test.tsx` (tirado o bloco do comando `tema`, agora desconhecido); `notFoundCss.test.ts` (`TerminalPage.tsx` fora da varredura de "fora do terminal", pois está no chunk do `Terminal`); `Terminal.test.tsx` (teste dos 50 com `xyz`, ver R-T3.1-5).
- `removed.test.ts` ganhou a varredura da T3.1: nenhum arquivo de produção de `src/` com `neofetch|fortune|BootSequence` (exceto `src/data/fortunes.ts`, que a T3.2 remove, com comentário), nenhum `*.next.*` em `src/`, nenhum `setTimeout`/`setInterval`/`requestAnimationFrame` em `src/terminal/`, CSS do terminal sem `animation`/`transition`.
- Não tocados: `src/main.tsx` (ainda importa `./styles/terminal.css`, agora o CSS novo; a T3.3 tira), `routes.ts`, `sections.ts`, `ui.ts` (`ui.term` e `ws.terminal.*` ficam para a T3.2), `fortunes.ts`, `terminalUrl`, `router.tsx`, `NotFound.tsx`, `Prompt.tsx`, spec 008, `.status`.

### Evidência
```
Claim: nenhum arquivo *.next.* sobra
Command: git ls-files "src/terminal/*.next.*" "src/**/*.next.*"
Exit code: 0
Summary: saída vazia (0 arquivos).
Verdict: PASS
```
```
Claim: tipos limpos com o terminal antigo removido (o tsc pegou só testes que importavam o antigo, corrigidos)
Command: npx tsc --noEmit
Exit code: 0
Summary: sem erro.
Verdict: PASS
```
```
Claim: V-05, V-11, CSS, resíduos e paridade com o terminal novo na rota
Command: npx vitest run (dentro do verify) e, à parte, npx vitest run src/terminal/Terminal.test.tsx src/data/themes.test.tsx src/components/shell/SiteShell.test.tsx src/App.test.tsx
Exit code: 0
Summary: suíte inteira verde no verify; os 4 arquivos mais afetados, à parte: 75 testes passam. A 1ª execução do verify falhou em 8 testes (3 arquivos que dirigiam o terminal antigo, SiteShell, themes, App `?cmd=` e o teste de 50 entradas, que estourou 20 s sob carga); corrigidos, ver "Feito".
Verdict: PASS
```
```
Claim: varredura de resíduo (variante com escopo: fortunes.ts, terminalUrl e as chaves de ui são da T3.2/T3.3)
Command: git grep -n -i -E "neofetch|fortune|BootSequence|TerminalProvider|RunButton|CommandCatalog" -- src e2e ':!src/terminal/removed.test.ts'
Exit code: 0 (há resultado)
Summary: em produção só sobra src/data/fortunes.ts (T3.2). O resto são dados de teste: notFoundCss.test.ts (comentário sobre `.t-neofetch`), match.test.ts (lista de nomes desconhecidos) e appImports.test.ts (a regex proíbe TerminalProvider). A expressão literal da T5.3, que inclui terminalUrl, só zera depois da T3.2 e da T3.3.
Verdict: PASS (escopo da T3.1)
```
```
Claim: repositório verde
Command: npm run verify
Exit code: 0 (1ª execução: 1 em testes, 8 falhas, 264,1 s com a máquina carregada; 2ª, depois das correções)
Summary: 5 etapas OK, `verify: OK em 158,4 s` (orçamento 180 s; testes 72,4 s, dentro dos 90 s).
Verdict: PASS
```
```
Claim: o 1º acesso não piorou e voltou a caber no limite da 002
Command: npm run build:prova && node scripts/measureBundle.mjs dist-prova
Exit code: 0 e 0
Summary: JS do 1º acesso 99,9 KB gzip (2 arquivos; limite 100 KB; antes 100 174 B, estouro de 174 B nas T1.4 a T2.4), CSS do 1º acesso 12,2 KB gzip (antes 13,2 KB; limite 20 KB). Chunk `TerminalPage` 10 597 B bruto, 4 158 B gzip (antes 16,23 KB gzip; meta do terminal novo 10 KB: dentro). `terminal.css` novo: 2 555 B bruto, 840 B gzip isolado (meta 3 KB; hoje ainda dentro do CSS do 1º acesso porque o `main.tsx` o importa até a T3.3). Limites não editados. A queda vem de saírem o `Terminal` e a página antigos; o `ui.term` ainda existe (sai na T3.2).
Verdict: PASS
```
```
Claim: o HTML pré-renderizado real de /terminal e /en/terminal (build prova) é a página nova
Command: grep -o em dist-prova/terminal.html e dist-prova/en/terminal.html (h1, "Sair do terminal", noscript, form)
Exit code: 0
Summary: nos dois: 1 `h1`, "Sair do terminal" presente, 1 `noscript`, 0 `form`; `hreflang` alternate e x-default presentes. `scripts/prerenderTerminal.test.ts` segue renderizando o `TerminalPage` direto (agora o componente real da rota).
Verdict: PASS
```
```
Claim: `/terminal` funciona no navegador (hidratação real, foco, visual, contraste, CLS)
Command: nenhum (Playwright/Chrome/Lighthouse negados)
Exit code: n/a
Summary: coberto só por jsdom (`App.test.tsx` abre a rota e acha o campo "Comando"; `mount.test.tsx` da 002 verde no verify).
Verdict: PENDENTE (T5.1 e T5.2)
```

### Recomendações adotadas, a confirmar
- **R-T3.1-1 (CommandCatalog e RunButton saíram na T3.1, não na T3.2):** a T3.1 manda apagar `catalog.ts` e `sessionContext.ts` e o `tsc` precisa passar no mesmo commit; `CommandCatalog` importa `catalog` e `RunButton` importa `sessionContext`, e só o `TerminalPage` antigo os usava. Mantê-los quebraria o repositório. Pergunta exata: "Aceita que `CommandCatalog.tsx` e `RunButton.tsx` saiam já na T3.1 (a T3.2 fica só com `fortunes.ts`, `ui.term`/`ws.terminal.*` e o e2e), e que eu emende a T3.1 e a T3.2 no texto?" Emenda proposta (tasks.md NÃO editado): T3.1 passa a listar os dois; a verificação da T3.2 perde esses nomes.
- **R-T3.1-2 (testes ajustados na T3.1, não na T3.2):** `App.test.tsx`, `Overlays.test.tsx`, `InfoPages.test.tsx`, `Workspace.test.tsx`, `appImports.test.ts`, e também `SiteShell.test.tsx` e `themes.test.tsx` (estes dois não estavam na lista da T3.2) tinham de mudar aqui, senão o `verify` quebra. Nenhum texto de spec mudou. Pergunta exata: "Aceita a antecipação, e que a T3.2 considere esses ajustes feitos?" Emenda proposta: incluir `SiteShell.test.tsx` e `themes.test.tsx` na lista; o bloco do comando `tema` de `themes.test.tsx` saiu porque `tema` agora é desconhecido (FR-005).
- **R-T3.1-3 (`/?cmd=` até a T3.3):** `/?cmd=x` leva a `/terminal?cmd=x`; antes, a sessão antiga limpava a query. Agora a query fica na barra até a T3.3 simplificar `legacyCommandTarget`. Tirei só a checagem `search === ''` do `App.test.tsx`; a T3.3 precisa recolocá-la (já está nos testes dela). Pergunta exata: "Serve esperar a T3.3 para limpar a query?"
- **R-T3.1-4 (`terminal.css` no 1º acesso até a T3.3):** o `main.tsx` ainda importa `./styles/terminal.css`, agora o CSS novo (840 B gzip), e o `Terminal` o importa também. A T3.3 tira a linha do `main.tsx`. Só registro.
- **R-T3.1-5 (teste de 50 entradas):** estourou 20 s sob carga no 1º `verify` desta tarefa (31,6 s). Troquei `ls`/`ajuda` por `xyz` (mesmo caminho do reducer e do log, saída curta). Não mexi em timeout. Pergunta exata: "Serve, ou prefere que o limite de 50 seja testado só no reducer (já coberto por `useTerminal.test.ts`) e o teste de tela fique com menos iterações?"
- **R-T3.1-6 (resíduos de CSS e texto, sem remover):** `responsive.css` ainda tem regras de `t-run`, `t-ls`, `term-quick` e `term-input` que valiam só para o terminal antigo (R-T0.2-1); `fortunes.ts` e `terminalUrl` ficam para T3.2/T3.3; `ui.term`, `ws.terminal.*` e `t.ws.terminal.catalog*` ficam sem leitor até a T3.2. Pergunta: "A T3.2 deve também limpar as regras mortas de `responsive.css`?" (fora do escopo escrito; nada feito sem aprovação.)
- **R-T3.1-7 (comentário inexato em InfoPages.test.tsx):** o comentário "Remover na 009: some junto com data/now.ts e data/uses.ts, que só o terminal ainda lê" ficou inexato: `Home.tsx`, `InfoBodies.tsx` e `routeStatus.ts` ainda leem `data/now` e `data/uses`. Não removi nada. Pergunta exata: "`data/now.ts` e `data/uses.ts` ficam (lidos por Home e routeStatus), e eu apago só o comentário e a equivalência 'descartável'?"
- **Herdado:** R-T1.2-1 e R-T1.4-1 (estouro transitório de 174 B do 1º acesso) ficaram resolvidos por esta troca (99,9 KB), sem editar limite; a Duda só precisa dar ciência. As perguntas das T0.1 a T2.4 seguem em aberto, sem alteração.

## T3.2 Remover o que fica fora de `src/terminal/` (CommandCatalog, RunButton, fortunes, `ui.term`), 2026-11-24

Dependência T3.1: fechada (bloco acima). `node scripts/status.mjs check 009-terminal tasks:approved` saiu 0. `src/App.test.tsx` não foi tocado nesta tarefa (regra do diff alheio: sem edição, nada a registrar).

### Já feito na T3.1 (conta como feito)
`src/components/CommandCatalog.tsx`, `src/components/RunButton.tsx` e os ajustes de `App.test.tsx`, `Overlays.test.tsx`, `InfoPages.test.tsx`, `Workspace.test.tsx`, `appImports.test.ts` (caso `TerminalProvider`/`RunButton`/`CommandCatalog`).

### Mapa de consumidores (antes de apagar)
- `src/data/fortunes.ts`: `git grep fortunes|Fortune` sem leitor em `src`, `scripts`, `e2e` (só `removed.test.ts` e `match.test.ts`, que o citam como dado). Apagado.
- `ui.term` (PT e EN): `git grep` sem leitor (`.term.`, `t.term`, `ui[...].term`); `tsc --noEmit` exit 0 depois de remover. Apagado.
- `ws.terminal.*` (`catalog`, `catalogLead`, `categories`, `needsArg`): sem leitor desde a T3.1 (só o `CommandCatalog` os lia); `tsc` exit 0. Apagado em `wsPt` e `wsEn`.
- `cmdbar.*` (ui.ts) e `ws.*` restantes: NÃO eram lidos só por eles; `cmdbar.*` não tem leitor nenhum hoje (nem do terminal antigo; é de outra feature), então fica fora do escopo da T3.2 e foi mantido.
- `ws.home.terminalText|terminalOpen|terminalTry`: sem leitor, mas não estão na lista da T3.2 (`ws.terminal.*`); mantidos (ver R-T3.2-2).

### Feito
- Removidos: `src/data/fortunes.ts`; bloco `term` em `ui.ts` (pt e en, inclui `nav.*`, `firstVisit`, `try`, `degrees`, `hours`); bloco `terminal` em `ws.ts` (`wsPt`, `wsEn`); teste "comando stats no terminal" de `e2e/site.e2e.ts`.
- `src/terminal/removed.test.ts`: tirada a exceção `PENDING_T3_2` da varredura de resíduo; novo bloco "texto do terminal antigo removido (T3.2)" (ui sem `term` e `ws` sem `terminal` em PT e EN; `fortunes.ts`, `CommandCatalog.tsx`, `RunButton.tsx` não existem).
- Paridade PT/EN: `src/i18n` verde (as duas línguas perderam o mesmo bloco; `ui.terminal` novo intocado).
- Não tocados: `terminalUrl`, `?cmd=`, `routes.ts`, `main.tsx`, `sections.ts` (T3.3), `data/now.ts`, `data/uses.ts`, `responsive.css`, comentário de `InfoPages.test.tsx`, `.status`.

### Evidência
```
Claim: nenhum resíduo de produção dos nomes removidos (restam só dados de teste)
Command: git grep -n -i -E "TerminalProvider|RunButton|CommandCatalog|fortunes" -- src e2e ':!src/terminal/removed.test.ts'
Exit code: 0 (há resultado, não 1 como a spec espera)
Summary: 2 linhas, ambas dado de teste de outras tarefas: `appImports.test.ts:11` (regex que PROÍBE `TerminalProvider`) e `match.test.ts:60` (lista de nomes desconhecidos, contém "fortunes"). Nenhum arquivo de produção. Ver R-T3.2-1.
Verdict: PASS com ressalva (critério literal da spec não zera)
```
```
Claim: tipos, paridade, resíduos e imports
Command: npx tsc --noEmit ; npx vitest run src/terminal/removed.test.ts src/i18n src/appImports.test.ts
Exit code: 0 e 0
Summary: tsc sem erro; testes verdes.
Verdict: PASS
```
```
Claim: repositório verde
Command: npm run verify
Exit code: 0
Summary: 5 etapas OK, `verify: OK em 227,4 s`. ORÇAMENTO excedido: suíte 93,7 s (limite 90 s) e total 227,4 s (limite 180 s); a T3.1 mediu 158,4 s; máquina carregada (outros processos). Limites não editados; exit 0.
Verdict: PASS com ressalva (tempo)
```
```
Claim: o 1º acesso baixou com a remoção de `ui.term`
Command: npm run build:prova && node scripts/measureBundle.mjs dist-prova
Exit code: 0 e 0 (saída: "measureBundle: OK (limites JS 100 KB, CSS 20 KB)"; o exit do 2º passou por `head`, vale a mensagem)
Summary: JS do 1º acesso 98,5 KB gzip (antes 99,9 KB na T3.1; 99,6 KB na linha de base da T0.1), CSS 12,2 KB gzip (inalterado). Limites não editados.
Verdict: PASS
```
```
Claim: e2e removido ainda lista os demais testes
Command: nenhum (Playwright negado)
Exit code: n/a
Summary: o teste foi apagado por edição; `tsc` e `eslint` (verify) cobrem o arquivo, mas o e2e não rodou.
Verdict: PENDENTE (T5.1)
```

### Recomendações adotadas, a confirmar
- **R-T3.2-1 (varredura literal não zera):** a verificação da T3.2 espera exit 1, mas `appImports.test.ts` (regex proibitiva) e `match.test.ts` (lista de nomes desconhecidos) citam os nomes como dado. Mantive. Pergunta exata: "Aceita que a varredura da T3.2/T5.3 exclua também `appImports.test.ts` e `match.test.ts` (dado de teste), ou prefere que eu reescreva esses dois para não citar os nomes?"
- **R-T3.2-2 (chaves mortas fora da lista):** `ws.home.terminalText|terminalOpen|terminalTry` e `ui.cmdbar.*` não têm leitor. Não removi por não estarem na lista. Pergunta exata: "Removo `ws.home.terminal*` (do card antigo da Home) e `ui.cmdbar.*` (sem leitor, de outra feature) nesta frente?"
- **R-T3.2-3 (`responsive.css`):** regras de `t-run`, `t-ls`, `term-quick` e `term-input` seguem (R-T3.1-6, sem resposta; fora do escopo escrito). `term-input` ainda é usada (`shell.css`, `GlobalOverlays`). Pergunta exata: "Removo as regras mortas `t-run`, `t-ls`, `term-quick` de `responsive.css`, mantendo `term-input`?"
- **R-T3.2-4 (comentário "Remover na 009" em `InfoPages.test.tsx`):** a T3.2 não manda mexer; não alterei (R-T3.1-7 segue aberto). Pergunta: "Posso apagar só o comentário e a equivalência 'descartável'?"
- **R-T3.2-5 (`.term-*` em `legacyHashes.test.tsx` e `e2e`):** `legacyHashes.test.tsx:61` checa `.term-screen` nulo (continua válido). Nada a fazer.

## T3.3 Limpar `routes.ts` e `main.tsx`, sem `?cmd=` (TD-013, DQ-006), 2026-11-24

Dependências T3.1 e T0.2: fechadas (blocos acima). `node scripts/status.mjs check 009-terminal tasks:approved` saiu 0. `git diff src/App.test.tsx` estava vazio antes de editar: o único diff do arquivo é meu (a checagem `search === ''`, que a T3.1 tinha tirado).

### Mapa de consumidores (antes de apagar)
- `terminalUrl`: só `routes.test.ts` o lia (sem leitor de produção). Removido junto com o teste "ver no terminal".
- campo `command` (15 rotas + tipo `Route` + comentário de cabeçalho): leitores eram `terminalUrl` e `sectionCommand` em `sections.ts`. `sectionCommand` não tem nenhum leitor (`git grep` só a definição); removida (é o "uso" que a nota v1.1 manda tirar). `git grep` por `.command`/`command:` em `src`, `scripts`, `e2e`, `netlify` não achou outro leitor de rota; `tsc` exit 0.
- `legacyCommandTarget`: fica, simplificada (devolve `/terminal`, sem query); `router.tsx` não mudou.
- `import './styles/terminal.css'` de `main.tsx`: removido; `Terminal.tsx` o importa (chunk da página). `router.tsx` não importa CSS.

### Feito
`src/data/routes.ts` (sem `terminalUrl`, sem `command`, `legacyCommandTarget` sem query), `src/data/sections.ts` (sem `sectionCommand`), `src/main.tsx` (sem o import), `src/data/routes.test.ts` (3 testes novos: sem `command`/`terminalUrl`; terminal `bare`, fora do menu e de `ls`, `/en/terminal` existe; `/?cmd=` leva a `/terminal` sem query), `src/App.test.tsx` (recolocada `search === ''`). Nenhum texto de spec editado.

```
Claim: nenhum resíduo de terminalUrl/command nos três arquivos
Command: git grep -n -E "terminalUrl|command:|\.command\b" -- src/data/routes.ts src/data/sections.ts src/router.tsx
Exit code: 1
Summary: sem saída.
Verdict: PASS
```
```
Claim: rotas, SEO, sitemap, 404 e o redirecionamento sem query
Command: npx vitest run src/data src/App.test.tsx src/styles scripts/prerender.test.ts scripts/prerenderTerminal.test.ts
Exit code: 0
Summary: 26 arquivos, 450 testes passam (inclui notFoundCss.test.ts, que prova que as classes da 404 estão fora de terminal.css).
Verdict: PASS
```
```
Claim: repositório verde
Command: npm run verify
Exit code: 0 (1ª execução: falhou na etapa de testes em 224,0 s com a máquina carregada; `npx vitest run` sozinho passou 164 arquivos/2025 testes; 2ª execução verde)
Summary: 5 etapas OK, `verify: OK em 157,3 s` (orçamento 180 s; testes 72,8 s, dentro dos 90 s).
Verdict: PASS
```
```
Claim: dist válido
Command: node scripts/checkDist.mjs dist (dist do build do verify)
Exit code: 0
Summary: `checkDist: OK (52 páginas)`.
Verdict: PASS
```
```
Claim: o 1º acesso não piorou e terminal.css saiu dele
Command: npm run build:prova && node scripts/measureBundle.mjs dist-prova
Exit code: 0 e 0 ("measureBundle: OK (limites JS 100 KB, CSS 20 KB)")
Summary: JS 98,5 KB gzip (igual à T3.2), CSS 12,0 KB gzip (antes 12,2 KB). Limites não editados.
Verdict: PASS
```
```
Claim: a 404 mantém o estilo sem terminal.css no main.tsx (visual)
Command: nenhum (Playwright/Chrome negados)
Exit code: n/a
Summary: só por teste de CSS (`notFoundCss.test.ts`, definição das classes fora de terminal.css); sem comparação visual nem e2e da 404.
Verdict: PENDENTE (T5.1)
```

### Recomendações adotadas, a confirmar
- **R-T3.3-1 (`sectionCommand` removida):** a nota v1.1 diz que `sections.ts` usa `route.command`; o único uso era `sectionCommand`, sem nenhum leitor. Removi a função inteira. Pergunta exata: "Serve remover `sectionCommand` (em vez de mantê-la sem o campo)?"
- **R-T3.3-2 (`terminalUrl` e `?cmd=`):** removidos como manda a tarefa. O `?cmd=` não é lido por nada; `/?cmd=x` vai a `/terminal`.
- **R-T3.3-3 (cabeçalho de `routes.ts`):** retirei só a linha do `command` no comentário de topo; as demais linhas (que ainda falam de `cd`/`ls`) ficam. Pergunta: "Posso atualizar o resto do comentário de topo de `routes.ts`, que ainda cita `cd`/`ls`/autocompletar do terminal antigo?"
- **Herdadas sem resposta:** R-T3.2-2 (`ui.cmdbar.*`, `ws.home.terminal*` sem leitor), R-T3.2-3/R-T3.1-6 (regras mortas `t-run`, `t-ls`, `term-quick` em `responsive.css`), R-T3.2-4.

## T4.1 `NotFoundTerminal` e o lançador `lazy` (TD-010), 2026-11-24

Dependências T3.1 e T0.2: fechadas (blocos acima). `node scripts/status.mjs check 009-terminal tasks:approved` saiu 0. `src/App.test.tsx` não foi tocado (regra do diff alheio: teste novo em arquivo próprio). `NotFound.tsx` e os textos da 002 não mudaram; o status 404 não foi tocado.

### Feito
- `src/terminal/NotFoundTerminal.tsx` (chunk próprio): botão só após a hidratação (`useSyncExternalStore`, servidor `false`); no servidor sai só `<div class="not-found-terminal"></div>`; `import('./Terminal')` antecipado no foco e no ponteiro e no clique (`aria-busy`, "Abrindo…"); ao montar, `Terminal` com foco na linha; "Fechar o terminal" é o primeiro item e devolve o foco ao botão; falha de import mostra `openFailed` e mantém o botão (nova tentativa possível). Textos só de `ui.terminal` (`openOn404`, `closeOn404`, `opening`, `openFailed`); nenhuma chave nova.
- `src/terminal/Terminal.tsx`: prop opcional `autoFocus` (falsa por padrão; em `/terminal` segue sem autofoco). Ver R-T4.1-1.
- `src/pages/lazyPages.ts` exporta `NotFoundTerminal` (lazy); `src/App.tsx` devolve `<NotFound />` mais `<Suspense fallback={null}><NotFoundTerminal /></Suspense>` no `default`; `src/test/setup.ts` ganhou a entrada `NotFoundTerminal` no mock de `lazyPages` (mesmo molde das demais).
- `src/styles/shell.css`: `.not-found-terminal` (min-height 44px reservado; largura e margem). Ver R-T4.1-2.
- Testes novos: `src/terminal/NotFoundTerminal.test.tsx` (13), `src/terminal/NotFoundTerminal.failed.test.tsx` (2), `scripts/prerenderNotFound.test.ts` (2). A 404 não grava a dica: o `Terminal` não usa `hint.ts` (só a `TerminalPage`); o teste confere que `portfolio-terminal-hint` continua ausente depois de abrir e rodar `ajuda`. Nenhuma trava da 003 (`importers.test.ts`) exigiu leitor: o lançador não importa conteúdo.

```
Claim: 404 mantém texto/sugestões/links; botão ausente no HTML do servidor (só a altura); abrir monta o terminal com foco na linha; "Fechar" é o 1º item e devolve o foco; sete comandos rodam e home navega para a página inicial; oito atalhos; 404 não grava a dica; PT e EN; trocar o idioma com o terminal aberto redesenha sem fechar nem perder o foco; falha de import mostra openFailed (PT e EN); HTML pré-renderizado da 404 (PT e EN) = 002 mais só o div reservado
Command: npx vitest run src/terminal/NotFoundTerminal scripts/prerenderNotFound.test.ts scripts/prerender.test.ts scripts/prerenderPlugin.test.ts
Exit code: 0
Summary: todos os testes passam (15 em jsdom nos dois arquivos NotFoundTerminal, mais 2 do prerender da 404; prerender.test e prerenderPlugin.test, que varre `lazyPages`, seguem verdes).
Verdict: PASS
```
```
Claim: repositório verde
Command: npm run verify
Exit code: 0 (1ª execução parou no lint por falta de linha em branco num teste, 2ª no prettier de outro; corrigidos com --fix/--write; 3ª verde)
Summary: 5 etapas OK, 167 arquivos e 2042 testes passam; `verify: OK em 202,2 s`: ORÇAMENTO excedido (180 s) por carga da máquina (T3.2 teve 227 s, T3.3 157 s). Limites não editados; exit 0.
Verdict: PASS com ressalva (tempo)
```
```
Claim: o lançador sai do `index`, cabe em 1 KB gzip, e o 1º acesso não cresce
Command: npm run build:prova ; node scripts/measureBundle.mjs dist-prova ; gzip -c dist-prova/static/NotFoundTerminal-*.js | wc -c ; node scripts/checkDist.mjs dist
Exit code: 0 ; 0 ("measureBundle: OK (limites JS 100 KB, CSS 20 KB)") ; 0 ; 0 ("checkDist: OK (52 páginas)")
Summary: JS do 1º acesso 98,5 KB gzip (igual ao antes: T3.2/T3.3 também 98,5 KB; limite 100 KB), CSS 12,0 KB gzip (igual). Lançador `NotFoundTerminal-*.js`: 1431 B bruto, 771 B gzip (meta 1 KB: dentro). `Terminal-*.js` 3856 B gzip e `Terminal-*.css` próprios (chunk compartilhado por `TerminalPage` e pelo lançador; `TerminalPage-*.js` 708 B gzip). `dist/404.html` contém o `div` reservado. Limites não editados.
Verdict: PASS
```
```
Claim: 404 no navegador: sem CLS (44 px reservados), hidratação, foco visível, axe, contraste, Lighthouse, e a ordem de foco com a casca real
Command: nenhum (Playwright/Chrome/Lighthouse negados)
Exit code: n/a
Summary: só jsdom e CSS lido. O jsdom não mede layout: a reserva de 44 px é conferida só por regra no CSS (`min-height: 44px`). O botão `.btn` pode ter altura diferente de 44 px (não medido): se for maior, há deslocamento ao hidratar.
Verdict: PENDENTE (T5.1 e T5.2)
```

### Recomendações adotadas, a confirmar
- **R-T4.1-1 (prop `autoFocus` no `Terminal`):** respondi "sim" à pergunta da T2.2 (R-T2.2-6): `Terminal({ autoFocus = false })`, efeito `focus()` na montagem. Pergunta exata: "Aceita a prop `autoFocus` opcional, falsa por padrão, no `Terminal`, e que a T2.2/design registrem que o 'sem autofoco' vale para `/terminal`?"
- **R-T4.1-2 (CSS no `shell.css`, não em `terminal.css`):** a reserva de 44 px precisa existir antes de qualquer chunk (HTML estático), então a regra `.not-found-terminal` vive no CSS do 1º acesso (poucas dezenas de bytes de CSS; JS do `index` não mudou). Alternativa: `style` em linha (sem CSS novo). Pergunta exata: "Serve a regra em `shell.css`, ou prefere `style={{ minHeight: 44 }}` em linha?"
- **R-T4.1-3 (altura do botão):** o botão usa `.btn` da 002 sem tamanho mínimo próprio; a reserva é do contêiner. Pergunta: "Posso dar `min-height: 44px` ao botão de abrir/fechar na 404 (alvo AA) se a T5.1/T5.2 medir menos?"
- **R-T4.1-4 (import antecipado e nova tentativa):** o prefetch (foco/ponteiro) engole a falha; no clique o `import()` é refeito, e em falha o botão volta com `openFailed` ao lado (nova tentativa possível). Não cacheio promessa rejeitada. Pergunta: "Serve, ou `openFailed` deve substituir o botão?"
- **R-T4.1-5 (mock de teste):** o teste de falha troca o mock global de `lazyPages` (setup.ts) só nesse arquivo e usa `fireEvent.click` (o `userEvent` dispara foco/ponteiro e gasta a falha no prefetch, pois o vitest refaz o import de um mock que lançou). O 404 pré-renderizado compara só "texto da 002 + div vazio", não com um HTML de referência salvo da 002 (não existe). Pergunta: "Serve?"
- **R-T4.1-6 (prerender não pré-carrega o lançador):** `LAZY_SOURCE` em `scripts/prerender.ts` mapeia rotas, e a 404 não é rota; o chunk do lançador não entra no `modulepreload` da 404 (o React o baixa após o `index`). Pergunta: "Quer que a 404 pré-carregue `NotFoundTerminal` (mais um preload na 404 e mudança no `prerender`)?"
- **Herdadas sem resposta:** todas as anteriores (R-T0.1 a R-T3.3); R-T2.2-6 passa a respondida por R-T4.1-1.

## T5.2 Orçamento de JS e CSS do terminal (TD-011, DQ-005), 2026-11-24 (PARCIAL: falta o navegador)

Dependências T3.3, T4.1 e T0.1: fechadas (blocos acima). `node scripts/status.mjs check 009-terminal tasks:approved` saiu 0. Sem Chrome nesta sessão: LCP, CLS, Lighthouse e INP ficam PENDENTES.

### Feito
- `scripts/measureBundle.mjs`: nova flag `--terminal` (sem valor) e exports `TERMINAL_LIMITS` (10 000 / 3 000 / 1 000 B, os números da spec, não editados), `measureTerminal` e `mainImportsTerminalCss`. Mede em gzip: JS do terminal = `TerminalPage-*.js` + `Terminal-*.js` que `terminal.html` referencia (sem `index`, sem chunks de conteúdo); CSS = `Terminal-*.css`; lançador = `static/NotFoundTerminal-*.js`; reprova se `src/main.tsx` importar `terminal.css`. Limites existentes (`LIMITS`, `--max-js`, `--max-css`) e o comportamento sem a flag não mudaram. `scripts/measureBundle.d.mts` atualizado.
- `scripts/measureBundle.test.ts`: bloco novo "--terminal" com 7 testes (limites da spec, só os chunks do terminal contam, acima reprova com mensagem por item, limite exato passa e +1 B falha, ausência vira problema, `parseArgs`, `main.tsx` real não importa `terminal.css`).
- `package.json`, script `prova`: acrescentado `node scripts/measureBundle.mjs dist-prova --terminal` antes do `checkDist`. Nenhum outro passo mudou.

```
Claim: JS do 1º acesso <= 100 KB e sem aumento contra a linha de base (V-15)
Command: npm run build:prova ; node scripts/measureBundle.mjs dist-prova ; node scripts/measureBundle.mjs dist-prova --pages 404.html
Exit code: 0 ; 0 ; 0
Summary: 1º acesso (`_prova` e `en/_prova`): JS 98,5 KB gzip (linha de base T0.1: 99,6 KB; -1,1 KB), CSS 12,0 KB (base 13,2 KB; -1,2 KB). 404.html: JS 98,1 KB, CSS 12,0 KB (o lançador não entra no 1º acesso). Limites 100/20 KB, não editados.
Verdict: PASS
```
```
Claim: chunk do terminal <= 10 KB JS, CSS <= 3 KB, lançador <= 1 KB (gzip); main.tsx não importa terminal.css
Command: node scripts/measureBundle.mjs dist-prova --terminal ; git grep -n "terminal.css" -- src/main.tsx
Exit code: 0 ; 1 (sem ocorrência, como a spec espera)
Summary: terminal JS 4518 B (2 arquivos: TerminalPage 708 B + Terminal ~3,8 KB; limite 10 000), CSS 539 B (limite 3 000), lançador 743 B (limite 1 000). Com `gzip -c`: 4564 B, 562 B e 771 B. Linha de base T0.1: 16,23 KB JS e 3,38 KB CSS (no 1º acesso); agora 4,5 KB e 0,54 KB, e o CSS saiu do 1º acesso.
Verdict: PASS
```
```
Claim: páginas do terminal medidas por página (para registro)
Command: node scripts/measureBundle.mjs dist-prova --pages terminal.html,en/terminal.html (com o limite padrão) e de novo com --max-js 115000 --max-css 20000
Exit code: 1 (limite padrão) ; 0 (com os limites explícitos)
Summary: terminal.html e en/terminal.html: JS 109,9 KB gzip (6 arquivos), CSS 12,6 KB (2 arquivos). Com o limite padrão de 100 KB "estoura", mas o número soma o `index` (98,5 KB) com os chunks lazy da página: terminal ~4,5 KB e chunks de conteúdo (`resume.content`, `dates`, `projects.content`, ~6,9 KB) que o `sources.ts` puxa. Esse total NÃO é um orçamento da spec (o orçamento é por chunk, DQ-005); a spec 005 usa `--max-js` por classe de página (110 000 e 135 000), então o limite padrão não vale para estas páginas. Não adotei nenhum limite novo para elas (ver pergunta R-T5.2-1). Nenhum limite editado.
Verdict: PASS (informativo; sem limite de spec para o total da página)
```
```
Claim: o teste de limites cobre a checagem (excedido reprova, dentro passa)
Command: npx vitest run scripts/measureBundle.test.ts
Exit code: 0
Summary: 1 arquivo, 17 testes passam (10 anteriores intactos + 7 novos).
Verdict: PASS
```
```
Claim: dist válido, 404 incluída
Command: node scripts/checkDist.mjs dist-prova
Exit code: 0
Summary: `checkDist: OK (54 páginas)`.
Verdict: PASS
```
```
Claim: repositório verde
Command: npm run verify
Exit code: 0
Summary: 5 etapas OK, `verify: OK em 167,7 s` (orçamento 180 s).
Verdict: PASS
```
```
Claim: LCP <= 2,5 s, CLS <= 0,1 (inclui os 44 px do lançador), Lighthouse >= 95 de /terminal, /en/terminal e da 404 (G-11) e INP
Command: (a Duda roda, com Chrome) npm run build:prova ; node scripts/lighthouseRun.mjs /terminal /en/terminal /nao-existe ; node scripts/inpRun.mjs
Exit code: n/a (não rodado: Chrome negado nesta sessão)
Summary: nada medido. `lighthouseRun.mjs` já aceita caminhos (`/terminal` mede em pt-BR, `/en/terminal` em en-US; `/nao-existe` cai na 404 do `serveDist`, conferir que ele devolve a 404 e não a home). Ele mede LCP, CLS, acessibilidade e boas práticas, mas NÃO a categoria SEO (a tarefa pede SEO >= 95; ver R-T5.2-2). `inpRun.mjs` só mede `/_prova` e `/en/_prova` (lista fixa nas linhas 34 e 35), então não cobre o terminal sem edição.
Verdict: PENDENTE (Chrome)
```

### Recomendações adotadas, a confirmar
- **R-T5.2-1 (total da página do terminal):** o orçamento da spec é por chunk; o total da página (109,9 KB) inclui o `index` e chunks de conteúdo compartilhados. Pergunta exata: "Aceita que o orçamento de V-15 siga só por chunk (terminal, CSS, lançador, 1º acesso), sem teto de total por página, ou quer um `--max-js` para `terminal.html` como o da 005 (110 000) e o da 006 (135 000)? Sugestão: 115 000 B." Não incluí nenhum no `prova`.
- **R-T5.2-2 (SEO do Lighthouse):** `lighthouseRun.mjs` não pede a categoria `seo`. Pergunta exata: "Estendo o `lighthouseRun.mjs` para incluir `seo` (>= 95) em todas as páginas, ou a meta de SEO fica só para o Lighthouse manual da Duda?" Não alterei (muda script da 002).
- **R-T5.2-3 (INP do terminal):** `inpRun.mjs` não aceita caminhos. Pergunta exata: "Estendo `inpRun.mjs` para aceitar `/terminal` por argumento, como o `lighthouseRun.mjs`?" Não alterei.
- **R-T5.2-4 (`--terminal` no `prova`):** acrescentei o passo ao `npm run prova` (G-11 manda estender a lista; os passos de Lighthouse e INP não foram incluídos porque o `prova` usa as listas padrão e a 005/006 chamam os caminhos à mão). Pergunta: "Serve, ou prefere os caminhos do terminal e da 404 também dentro do `prova`?"
- **R-T5.2-5 (medida do lançador sem preload):** o lançador é achado por nome em `dist/static`, pois a 404 não o referencia (R-T4.1-6). Se o nome do arquivo mudar, o teste reprova por "não encontrado".
- **Ainda sem medição:** CLS do terminal (dica com `hidden` e altura do terminal sem reserva, R-T2.4-2/R-T2.4-3) e altura do botão `.btn` da 404 contra os 44 px (R-T4.1-3); só o Chrome decide.

## T5.1 `e2e/terminal.e2e.ts`: teclado, axe, 404 e INP (PARCIAL: escrito, NÃO executado), 2026-11-24

Dependências T3.3 e T4.1: fechadas (blocos acima). `node scripts/status.mjs check 009-terminal tasks:approved` saiu 0. Playwright, Chrome e Lighthouse negados nesta sessão: nenhum e2e foi rodado e nenhum navegador foi aberto.

### Feito
- `e2e/terminal.e2e.ts` (projeto `shell`, sobre o `dist-prova`, molde de `catalog.e2e.ts`/`case.e2e.ts`; registrado em `testMatch` de `playwright.config.ts`). 2 temas x 2 idiomas, `/terminal` e `/en/terminal`:
  - só teclado: 1º Tab em "Sair do terminal" (sem autofoco), 2º no campo, anel de foco (outline != none, >= 2 px), Tab completa (`cur`/`res`), Enter, ↑ e ↓ (rascunho), Tab com campo vazio e Tab sem candidato saem do campo, Shift+Tab volta ao "Sair", atalho por Enter devolve o foco ao campo, `home` leva à página inicial no idioma; Enter em "Sair" leva à página inicial;
  - oito atalhos (44 px), `role="log"` com `aria-live="polite"` e vazio antes do 1º comando;
  - axe (`wcag2a/aa`, `wcag21a/aa`, o que cobre contraste 4,5:1) antes de comandos e com saída longa (sete comandos) e erro (`xyz`, `projetos xyz`);
  - console limpo (inclui hidratação) e tudo da mesma origem; sem rolagem horizontal em 390 px, com e sem saída; INP <= 200 ms (`PerformanceObserver` de `event`, `interactionId`) digitando e dando Enter em `ajuda`/`help` e `projetos`/`projects`;
  - 404 (`/nao-existe`, `/en/nao-existe`): status 404; o chunk `Terminal-*.js/css` não é baixado no 1º acesso e o texto da 404 independe dele; abrir foca o campo; "Fechar o terminal" é o 1º item (Shift+Tab do campo) e Fechar devolve o foco ao botão; sete comandos e erro; `home` navega; idioma com o terminal aberto (entradas redesenhadas, terminal aberto, foco no mesmo campo); axe fechado e aberto; console limpo e 390 px.
  - Capturas em `e2e/shots/terminal-{1280,390,404}-*.png` (a 002 já usa `e2e/shots`, `case.e2e.ts`); só existirão quando a Duda rodar.
- `src/terminal/terminalE2e.test.ts` (10 testes em Node): o arquivo existe e está no `testMatch` do `shell`; os grupos `axe`, `404` e `INP` existem pelos títulos; os seletores (`.terminal-entry`, `.t-input`, `.terminal`, `role="log"`, `aria-live`, grupo de atalhos, rótulo do campo) existem em `Terminal.tsx`; "Sair", `h1` e o lançador existem; toda chave `ui.terminal.*` e `ui.notFound.*` citada no e2e existe, não vazia, em PT e EN; os prefixos `cur` e `res` casam um só comando; nomes vêm de `blocks.ts`. Os nomes de chunk do regex do e2e (`Terminal-*.js`, `Terminal-*.css`, sem casar `NotFoundTerminal-`/`TerminalPage-`) conferidos em `dist-prova/static` (arquivos existem).

```
Claim: o e2e existe, está registrado, e seus seletores e textos existem no código e em ui.terminal (PT e EN)
Command: npx vitest run src/terminal/terminalE2e.test.ts
Exit code: 0
Summary: 1 arquivo, 10 testes passam.
Verdict: PASS
```
```
Claim: o arquivo novo passa no lint e no formato
Command: npx eslint e2e/terminal.e2e.ts src/terminal/terminalE2e.test.ts playwright.config.ts --max-warnings 0 ; npx prettier --check e2e/terminal.e2e.ts src/terminal/terminalE2e.test.ts playwright.config.ts
Exit code: 0 ; 0
Summary: sem avisos; "All matched files use Prettier code style".
Verdict: PASS
```
```
Claim: teclado, axe (dois temas e idiomas), 404 (abrir, fechar, foco, idioma, home), console limpo, 390 px e INP <= 200 ms no navegador (V-08, V-13, V-16, V-18)
Command: (a Duda roda, com Chrome) npm run build:prova && npx playwright test --project=shell e2e/terminal.e2e.ts
         depois por grupo: npx playwright test --project=shell e2e/terminal.e2e.ts -g axe ; -g 404 ; -g INP
Exit code: n/a (não executado: Playwright/Chrome negados nesta sessão)
Summary: escrito e verificado só por lint, prettier, tsc (verify) e o teste em Node acima; as asserções de foco, layout, axe e INP nunca rodaram, então podem precisar de ajuste na 1ª execução. Capturas saem em e2e/shots/.
Verdict: PENDENTE (escrito, não executado)
```

### Recomendações adotadas, a confirmar
- **R-T5.1-1 (idioma na 404 pelo seletor da casca):** `LanguageSwitch` usa `pathInLang(path, code)` e, para endereço inexistente, `pathInLang` devolve `/` ou `/en` (a home), então o seletor real tira o visitante da 404 e o cenário G-08 ("trocar o idioma pelo seletor da casca, o terminal continua aberto") não ocorre por esse caminho. O e2e dispara a mesma navegação do roteador por `pushState` + `popstate` para `/en/nao-existe`, como o teste jsdom da T4.1 (`goToEnglish`), e não clica no seletor. Não verifiquei no navegador se o seletor aparece na 404. Pergunta exata: "A spec quer que, na 404, o seletor de idioma da casca preserve o endereço inexistente (alteração em `pathInLang`/`LanguageSwitch`, código da 002), ou o cenário G-08 fica provado só por troca de rota via roteador?"
- **R-T5.1-2 (foco da 404 e do "Sair" no 1º Tab):** o e2e supõe que em `/terminal` o 1º Tab cai em "Sair do terminal" (FR-002, sem link de pular na variante `bare`). Se a casca `bare` tiver outro item antes, o teste falha e o texto da spec decide.
- **R-T5.1-3 (INP):** medido com a API `event` (todas as interações, inclusive teclas digitadas) e `durationThreshold: 16`; o INP real do Chrome é o p98, aqui é o máximo das interações da página (mais rígido). Sem alterar `scripts/inpRun.mjs`, como pede a tarefa.
- **R-T5.1-4 (chunk não baixado no 1º acesso da 404):** a asserção "o terminal não é baixado" confere requisições `Terminal-*.js/css` até `networkidle`. Se a 404 passar a pré-carregar o chunk (R-T4.1-6), o teste reprova de propósito.
- **R-T5.1-5 (sem verificação da altura do botão da 404):** o e2e não afirma 44 px do botão de abrir/fechar (R-T4.1-3) nem mede CLS; isso fica com o Lighthouse da T5.2. Pergunta: "Quer uma asserção de altura >= 44 px do botão da 404 no e2e?"
- **Herdadas sem resposta:** todas as anteriores (R-T0.1 a R-T5.2-5).

```
Claim: repositório verde com o e2e novo (inclui `tsc` sobre `e2e/terminal.e2e.ts`)
Command: npm run verify
Exit code: 0 (1ª execução parou em tipos: `durationThreshold` não existe em `PerformanceObserverInit`; corrigido com cast; 2ª verde)
Summary: 5 etapas OK, `verify: OK em 172,3 s` (orçamento 180 s).
Verdict: PASS
```

## T5.3 Fechamento: resíduos, `verify` e leitor de tela (FR-011, NFR-003), 2026-11-24 (PARCIAL: falta o navegador e o leitor de tela)

`node scripts/status.mjs check 009-terminal tasks:approved` saiu 0. Dependências T5.1 e T5.2: escritas/medidas em Node, mas a parte de navegador de ambas está PENDENTE (Chrome, Playwright e Lighthouse negados; nada foi rodado). Isso NÃO bloqueou o que roda em Node. Nenhum código de produção foi alterado nesta tarefa (a T5.3 não lista remoção; ver abaixo).

### (1) Varredura de resíduos (V-12)
```
Claim: nenhum resíduo de produção; o que sobra é dado de teste
Command: git grep -n -i -E "neofetch|fortune|BootSequence|TerminalProvider|RunButton|CommandCatalog|terminalUrl" -- src e2e ':!src/terminal/removed.test.ts'
Exit code: 0 (há resultado; a spec espera 1)
Summary: 4 linhas, todas dado de teste: appImports.test.ts:11 (regex que PROÍBE TerminalProvider), routes.test.ts:87,89 (prova que terminalUrl não existe), notFoundCss.test.ts:120 (comentário sobre `.t-neofetch`), match.test.ts:60 (nomes desconhecidos, "neofetch"/"fortunes"). Nenhum arquivo de produção.
Verdict: PASS com ressalva (literal não zera)
```
```
Claim: com os testes que citam os nomes como dado excluídos, a varredura zera
Command: git grep -n -i -E "neofetch|fortune|BootSequence|TerminalProvider|RunButton|CommandCatalog|terminalUrl" -- src e2e ':!src/terminal/removed.test.ts' ':!src/appImports.test.ts' ':!src/terminal/match.test.ts' ':!src/data/routes.test.ts' ':!src/styles/notFoundCss.test.ts'
Exit code: 1 (conferido: as exclusões sozinhas são as 4 linhas acima; nada mais casa)
Summary: sem saída. Nota: ao rodar a variante com só 3 exclusões, sobram routes.test.ts e notFoundCss.test.ts (testes da T3.3 e da T0.2).
Verdict: PASS
```
Sem arquivos `*.next.*` em `src/` (`git ls-files "src/**/*.next.*"` vazio); `src/terminal/` só tem arquivos do terminal novo.

### (2) Inventário dos oito comandos e atalhos
`removed.test.ts`, `commands.test.ts`, `Terminal.test.tsx` e `equivalence.test.ts` rodam dentro da suíte do `verify` abaixo (exit 0). Atalhos clicáveis no navegador: PENDENTE (T5.1).

### (3) `npm run verify`
```
Claim: repositório verde no fechamento
Command: npm run verify
Exit code: 0
Summary: 5 etapas OK, `verify: OK em 175,2 s` (orçamento 180 s: dentro, por 4,8 s). Formatação 18,7 s, lint 45,3 s, tipos 35,0 s, testes 62,6 s (limite 90 s), geração 13,6 s. Aviso conhecido do Vite sobre `seoHead.ts` (import dinâmico e estático), sem relação com a 009.
Verdict: PASS
```

### (4) Leitor de tela (NVDA e VoiceOver): PENDENTE, a Duda executa
Não foi executado e nenhum resultado foi inventado. Roteiro (tasks.md, T5.3, item 4): em `/terminal` e `/en/terminal` (e na 404 com o terminal aberto), com NVDA (Windows) e com VoiceOver (macOS/iOS), registrar em cada leitor: (a) anúncio por comando: digitar cada um dos oito comandos (`ajuda`/`help`, `projetos`/`projects`, etc.) e conferir se a saída é anunciada de forma educada (região `role="log"`, `aria-live="polite"`), sem repetir a saída anterior nem interromper a fala; (b) ordem do foco: 1º Tab em "Sair do terminal", 2º no campo de comando, depois os atalhos; Tab nunca fica preso; Shift+Tab volta; (c) saída longa (rodar vários comandos em sequência): a navegação com as setas do leitor percorre a saída e o foco permanece no campo. Anotar o resultado por leitor (OK/problema). Se algum leitor não estiver disponível, nomear a pendência e a Duda decide (Readiness Check: sem Duda/dispositivo a T5.3 fica PENDENTE e não é fechada).
```
Claim: o terminal é utilizável com leitor de tela (NFR-003)
Command: nenhum (verificação manual, não realizada)
Exit code: n/a
Summary: pendente da Duda.
Verdict: PENDENTE
```

### (5) `.ai/sdd/INDEX.md`
Não alterado: o `.status` segue `tasks:approved` (a promoção para `implementation:done` é da Duda, após o leitor de tela e o e2e). Proposta: depois disso, o painel passa a dizer "implementada".

### (6) Arquivos removidos pela spec (consolidado, das T3.1 a T3.3)
- T3.1: `src/terminal/extras/*` (todos), `commands.tsx`, `TerminalSession.tsx`, `sessionContext.ts`, `outputs.tsx`, `views.tsx`, `sectionViews.tsx`, `sectionsHelpers.ts`, `pageIndex.tsx`, `catalog.ts`, `CommandInput.tsx`, `deadCode.test.ts`, `redirect.test.tsx`, `sections.*.test.tsx`; `src/components/CommandCatalog.tsx` e `RunButton.tsx`; o `terminal.css`, `Terminal.tsx`, `TerminalOutput.tsx`, `useTerminal.ts`, `Terminal.test.tsx` e `TerminalPage.tsx` antigos (substituídos pelos `.next` renomeados).
- T3.2: `src/data/fortunes.ts`; blocos `ui.term` e `ws.terminal`; teste "comando stats" de `e2e/site.e2e.ts`.
- T3.3: `terminalUrl`, campo `command` das rotas, `sectionCommand`, import de `terminal.css` em `main.tsx`.

### Recomendações adotadas, a confirmar
- **R-T5.3-1 (varredura literal da T5.3 não zera):** adotei a opção conservadora: NÃO reescrevi os testes que citam os nomes como dado; a varredura exclui `appImports.test.ts`, `match.test.ts`, `routes.test.ts` e `notFoundCss.test.ts` (além de `removed.test.ts`). Pergunta exata: "Aceita emendar o comando de verificação da T3.2/T5.3 para excluir esses quatro arquivos de teste, ou prefere que eu reescreva as citações (comentário, regex, lista de nomes) para a varredura literal dar exit 1?" Emenda proposta (tasks.md NÃO editado): acrescentar `':!src/appImports.test.ts' ':!src/terminal/match.test.ts' ':!src/data/routes.test.ts' ':!src/styles/notFoundCss.test.ts'`.
- **R-T5.3-2 (resíduos fora da lista da T5.3, NÃO removidos):** a T5.3 não lista remoção; por isso não removi: `ui.cmdbar.*` (ui.ts:149 e 370, sem leitor de TSX; `--cmdbar-h` em tokens.css é outra coisa e fica), `ws.home.terminalText|terminalOpen|terminalTry` (ws.ts:46-49, 111-113, sem leitor), regras mortas `t-run`, `t-ls`, `term-quick` em `responsive.css` (linhas 109-173; `term-input` fica, é usada), o comentário "Remover na 009" em `InfoPages.test.tsx:75` (inexato, ver R-T3.1-7). Pergunta exata: "Autoriza uma tarefa pequena de limpeza que remova `ui.cmdbar.*`, `ws.home.terminal*` (PT e EN), as regras `t-run`/`t-ls`/`term-quick` de `responsive.css` e o comentário de `InfoPages.test.tsx`, com emenda no texto da T5.3/FR-011?" Cada remoção exigiria grep e tsc antes (já conferidos acima como sem leitor, mas não testados removendo).
- **R-T5.3-3 (verify no limite):** 175,2 s contra 180 s; a máquina oscilou entre 157 e 227 s nas tarefas anteriores. Nada de limite editado.
- **R-T5.3-4 (INDEX.md):** não atualizado, ver item (5). Pergunta: "Atualizo o painel para 'implementada' só quando você promover o `.status`?"
- **Herdadas sem resposta:** todas as anteriores (R-T0.1 a R-T5.2-5, R-T5.1-1 a R-T5.1-5).

### Estado da T5.3
PARCIAL: varredura de resíduos (com ressalva R-T5.3-1) e `verify` PASS; leitor de tela, e2e (T5.1) e Lighthouse/CLS/LCP (T5.2) PENDENTES da Duda. A T5.3 não está fechada e o `.status` não foi tocado.

## T5.1 (execução, 2026-12-10, ambiente na nuvem com Chrome)
- Claim: o e2e do terminal rodou pela primeira vez. Falharam 4 testes (o de "console limpo em 390 px" da 404, nos 2 temas × 2 idiomas), com 2 causas:
  1. **Defeito real (React #418, hidratação):** a 404 pré-renderizada é uma só (`/404`) e mostrava `cd /404` e `bash: cd: /404: 404`; no cliente o caminho é o endereço pedido, e o texto diferente quebrava a hidratação. Correção em `src/pages/NotFound.tsx`: o caminho só entra depois da hidratação, como as sugestões já faziam (TD-022). Sem JavaScript, as linhas saem sem caminho (`cd`, `bash: cd: 404`).
  2. **Falso positivo do teste:** o Chrome sempre registra "Failed to load resource: 404" para o próprio documento da 404, que responde 404 de propósito. `watchConsole` em `e2e/terminal.e2e.ts` passa a ignorar só esse aviso e só para o endereço do documento.
- Command: `npx playwright test --project=shell` (antes e depois); `npx vitest run src/pages/NotFound.test.tsx`
- Exit code: 1 (antes: 8 falhas no projeto, 4 delas daqui); 0 (depois: 154 de 154; `terminal.e2e.ts` 52 de 52); 0
- Summary: teclado, axe, 404, INP e console limpo passam nos 2 temas e 2 idiomas.
- Verdict: PASS

## T5.2 (navegador, 2026-12-10, ambiente na nuvem com Chrome)
- Claim: a parte de navegador da T5.2 rodou. Achado e corrigido: **CLS 0,224 em `/terminal`** (a lista de páginas descia ~300 px quando o terminal montava depois da hidratação). Correção: o terminal fica dentro de `.tpage-term-slot`, que reserva a altura do terminal recém-aberto só com JavaScript (`html.js`), com 3 alturas medidas no Chrome (244, 292 e 366 px). Respostas adotadas para as perguntas abertas (**recomendações adotadas, a confirmar pela Duda**): R-T5.2-1 sem teto de total por página (orçamento segue por chunk, como a spec diz); R-T5.2-2 `lighthouseRun.mjs` mede SEO (reprova só com `--seo`, feito na 005 T5.2); R-T5.2-3 `inpRun.mjs` ganhou o roteiro `terminal` (digita 3 comandos, PT e EN); R-T5.2-4 os caminhos do terminal ficam fora do `prova` padrão, chamados à mão como na 005/006.
- Command: `node scripts/lighthouseRun.mjs --seo /terminal /en/terminal` (antes e depois); `node scripts/inpRun.mjs --only terminal`; `npx playwright test --project=shell`; `npm run verify`
- Exit code: 1 (antes: CLS 0,224); 0 (depois); 0; 0; 0
- Summary: depois: LCP 1202 ms, CLS 0, acessibilidade 1, boas práticas 1, SEO 1 (PT e EN); INP 40 ms (PT e EN, meta 200). Orçamento por chunk: JS 4 581 B, CSS 539 B, lançador 778 B (limites 10 000 / 3 000 / 1 000). A 404 não passa no Lighthouse (o documento responde 404 de propósito, o Lighthouse recusa medir); ela é coberta pelo e2e (axe, console, 390 px). e2e 154 de 154.
- Verdict: PASS

## T5.3 (atualização, 2026-12-10)
- Os itens de navegador da T5.3 (atalhos clicáveis, e2e) agora passam (T5.1 acima). **Fica pendente só o leitor de tela (NVDA e VoiceOver)**, que é manual e da Duda, pelo roteiro do item (4). A T5.3 continua PENDENTE por isso; nada foi inventado.
