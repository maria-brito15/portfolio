# 007 Resume, academic and contact, Evidence

## T1.1 Conferir a spec 003 e a lista de campos (D-A)
**Entregue:** só esta evidência (nenhum código de produção). Resultado da trava: **sem lacuna**; nenhum campo do Data Model (design v1.2) falta.

### Gate da 003
- `node scripts/status.mjs read 003-content-migration` devolve `tasks:approved` (aceito pelo gate real da 007, sem exigir `review:done`).
- `003/evidence.md` tem a T6.1 com `Verdict: PASS com ressalva` (a ressalva é só o orçamento de tempo do `verify` sob carga na 1ª execução; a 2ª ficou dentro).
- `src/content/registry.ts` registra 12 entradas; as 8 que a 007 lê estão nela (mais `credits`, `rubric`, `projectCatalog` e o caso da 006).

### Tabela "campo do design → módulo e campo real"
| Campo do design (Data Model) | Módulo (export) | Campo real | Tipo/observação |
| --- | --- | --- | --- |
| nome | `src/content/resume.content.ts` (`resume`) | `name` | `string` (não localizado) |
| apresentação | `resume` | `headline` | `Localized` |
| local | `resume` | `location` | `Localized` |
| e-mail | `src/content/contact.content.ts` (`contact`) | `email` | `mailto:` sem parâmetros (schema exige) |
| GitHub | `contact` | `github` | `https://github.com/...` (host validado) |
| LinkedIn | `contact` | `linkedin` | `https://linkedin.com/...` (host validado) |
| foto (obrigatória) | `contact` | `photo` | `ContentImage`: `path` (`/assets/portfolio.jpeg`), `alt` PT/EN, `width` 768, `height` 768 |
| texto "sobre" | `resume` | `summary` | `Localized[]` (2 parágrafos), mín. 1 |
| projetos em destaque | `resume` | `featuredProjects[]` = `{ project (id), subtitle, award?, points[] }` | nome e links vêm de `projects` (`src/content/projects.content.ts`, export `projects`) pelo id |
| reconhecimentos | `resume` | `featuredProjects[].award?` | `Localized` opcional; 2 entradas do conteúdo atual trazem `award` (linhas 109 e 160) |
| experiências | `src/content/experiences.content.ts` (`experienceGroups`) | `ContentExperienceGroup[]`: `{ id, title, items[{ id, highlight?, period{start,label}, org, role, description, tag? }] }` | grupos `academic`, `learning`, `awards` |
| competências | `src/content/skills.content.ts` (`skillGroups`) | `ContentSkillGroup[]`: `{ id, title, items[{ name, since?, source? }] }` | `since` e `source` juntos ou nenhum (ausência = só o nome) |
| formação | `src/content/academics.content.ts` (`academics`) | `programs[]` = `{ id, institution, degree, start, end, expected? }` | |
| idiomas | `resume` | `languages` | `Localized` |
| acadêmico: linha do tempo | `academics` | `timeline[]` = `{ year, label }` | |
| acadêmico: atividades por ano | `academics` | `years[]` = `{ year, items[{ kind, id }] }` | |
| acadêmico: semestres | `academics` | `semesters[]` = `{ id, label, program, inProgress?, courses[] }` | |
| disciplina | `academics.semesters[].courses[]` | `{ name, hours?, modality?, grade? }` | os três opcionais; ausência permanece ausência |
| agora | `src/content/now.content.ts` (`now`) | `updated?`, `items[{ label, text }]` | `updated` obrigatório quando há itens (hoje `2026-11-11`, 1 item) |
| setup | `src/content/uses.content.ts` (`uses`) | `updated?`, `groups[{ title, items[{ name, note? }] }]` | hoje `groups: []`, sem `updated` (opcional); rascunho |

Tipos: `ContentResume`, `ContentContact`, `ContentAcademics`, `ContentNow`, `ContentUses` em `src/content/schema/*.ts`.

### Pontos pedidos pela tarefa
- **Frase da escala de notas (Q-D3):** **não existe** no conteúdo da 003 (`git grep -i "0 a 100|0 to 100|aprovad" src/content/*.content.ts` só acha um comentário em `rubric.content.ts`, sem relação). Logo, a T2.3 coloca a frase em `ui.ts` (PT e EN) com comentário citando a decisão da Duda de 2026-11-19 (TQ-003 já prevê isso).
- **Frase de abertura de `/contato`:** é texto de interface, hoje `contact.text` em `src/data/portfolio.tsx` (PT: "Se tiver alguma oportunidade, colaboração ou projeto que ache que combina comigo, me chama."; EN: "If you've got an opportunity, a collaboration, or a project that seems like a fit, reach out."). `ContactSchema` não tem campo para ela; migra sem alteração para `ui.ts` na T2.4 (design G-02c).
- **Notas inteiras de 0 a 100 (insumo da T1.3):** as 17 `grade` do conteúdo atual são inteiros (varredura por `grep` das linhas `grade:`: nenhuma fora do padrão `grade: N,`; mín. 60, máx. 99). O schema da 003 só exige `>= 0` e não impõe teto nem inteiro; a varredura de Q-D3 é a T1.3.
- **`servicesEmail` não é lido pelas três páginas (Q-002):** `git grep -n servicesEmail -- src/pages src/components src/sections` só acha `src/pages/Services.tsx` (linhas 18 e 148, intocável). Outros leitores fora das três páginas: `src/data/profile.ts`, `src/terminal/sectionViews.tsx`, `src/terminal/views.tsx` (donos: 009).

### Observações para as próximas tarefas (nenhuma é lacuna de campo)
1. A nota "Respondo por e-mail" da T2.4 (design, "Contato") **não existe** em `src` (`git grep -i "Respondo por" -- src` vazio); só existe em PT no mockup `.ai/sdd/specs/002-design-system-and-shell/design-reference/mockup/Contato.dc.html` linha 59 ("Respondo por e-mail. O formulário ao lado envia a mesma mensagem para a minha caixa de entrada."). Não é campo de conteúdo: é texto de interface que a T2.4 cria em `ui.ts`. **A versão EN não existe em lugar nenhum**: a T2.4 deve pedir à Duda a tradução (ou aprovação de uma proposta), sem inventar. Registrada aqui como pendência da T2.4, não da T1.1.
2. Os textos de interface de currículo que a 003 deixou fora (`print`, `showMore`, `since`, citados no cabeçalho de `resume.content.ts`) continuam em `src/data/resume.ts` e vão para `ui.ts` nas T2.1/T2.2.

```
Claim:      os oito módulos da 003 (projetos, experiências, acadêmico, currículo, competências, contato, agora, setup) existem em src/content/, estão no registry e oferecem todos os campos da tabela Data Model do design v1.2; a trava de campos (D-A) não aciona; servicesEmail não é lido pelas três páginas
Command:    node scripts/status.mjs check 007-resume-academic-contact tasks:approved ; node scripts/status.mjs read 003-content-migration ; npx vitest run src/content
Exit code:  0 ; 0 ; 0
Summary:    .status da 007 = tasks:approved e o da 003 = tasks:approved (com a T6.1 em PASS no 003/evidence.md); vitest src/content: 33 arquivos e 429 testes passando; leitura de resume/contact/academics/skills/experience/now schemas e conteúdos confirma cada campo da tabela acima; git grep de servicesEmail só em Services.tsx, profile.ts e terminal. Não há lacuna: nada volta para a 003 nem para o design da 007.
Verdict:    PASS
```

```
Claim:      a tarefa não deixa o repositório quebrado (gate)
Command:    npm run verify
Exit code:  0
Summary:    verify: OK em 84,4 s (orçamento 180 s): formatação 8,5 s, lint 18,7 s, tipos 12,9 s, testes 37,8 s (orçamento 90 s), geração 6,4 s; as 5 etapas OK.
Verdict:    PASS
```

**PENDENTE (depende de navegador, negado pelo ambiente nesta sessão):** nenhum item da T1.1 depende de navegador; as provas de navegador da 007 são as T5.x.

---

## T1.2 `CONTACT_LIMITS`, `countChars` e `validateContact` (TD-003, TD-004, Q-D5)
**Entregue:** `src/utils/validateContact.ts` exporta `CONTACT_LIMITS` (nome 2 a 100, e-mail máx. 254, mensagem 10 a 5000), `countChars` (`[...text.trim()].length`) e `validateContact` (códigos `nameRequired/nameShort/nameLong`, `emailRequired/emailInvalid/emailLong`, `messageRequired/messageShort/messageLong`; padrão de e-mail inalterado). `src/i18n/ui.ts` (PT e EN) interpola os números de `CONTACT_LIMITS`; os códigos antigos `nameLength` e `messageLength` saíram (nenhum outro leitor: `ContactForm.tsx` indexa o texto pelo código). `validateContact.test.ts` reescrito. Nenhum texto novo além das mensagens de tamanho que o requisito exige (curto/longo/e-mail longo), em PT e EN; sem ambiguidade encontrada.

**Nota de escopo:** "Passou do limite em N caracteres" (contador) é da T2.5; aqui `messageLong` é a mensagem estática de limite.
**Nota TD-004:** "letra composta" conta por ponto de código: `e` + acento solto = 2, `é` pré-composto = 1 (o teste fixa esse comportamento; contar grafemas não é o que o TD-004 define).

```
Claim:      5001 caracteres = erro de tamanho e 5000 aceita; nome 1/2/100/101 e e-mail 254/255 nos limites certos; emoji conta 1; os textos de erro PT e EN vêm de CONTACT_LIMITS (sem 5000/254/100 literais) e a paridade passa
Command:    npx vitest run src/utils/validateContact.test.ts scripts/parity.test.ts
Exit code:  0
Summary:    2 arquivos, 35 testes passando (tabela do requirements, varredura de literais em ui.ts, todos os códigos presentes em PT e EN)
Verdict:    PASS
```

```
Claim:      a tarefa não deixa o repositório quebrado (gate)
Command:    npm run verify
Exit code:  0
Summary:    verify: OK em 133,3 s (orçamento 180 s); 5 etapas OK (1ª tentativa parou no lint por linhas em branco no teste; corrigido com eslint --fix e repetido).
Verdict:    PASS
```

**PENDENTE (navegador, negado nesta sessão):** nada na T1.2 depende de navegador; o comportamento no formulário (ícone, foco, contador) é T2.5 e as provas de navegador são as T5.x.

---

## T1.3 `semesterAverage`, remoção do que sai e varredura de notas (TD-008, Q-D3, Q-001): PASS (fechada na T2.3; ver o fim deste arquivo)
**Entregue:** `semesterAverage(courses)` em `src/utils/academics.ts` (soma×10 em inteiros, uma casa, meia para cima, `null` sem nota, disciplina sem nota fora da média). `academics.test.ts`: médias calculadas sobre as notas reais (82,0; 85,4; 71,8 conferidas), `.x5` para cima, `null`, coincidência com `summarizeSemester` (terminal), varredura (toda `grade` é inteiro de 0 a 100; nenhum `average`/`media` em `src/content/*.content.ts`). Q-D3: a frase da escala não está no conteúdo (T1.1); fica para `ui.ts` na T2.3.

**NÃO entregue (parei, decisão da Duda):** remover `courseColumnsVisible` e `yearProgress`. O critério `git grep ... (exit 1)` conflita com leitores vivos: `src/pages/Academics.tsx` (reescrita só na T2.3, que depende da T1.3) e `src/terminal/sectionViews.tsx` (linhas 18, 22, 192, 266; terminal é da 009; design linha 226 só garante que `summarizeSemester`/`activitiesByYear` ficam, e a G-05 só autoriza ajuste mínimo de destino de rota). Remover agora quebra o `tsc` e a página, ou exige editar o terminal. Sugestão: mover a remoção (e os testes de `yearProgress`) para a T2.3 (Academics) e tratar `sectionViews` com ajuste mínimo registrado, ou deixar para a 009; a Duda decide e a spec é emendada.

```
Claim:      semesterAverage e a varredura de notas (inteiro 0-100, sem average/media em conteúdo) passam; a remoção de courseColumnsVisible/yearProgress NÃO foi feita (leitores vivos)
Command:    npx vitest run src/utils/academics.test.ts
Exit code:  0
Summary:    1 arquivo, 17 testes passando
Verdict:    PASS (parte entregue)
```
```
Claim:      critério de remoção: nenhuma ocorrência de courseColumnsVisible|yearProgress em src e scripts
Command:    git grep -n -E "courseColumnsVisible|yearProgress" -- src scripts
Exit code:  0 (esperado 1)
Summary:    ocorrências em academics.ts, academics.test.ts, pages/Academics.tsx, terminal/sectionViews.tsx, terminal.css (comentário)
Verdict:    FAIL (bloqueado por conflito de spec, ver acima)
```
```
Claim:      a tarefa não deixa o repositório quebrado (gate)
Command:    npm run verify
Exit code:  0
Summary:    verify: OK em 95,0 s (orçamento 180 s); 5 etapas OK.
Verdict:    PASS
```
**PENDENTE:** nada de navegador nesta tarefa. Pendente de decisão: onde remover as duas funções (acima).

---

## T1.4 `emailService` com import dinâmico e sem segredo (TD-001, Q-D2): PASS
**Entregue:** `src/services/emailService.ts` carrega `@emailjs/browser` por `import()` dentro de `sendContactMessage` (chunk próprio); exporta `preloadEmailService()` (só baixa se configurado; sem terceiros); `blockHeadless`, `limitRate` 15 s e `classifySendError` mantidos; payload só `{ from_name, from_email, reply_to, message }`; `console.error` do serviço registra só o status; nada em `localStorage`. Ajuste mínimo em `ContactForm.tsx` (T2.5 reescreve): saiu o `console.error` com a string "EmailJS" e o erro inteiro, para o critério do `git grep` valer (o log agora vive no serviço); a asserção correspondente em `ContactForm.test.tsx` foi removida (o serviço é mockado ali; o log é testado em `emailService.test.ts`). Chamar `preloadEmailService()` no foco é da T2.5.
Testes novos: payload sem campos extras e sem `localStorage`; o SDK não é importado antes do envio; sem variáveis nem envio nem pré-carga baixam o SDK; pré-carga baixa sem enviar; log só com status (sem nome, e-mail ou mensagem); rede/429/erro. `secretScan.test.ts`: `VITE_EMAILJS_PRIVATE_KEY`, `VITE_EMAILJS_SECRET`, `VITE_EMAILJS_TOKEN` reprovam; os três IDs públicos passam (lista fixa). `secretGuard.test.ts`: caso `VITE_EMAILJS_PRIVATE_KEY`.

```
Claim:      serviço, varredura de segredos e formulário (mock) passam
Command:    npx vitest run src/services/emailService.test.ts scripts/secretScan.test.ts scripts/secretGuard.test.ts src/components/ContactForm.test.tsx
Exit code:  0
Summary:    4 arquivos, 60 testes passando
Verdict:    PASS
```
```
Claim:      "emailjs" em src só no serviço e no teste; SDK fora do pacote principal
Command:    git grep -n -i emailjs -- src ; grep -c "api.emailjs.com" dist/static/index-*.js
Exit code:  0
Summary:    ocorrências só em emailService.ts e emailService.test.ts; a URL do SDK está em 1 chunk próprio (index-CQgKCrt3.js) e em 0 nos outros dois index-*.js
Verdict:    PASS
```
```
Claim:      a tarefa não deixa o repositório quebrado (gate)
Command:    npm run verify
Exit code:  0
Summary:    verify: OK em 96,9 s (orçamento 180 s); 5 etapas OK (tentativas anteriores pararam em lint/prettier do arquivo de teste; corrigidas).
Verdict:    PASS
```
**PENDENTE:** nada de navegador nesta tarefa (a prova de rede do SDK só ao enviar é T5.1). Ações manuais da Duda (domínios no painel EmailJS, conferir template) seguem para a T6.1.

---

## T1.5 `.env.prova` e aviso de build sem variáveis (R-006, V-08): PASS
**Entregue:** `.env.prova` (commitado) só com `prova-service-id`, `prova-template-id`, `prova-public-key` para os três IDs; o Vite o lê só em `--mode prova` e ele vence o `.env`. `scripts/emailEnv.ts`: `missingEmailEnv`, `emailEnvWarning` e `emailEnvWarningPlugin` (registrado em `vite.config.ts`, mesmo plugin nos dois modos; avisa por `logger.warn`, nunca falha; mudo no modo `prova`). `scripts/checkDist.mjs`: `provaValues()` lê o `.env.prova` e `checkDist` reprova qualquer valor de prova em qualquer arquivo do `dist` publicado (o `dist-prova` pode tê-los). `.env.example` intocado.
Testes: `buildConfig.test.ts` (prefixo `prova-`, só os três nomes de `PUBLIC_BY_DESIGN`, leitura só no modo `prova` e sobrepondo o `.env` em pasta isolada, aviso com/sem variáveis, plugin avisa uma vez e fica mudo na prova); `checkDist.test.ts` (parser, `.env.prova` real, reprovação em `static/*.js`, dist limpo passa).

```
Claim:      valores do .env.prova têm prefixo prova-; aviso aparece sem variáveis e some com elas; checkDist reprova valor de prova no dist publicado
Command:    npx vitest run scripts/buildConfig.test.ts scripts/checkDist.test.ts
Exit code:  0
Summary:    2 arquivos, 26 testes passando
Verdict:    PASS
```
```
Claim:      build normal sem .env sai 0 com aviso visível e o dist não contém valores de prova
Command:    (.env movido de lado) npm run build ; node scripts/checkDist.mjs dist
Exit code:  0 ; 0
Summary:    "AVISO: faltam VITE_EMAILJS_SERVICE_ID, VITE_EMAILJS_TEMPLATE_ID, VITE_EMAILJS_PUBLIC_KEY..." impresso; checkDist: OK (52 páginas); grep de "prova-service-id" em dist/: 0 arquivos. .env restaurado depois.
Verdict:    PASS
```
```
Claim:      build de prova sai 0, sem aviso, e embute os IDs falsos (formulário configurado)
Command:    npm run build:prova ; grep -l prova-service-id -r dist-prova ; node scripts/checkDist.mjs dist-prova
Exit code:  0 ; 0 ; 0
Summary:    sem AVISO; valor presente em 1 chunk (dist-prova/static/SectionPage-*.js); checkDist: OK (54 páginas)
Verdict:    PASS
```
```
Claim:      a tarefa não deixa o repositório quebrado (gate)
Command:    npm run verify
Exit code:  0
Summary:    verify: OK em 107,4 s (orçamento 180 s); 5 etapas OK (uma tentativa anterior parou no lint do arquivo de teste; corrigido).
Verdict:    PASS
```
**PENDENTE:** "formulário configurado" no navegador (não cai em `not-configured`) só se prova no e2e da T5.1 (Playwright negado nesta sessão); aqui está provado que o valor entra no bundle de prova. Observação: o `verify` local roda `vite build` com o `.env` da Duda, então o aviso só aparece onde as variáveis faltam (provado acima movendo o `.env`).

## T2.1 `ExpandableText` (TD-007)
```
Claim:      ExpandableText: nasce recolhido, Enter/Espaço alternam, aria-expanded/aria-controls coerentes, texto curto sem botão, texto completo sempre no DOM, rótulo PT/EN (ui.ts), sem data-ready (renderToString) o texto vem inteiro, data-ready posto após montar, CSS liga recorte e botão só sob [data-ready]
Command:    npx vitest run src/components/ExpandableText.test.tsx scripts/parity.test.ts
Exit code:  0
Summary:    2 arquivos, 18 testes passando (6 do componente; paridade PT/EN com o novo `expandable`)
Verdict:    PASS
```
```
Claim:      a tarefa não deixa o repositório quebrado (gate)
Command:    npm run verify
Exit code:  0
Summary:    verify: OK em 142,2 s (orçamento 180 s); 5 etapas OK (uma tentativa anterior parou no lint: setState dentro de useEffect; trocado por ref + setAttribute)
Verdict:    PASS
```
**Decisões de implementação (sem requisito novo):** limite `EXPANDABLE_TEXT_LIMIT = 160` (o valor do `ExperienceCard` que o componente substitui; a spec só pede "constante nomeada"). Classes novas `.expandable`, `.expandable-body`, `.expandable-more` em `resume.css`, para não alterar o `ExperienceCard` antigo (`.xp-desc.clamped`), que a T2.2 troca. `data-ready` fica no contêiner `.expandable`. O botão está no HTML do servidor e o CSS o oculta sem `[data-ready]`.
**PENDENTE (CSS/navegador, Playwright negado):** que o recorte de 2 linhas e o botão só apareçam sob `[data-ready]`, que sem JavaScript a lista saia inteira e sem botão, e que a impressão abra o texto (V-10, T5.2/T5.3). Aqui só se provou a regra por leitura do CSS. Observação: o teste da T2.1 "sem data-ready o botão não aparece" é verificado como ausência do atributo + regra de CSS, pois o botão existe no HTML por desenho (TD-007). O uso no currículo entra na T2.2.

---

## T2.2 Currículo reescrito: seis seções, "sobre" e foto (TD-009, Q-D1): PASS (com pendências)
**Entregue:** `src/pages/Resume.tsx` reescrito no lugar, só lendo o conteúdo da 003 (`resume`, `contact`, `projects`, `experienceGroups`, `skillGroups`, `academics.programs`). `ResumeView({ content })` recebe o conteúdo por parâmetro (o teste injeta fixture sem foto); `Resume` (default, registrado no `lazyPages.ts` desde antes) passa o conteúdo real. Cabeçalho: nome, apresentação, local, e-mail, GitHub, LinkedIn, botão "Imprimir / salvar em PDF" (`window.print()`) e a dica. Seis `<section aria-labelledby>` com ids fixos exportados em `RESUME_SECTION_IDS`: `sobre`, `projetos-em-destaque`, `experiencias`, `competencias`, `formacao`, `reconhecimentos` (a última só se algum `featuredProjects[].award` existir; o índice lateral acompanha). Foto: `contact.photo` com `alt` PT/EN, largura, altura e `loading="lazy"`; ausente = nenhum `<img>`. Experiências usam `ExpandableText` (T2.1) no lugar do `ExperienceCard` embutido (removido). Competência sem ano mostra só o nome; com ano, "desde 2025 (fonte)" (de `since`/`source`, sem cálculo relativo à data de hoje). Reconhecimentos de `featuredProjects[].award`; formação de `academics.programs`; idiomas de `resume.languages`. Texto de interface em `ui.ts` (`resume.*`, PT e EN; o EN de `print`, `printHint`, `showMore`… é o de `src/data/resume.ts`, sem texto novo). `resume.css`: saíram `.xp-desc.clamped` e `.xp-more` (o recorte agora só existe sob `[data-ready]`, T2.1); entrou `.resume-photo` e a regra que oculta o botão de imprimir sem a classe `js`. O bloco `@media print` de `resume.css` não foi tocado (é a T4.1).
Testes: `Resume.test.tsx` novo (13: seis seções ligadas ao título e na ordem, em PT e EN; texto do conteúdo; um `<h1>`; cabeçalho com os três links; foto com alt/largura/altura; ids fixos; sem foto sem `<img>`; sem reconhecimento a seção e o item do índice somem; competência sem/com ano; `window.print` mockado). `DocPages.test.tsx`: índice com os novos ids e removido o bloco "estilo cards" (testava o `ExperienceCard`, as contagens "6 atividades desde 2025" e "2×" que saíram; cobertura de recolher/expandir é a do `ExpandableText.test.tsx`).

**Ajuste fora da lista de arquivos da tarefa (precisa de OK):** `src/content/importers.test.ts` (trava da 003: só leitores listados podem importar conteúdo novo) reprovava `Resume.tsx`. Adicionei `RESUME_READERS = ['src/pages/Resume.tsx']`, no mesmo molde do `CATALOG_READERS` da 005, e um teste da regra; o exemplo negativo da 005 trocou `Resume.tsx` por `Falsa.tsx`. T2.3 e T2.4 precisarão acrescentar suas páginas ali.

**Decisões/lacunas (não inventei; ver relato):** (a) `resume.skillAreas` (lista "Lista completa do currículo" do currículo antigo) não está no Data Model do design nem nas seis seções, então não é renderizado; (b) as experiências excluem o grupo `awards` por id (como a página antiga), pois reconhecimentos vêm só de `featuredProjects[].award`; (c) a contagem "N atividades desde ANO" e a frase `skillsSummary` do antigo não voltam (a spec não as pede); (d) `src/data/sections.ts` (palette/terminal) ainda aponta âncoras antigas do currículo (`resumo`, `experiencias-cv`, `projetos-cv`): ficam sem alvo até a T3.1 (que lista `sections.ts`); `competencias`, `formacao`, `reconhecimentos` seguem iguais.

```
Claim:      as seis seções do currículo existem em PT e EN com o texto do conteúdo, ids fixos, ligadas ao título; foto com alt/largura/altura e ausência sem <img>; competência sem ano só com nome; botão chama window.print
Command:    npx vitest run src/pages/Resume.test.tsx src/pages/DocPages.test.tsx
Exit code:  0
Summary:    2 arquivos, 18 testes passando
Verdict:    PASS
```
```
Claim:      o filtro por "competência" passa
Command:    npx vitest run src/pages/Resume.test.tsx -t "competência"
Exit code:  0
Summary:    5 passando (o nome do describe contém a palavra), 8 pulados
Verdict:    PASS
```
```
Claim:      a trava de importadores da 003 e a paridade PT/EN seguem verdes com o currículo lendo o conteúdo
Command:    npx vitest run src/content/importers.test.ts scripts/parity.test.ts
Exit code:  0
Summary:    passando (importers 7 testes; paridade com o novo `resume`)
Verdict:    PASS
```
```
Claim:      a tarefa não deixa o repositório quebrado (gate)
Command:    npm run verify
Exit code:  0
Summary:    verify OK, 5 etapas. 1ª tentativa parou nos testes (importers.test.ts, corrigido). 2ª: OK em 201,1 s; 3ª: OK em 183,2 s (formatação 15,8, lint 39,3, tipos 27,6, testes 89,0 s, geração 11,5). Orçamento total (180 s) estourado por 3 s e a suíte da 2ª rodada (100,7 s > 90 s): a máquina está mais lenta que nas tarefas anteriores (lint 39 s contra 19 s da T1.1), sem outro vitest em paralelo; não atribuído ao código, mas a Duda deve saber.
Verdict:    PASS (com ressalva de orçamento de tempo)
```
**PENDENTE (CSS/navegador, Playwright/Chrome/Lighthouse negados):** aparência da foto (`.resume-photo`), botão de imprimir oculto sem `js`, recorte de 2 linhas só sob `[data-ready]` e impressão (T4.1, T5.2, T5.3); LCP/CLS da página com a foto (T5.4); índice lateral escondido na impressão. Aqui só se provou DOM e conteúdo.

---

## T2.7 `/agora` e `/setup` reescritas (FR-015, TD-011, D4 da 003): PASS (com pendências)
**Entregue:** `src/pages/InfoPages.tsx` reescrito no lugar: lê `now` de `src/content/now.content.ts` e `uses` de `src/content/uses.content.ts`; mesma tela de antes (título e descrição de `routes.ts`, lista `dl`, "atualizado em"/"updated on" com `updated` do conteúdo, aviso de rascunho de `ui.draft` quando não há itens/grupos). Nenhum texto novo. `routeStatus.ts` sem diff (as rotas seguem `draft` pelos módulos antigos). `InfoBodies.tsx`, `data/now.ts` e `data/uses.ts` ficam (terminal). A página não importa mais `InfoBodies` (o aviso e as linhas foram reproduzidos em `InfoPages.tsx`, a mesma marcação). `src/content/importers.test.ts`: `InfoPages.tsx` acrescentado a `RESUME_READERS` (mesmo molde da T2.2; fora da lista de arquivos da tarefa, mas exigido pela trava da 003). Testes novos em `InfoPages.test.tsx`: equivalência descartável com `data/now.ts`/`data/uses.ts` (comentário "remover na 009"), página sem import de `data/now|uses`, `/agora` PT e EN com item, data e um `h1`, `/setup` vazio com aviso e sem lista.
```
Claim:      /agora mostra item e data do conteúdo novo em PT e EN; /setup vazio mostra o aviso sem lista; um h1; rotas seguem draft; conteúdo novo igual ao antigo; trava de importadores aceita a página
Command:    npx vitest run src/pages/InfoPages.test.tsx src/data/routes.test.ts src/data/seo.test.ts src/content/importers.test.ts
Exit code:  0
Summary:    4 arquivos, 67 testes passando
Verdict:    PASS
```
```
Claim:      nenhum diff em routeStatus.ts
Command:    git diff --stat src/data/routeStatus.ts
Exit code:  0
Summary:    saída vazia (sem diff)
Verdict:    PASS
```
```
Claim:      as páginas não importam mais data/now nem data/uses
Command:    git grep -n -E "data/(now|uses)" -- src/pages
Exit code:  0 (o critério pedia 1)
Summary:    3 acertos fora de InfoPages.tsx: src/pages/Home.tsx:4 (import de ../data/now, página da 004, não tocada) e src/pages/InfoPages.test.tsx (o teste de equivalência e a varredura, que precisam citar o módulo antigo). InfoPages.tsx não tem import dos módulos antigos (conferido pelo teste "não importam mais").
Verdict:    FAIL no critério literal do grep; PASS para InfoPages.tsx (ver PENDENTE)
```
```
Claim:      a tarefa não deixa o repositório quebrado (gate)
Command:    npm run verify
Exit code:  0
Summary:    verify OK em 178,7 s (formatação 13,9; lint 35,9; tipos 27,3; testes 87,9; geração 13,7). Dentro dos 180 s, folga mínima, máquina lenta. Tentativas anteriores pararam no lint/prettier do arquivo de teste (corrigido).
Verdict:    PASS
```
**PENDENTE (decisão da Duda):** o comando literal `git grep -n -E "data/(now|uses)" -- src/pages` não dá exit 1 porque `Home.tsx` (spec 004, fora de escopo) importa `data/now` e o teste de equivalência exigido pela tarefa cita o caminho. Sugestão de ajuste na spec: restringir o grep a `src/pages/InfoPages.tsx`. Sem CSS/navegador novo nesta tarefa (a marcação e as classes são as de antes).

---

## T4.1 `print.css` e migração dos `@media print` antigos (TD-006, Q-D4): PASS (com pendências de navegador)
**Entregue:** `src/styles/print.css` novo (`@page` A4 com 16 mm; `@media print` com 10,5 pt, entrelinha 1,4, `orphans`/`widows` 3; preto sobre branco por palavras-chave `white`/`black`, sem hex; oculta `.deco-stripe`, `.skip-link`, `.lang-offer`, `.hdr`, `.credits`, `.doc-toc`, `.doc-actions`, `.expandable-more`, `.no-print`, `.overlay`, `.palette` e `button`; links sublinhados em preto; `a[href^='https']::after` com o endereço (Q-D4); `.chip` sem fundo e com borda fina; cartões sem fundo/filete; `break-inside: avoid` em `.xp-card` (experiência, formação, reconhecimento) e `.doc-entry` (projeto em destaque); `break-after: avoid` em `h2`/`h3`; recolhidos abrem). `Resume.tsx` importa `print.css`. Removidos os 3 `@media print` de currículo de `resume.css` (o bloco da casca, o de `.xp-card`/`.sk-all`/`.aw-count` e o do `ExpandableText`). Removida a isenção (ii) de hex da impressão do currículo em `styles.test.ts` (sobra só a do lightbox de `services.css`). Novo `src/styles/print.test.ts` e um teste em `styles.test.ts` que planta um hex em `@media print` de `resume.css` e mostra que ele reprovaria.
**Decisões e observações:** (1) `.site-top` e `footer` (seletores do `@media print` antigo) e `.sk-all`/`.aw-count` já não existem no código: não migraram. (2) `.doc-sec { break-inside: avoid-page }` antigo não migrou (impediria seções longas de quebrar; o pedido é por item). (3) Como `print.css` vive no chunk do currículo, `/academico` (que usa `DocPage`) deixa de ter a impressão limpa que o `resume.css` global lhe dava; FR-003 trata só do currículo. Se a Duda quiser a impressão do acadêmico, é decisão de spec.
```
Claim:      print.css existe com @page, seletores ocultos presentes no código, break-inside, sem hex, endereço do link; styles.test.ts sem a isenção (ii), verde, e o hex plantado reprovaria
Command:    npx vitest run src/styles/print.test.ts src/styles/styles.test.ts
Exit code:  0
Summary:    2 arquivos, 25 testes passando
Verdict:    PASS
```
```
Claim:      nenhum @media print de currículo fora de print.css
Command:    git grep -n "@media print" -- src/styles   (print.css é novo e ainda não rastreado na hora do grep; o print.test.ts o confere por leitura de arquivo)
Exit code:  0
Summary:    resume.css sem ocorrência. Restam fora do currículo: tokens.css:264 (tokens de impressão da 002), ui.css:66 (`.card` genérico, usado também por Serviços), ui.css:186 (`.data-table` min-width, tabelas), sections.css:921 (`.gh-section`, GitHub stats), contrast.test.ts:19 e styles.test.ts:142 (testes).
Verdict:    PASS
```
```
Claim:      a tarefa não deixa o repositório quebrado (gate)
Command:    npm run verify
Exit code:  0
Summary:    verify OK em 162,3 s (orçamento 180 s), 5 etapas.
Verdict:    PASS
```
**PENDENTE (CSS/navegador, Playwright/Chrome/Lighthouse negados):** impressão real, aparência (preto sobre branco, fundo branco com o site em tema escuro, `break-inside` sem item cortado, tamanho 10,5 pt, endereço depois de cada link externo, recolhidos abertos, `@page` A4 efetivo) e PDF aberto e lido: T5.3. O CSS não roda no vitest; aqui só se provou o texto do CSS.

---

## T2.3 Acadêmico reescrito: tabelas por semestre e média (TD-008, Q-D3): PASS (com pendências de navegador); fecha também a T1.3
**Entregue:** `src/pages/Academics.tsx` reescrito no lugar, só lendo o conteúdo da 003 (`academics`, `projects`, `experienceGroups`); `AcademicsView({ content })` recebe o conteúdo por parâmetro (o teste injeta semestres de fixture) e `Academics` (default, já no `lazyPages.ts`) passa o real. Seções com os ids de antes (`formacao-academica`, `trajetoria`, `por-ano`, `disciplinas`), na ordem do design: formação (cartões; estado em texto "cursado até 2026" / "em andamento · previsão 2029"), linha do tempo (`<ol>`), "O que fiz em cada ano" (tipo em texto) e "Disciplinas e notas": uma `<table>` por semestre com `<caption>` (semestre · curso, mais o selo "em andamento" em texto), colunas Disciplina, Horas, Modalidade e Nota sempre presentes (ausente = "—"; nota 0 lançada aparece como 0), rodapé "média 82,0 · 7 disciplinas" (vírgula em PT, ponto em EN, uma casa) só em semestre concluído, "média — · N disciplinas" se concluído sem nenhuma nota, e a nota de rodapé "Nenhuma disciplina concluída ainda neste semestre." quando vazio. A média vem só de `semesterAverage`. Saíram a barra `yearProgress`, os totais `done/total`, as três estatísticas (finalista etc.), o aviso de modo de desenvolvimento e o texto fixo de conteúdo que estava no componente (introdução com "PUC Minas"). Texto de interface em `ui.ts` (`academics`, PT e EN, paridade verde).
**Apoio:** `src/utils/academics.ts`: `contentActivitiesByYear` (mesma regra de `activitiesByYear`, sobre os tipos de `src/content`, só `import type`); `semesterAverage` aceita `grade?: number | null`; `semestersDesc` virou genérico. `DataTable` ganhou a prop opcional `caption` (retrocompatível). `resume.css`: removidas as regras mortas (`.ac-stats`, `.ac-track`, `.ac-bar`, `.ac-fill`, `.ac-today`, `.ac-marks`, `.ac-dev-hint`) e acrescentadas `.ac-timeline` e o estilo do `caption`. `importers.test.ts`: `Academics.tsx` entrou em `RESUME_READERS` (molde das T2.2/T2.7).
**Testes:** `Academics.test.tsx` novo (17): PT e EN com um `h1`, quatro seções e ids; frase da escala; formação e linha do tempo; uma tabela por semestre com `<caption>` e os quatro cabeçalhos; média de cada semestre concluído igual a `semesterAverage` sobre o conteúdo (rodapé exato); "—" em horas e modalidade; semestre atual com selo, sem média e com a nota; nenhuma barra de progresso; fixtures: concluído com disciplina sem nota (média só das lançadas, rodapé conta todas as linhas), média em EN, concluído sem nota ("—", nunca 0), nota 0, em andamento com nota sem média. `DocPages.test.tsx` (parte acadêmico) reescrito para a nova marcação. `academics.test.ts`: o teste de `yearProgress` saiu; as médias e a varredura de notas agora rodam sobre `src/content`; novo teste de equivalência de `contentActivitiesByYear` com `activitiesByYear` nos dois idiomas.

```
Claim:      a página lê só o conteúdo da 003; média igual à calculada em PT e EN; "—" nas colunas ausentes; semestre atual "em andamento" sem média; semestre concluído com disciplina sem nota usa só as lançadas e o rodapé conta todas as linhas; <caption> e cabeçalhos; frase da escala; nenhuma barra de progresso
Command:    npx vitest run src/utils/academics.test.ts src/pages/Academics.test.tsx src/pages/DocPages.test.tsx src/content/importers.test.ts scripts/parity.test.ts
Exit code:  0
Summary:    5 arquivos passando (Academics.test.tsx: 17 testes; sem erros não tratados, o teste espera o título por causa do import sob demanda do SEO)
Verdict:    PASS
```
```
Claim:      T1.3 fechada: courseColumnsVisible e yearProgress não existem mais em src nem em scripts (nem as funções, nem o teste de yearProgress, nem leitores)
Command:    git grep -n -E "courseColumnsVisible|yearProgress" -- src scripts
Exit code:  1
Summary:    nenhuma ocorrência. A contradição registrada na T1.3 (Academics.tsx e o terminal antigo `src/terminal/sectionViews.tsx` ainda as usavam) se resolveu assim: o terminal antigo foi removido pela spec 009 (T3.1, commit 2b7ca70) e Academics.tsx foi reescrita aqui. `summarizeSemester`, `activitiesByYear` e `academicTimeline.ts` ficam (o teste de `experiences.test.ts` e o de equivalência ainda os usam; a 009/010 decide). Nenhuma emenda de spec necessária: o critério literal da T1.3 foi cumprido.
Verdict:    PASS (T1.3: PARCIAL passa a PASS)
```
```
Claim:      a tarefa não deixa o repositório quebrado (gate)
Command:    npm run verify
Exit code:  0
Summary:    verify: OK em 168,8 s (orçamento 180 s; execução anterior 175,2 s); formatação 19,1, lint 43,0, tipos 31,4, testes 59,2 (orçamento 90 s), geração 16,1; as 5 etapas OK. Máquina lenta, mas dentro do orçamento.
Verdict:    PASS
```

### Recomendações adotadas, a confirmar (T2.3)
1. **Frase da escala (Q-D3).** Não existe no conteúdo da 003 (T1.1); está em `ui.ts` (`academics.gradeScale`) com comentário citando a decisão da Duda de 2026-11-19. PT = texto do mockup `Academico.dc.html` ("só disciplinas aprovadas · nota de 0 a 100", com maiúscula inicial e ponto final); **EN não existe em lugar nenhum e é tradução minha**: "Approved courses only · grades from 0 to 100." *Pergunta:* a Duda aprova esse EN e a pontuação, ou prefere mover a frase para o conteúdo da 003?
2. **Introdução da página.** O texto antigo trazia fatos de conteúdo no componente; adotei a frase do mockup ("A formação em ordem: o que estudo, o que fiz em cada ano e as disciplinas cursadas.") como texto de interface. **EN é tradução minha**: "My education in order: what I study, what I did each year and the courses taken." *Pergunta:* aprova o EN?
3. **Nota de rodapé do semestre vazio.** PT do mockup ("Nenhuma disciplina concluída ainda neste semestre."); **EN é tradução minha**: "No courses completed yet this semester." *Pergunta:* aprova?
4. **Estado das formações.** O design dá os exemplos PT ("cursado até 2026", "em andamento · previsão 2029"); EN é tradução minha ("studied through 2026", "in progress · expected 2029"). Regra adotada: `expected` = "em andamento · previsão {fim}", senão "cursado até {fim}". *Pergunta:* a regra e o EN estão certos?
5. **Semestre concluído sem nenhuma nota** (não ocorre no conteúdo real): mostro "média — · N disciplinas" (o Edge Cases pede "—"); a spec não dá o texto exato. *Pergunta:* prefere esconder a linha nesse caso?
6. **Itens que saíram da página antiga sem pedido de spec** (as três estatísticas, a barra de progresso, os totais de carga horária): o design só manda sair `yearProgress` e os totais; as estatísticas (finalista, atividades, cursos) não estão nos FRs nem no mockup, então saíram ("nada fora da spec"). *Pergunta:* alguma delas deve voltar?
7. **Impressão do acadêmico:** sem mudança (já registrada na T4.1: o `print.css` é só do currículo).

**PENDENTE (CSS/navegador, Playwright/Chrome/Lighthouse negados):** aparência da linha do tempo (`.ac-timeline`), do `caption` das tabelas, do selo e do rodapé; tabela sem rolagem horizontal em 360 px (T5.2); contraste e axe (T5.4); acadêmico sem JavaScript no HTML pré-renderizado (T5.2, `prerender.test.ts` cobre só o que já existe). Aqui só se provou DOM, conteúdo e texto do CSS.

---

## T2.4 `Contact.tsx` e canais (FR-007; remove a `Contact` antiga): PASS (com pendências de navegador)
**Entregue:** `src/pages/Contact.tsx` novo (`ContactView({ content })` para o teste injetar fixture; `Contact` default lê `contact` da 003): `<h1>` com o título, frase de abertura, seção "Canais diretos" (`id="canais"`, `aria-labelledby`) com `ContactChannels` e a nota "Respondo por e-mail", e o `ContactForm` atual. `src/components/ContactChannels.tsx` novo: lê só `contact.email/github/linkedin` (3 links; e-mail `mailto:` simples sem `target`/`rel`; GitHub e LinkedIn com `target="_blank"` e `rel="noopener noreferrer"`; sem emoji; sem `profile`; sem o e-mail de serviços; o endereço mostrado é o `href` sem o esquema, como no mockup). Texto de interface em `ui.ts` (`contact`, PT e EN, paridade verde): título "Vamos conversar?" e frase de abertura migrados sem alteração de `contact` em `src/data/portfolio.tsx` (design G-02c); rótulos dos canais; nota de resposta. `Contact` registrada em `lazyPages.ts` (e no mock de `src/test/setup.ts`), `App.tsx` (`contato` deixou de passar por `SectionPage`) e `scripts/prerender.ts` (`LAZY_SOURCE.contato`). `SectionPage.tsx`: entrada `contato` e import removidos (`sobre` fica para a T3.1). `src/sections/portfolio/Contact.tsx` removido. `importers.test.ts`: `Contact.tsx` em `RESUME_READERS` (molde T2.2/T2.3/T2.7). `Services.tsx` e `ContactLinks.tsx` sem diff; `portfolio.tsx` (`contact`) fica porque Serviços o lê. `servicesEmail` não aparece em `Contact.tsx` nem em `ContactChannels.tsx` (teste de varredura, inclusive nos comentários).
**Testes:** `Contact.test.tsx` novo (12): PT e EN com um `<h1>`, frase e nota; três canais com os endereços do conteúdo, nesta ordem; `rel`/`target` só nos externos; sem `servicesEmail` no HTML nem emoji; `ContactView` com contato de fixture; varredura de código (sem `servicesEmail`, sem emoji); chaves PT = EN.

```
Claim:      /contato mostra título, frase, os três canais do conteúdo (rel nos externos, mailto simples), nota de resposta, sem servicesEmail nem emoji, em PT e EN; ContactForm, Overlays, importers, paridade, prerender e Workspace seguem verdes
Command:    npx vitest run src/pages/Contact.test.tsx src/components/ContactForm.test.tsx src/components/Overlays.test.tsx src/pages/Workspace.test.tsx src/content/importers.test.ts scripts/parity.test.ts scripts/prerender.test.ts
Exit code:  0
Summary:    arquivos passando (Contact.test.tsx 12 testes; a 1ª rodada achou 1 falha no meu teste de varredura, que pegava a palavra em comentário: corrigido)
Verdict:    PASS
```
```
Claim:      critérios da tarefa: nada importa a Contact antiga; Services.tsx e ContactLinks.tsx sem diff
Command:    git grep -n "sections/portfolio/Contact" -- src ; git diff --quiet src/pages/Services.tsx src/components/ContactLinks.tsx
Exit code:  1 ; 0
Summary:    sem ocorrência; os dois arquivos sem alteração
Verdict:    PASS
```
```
Claim:      a tarefa não deixa o repositório quebrado (gate)
Command:    npm run verify
Exit code:  0
Summary:    verify: OK em 389,6 s; 5 etapas OK (formatação, lint, tipos 113,5 s, testes 114,3 s, geração 32,5 s). Orçamento de tempo estourado (suíte 114,3 s > 90 s; total 389,6 s > 180 s): a máquina estava muito lenta (tipos 71 s -> 113 s entre rodadas), sem outro vitest em paralelo; não atribuído ao código. A 1ª tentativa (419,0 s) parou nos testes: 11 testes de `ContactForm.test.tsx` e `Overlays.test.tsx` abriam `/contato` para achar o formulário; corrigido mantendo o formulário atual na página (ver "a confirmar" 2).
Verdict:    PASS (com ressalva de orçamento de tempo)
```

### Recomendações adotadas, a confirmar (T2.4)
1. **Nota "Respondo por e-mail" em EN (pendência T1.1/T2.4).** PT = mockup `Contato.dc.html` linha 59, sem alteração: "Respondo por e-mail. O formulário ao lado envia a mesma mensagem para a minha caixa de entrada." **EN é tradução minha, simples e fiel:** "I reply by email. The form next to this sends the same message to my inbox." *Pergunta:* a Duda aprova esse EN? (Obs.: "ao lado / next to this" supõe formulário ao lado dos canais; no celular ele fica abaixo. Prefere "o formulário" sem posição, em PT e EN?)
2. **O que fica no lugar do formulário até a T2.5.** A tarefa pede "espaço reservado sem lógica". Adotei manter o `ContactForm` atual (sem nenhuma mudança) na página: tirá-lo deixaria o site sem formulário até a T2.5 e quebraria 11 testes que o alcançam por `/contato` (`ContactForm.test.tsx`, `Overlays.test.tsx`), que a T2.5 reescreve de qualquer forma. *Pergunta:* aprova, ou prefere o espaço vazio e os testes apontando para o componente direto?
3. **Título como texto simples.** O `title` de `contact` em `portfolio.tsx` é JSX com `<em>` ("Vamos <em>conversar?</em>"); em `ui.ts` virou string "Vamos conversar?" / "Let's talk?" (sem o destaque). O rótulo-eyebrow "Contato"/"Contact" do mockup não foi migrado (a spec não o pede). *Pergunta:* quer o destaque em itálico/cor na segunda palavra e o eyebrow?
4. **Rótulos e endereço mostrado.** Rótulos "E-mail/Email", "GitHub", "LinkedIn" e o título "Canais diretos / Direct channels" (mockup: "CANAIS DIRETOS", PT; EN é tradução minha). O endereço visível é o `href` sem `mailto:`/`https://` (como no mockup). *Pergunta:* aprova o EN "Direct channels" e "Email" (o site já usa "Email" em EN)?
5. **Marcação sem CSS próprio.** As classes `contact-page`, `contact-channels`, `contact-channel-label/value` ainda não têm CSS: o `contact.css` é da T2.5 (arquivos prováveis). Até lá a página aparece com o estilo genérico. Registrado, não é lacuna de spec.
6. **Fora do que a T2.4 mexe:** `legacyHashes`/`sections.ts` e a entrada `contato` de `LEGACY_PAGES` em `routes.ts` não foram tocados (T3.1 trata `sobre`/`experiencias`/`habilidades`).

**PENDENTE (CSS/navegador, Playwright/Chrome/Lighthouse negados):** aparência dos canais e da página sem CSS próprio (T2.5 cria `contact.css`); alvo de toque ≥ 44 px dos links; axe e Lighthouse de `/contato` (T5.4); `/contato` sem JavaScript com os canais no HTML pré-renderizado (T5.2; o HTML vem do `Contact` agora e `prerender.test.ts` passou, mas não confere o `mailto:` por rota, isso é da T2.6).

## T2.5 `ContactForm`: validação, contador, armadilha e estados (2026-12-10): PASS
- Base: o trabalho não commitado que veio no zip (ContactForm, `contact.css`, `counter`/`overLimit` em `ui.ts`, CSS do formulário saindo de `sections.css`), guardado sem revisão na branch `wip/zip-nao-commitado` e trazido para cá revisado. A branch `rebuild/sdd-007` tem outra T2.5 sobre uma base divergente; não foi usada.
- Claim: `<form noValidate>`; rótulos, `autocomplete`, `aria-invalid`, `aria-describedby`; erro com ícone SVG `aria-hidden` e texto; foco no 1º inválido; o erro some quando o campo fica válido; contador "N / 5000" de `CONTACT_LIMITS`, sem `maxLength`, acima do limite "Passou do limite em N caracteres" e envio recusado; armadilha `inert` + `aria-hidden` com nome `hp_ack` checada antes da validação (preenchida = 0 chamadas, confirmação normal e formulário vazio); `role="status"` desde a 1ª renderização; envio com `aria-disabled` + `readOnly` (nunca `disabled`) e trava síncrona; `not-configured` mostra o mesmo que `error`; falhas mantêm o texto e oferecem `mailto:` sem parâmetros; pré-carga do SDK no 1º foco; só `{ name, email, message }` aparados seguem ao serviço.
- Command: `npx vitest run src/components/ContactForm.test.tsx src/pages/Contact.test.tsx scripts/parity.test.ts`; `npm run verify`
- Exit code: 0; 0
- Summary: 41 testes (a `ContactForm.test.tsx` foi reescrita: vazio, `a@`, 4999/5000/5001, colar sem corte, < 200 ms, sucesso, rede, 429, erro, não configurado, duplo clique, pré-carga, armadilha). `contrast.test.ts` passou a ler o formulário em `contact.css` (token `--control-border`). verify OK em 44,8 s.
- Recomendação adotada, a confirmar: texto EN de "Passou do limite" ("Over the limit by N characters") veio da WIP e não existia antes.
- Verdict: PASS

## T2.6 Fallback `mailto:` sem JavaScript e espaço reservado (2026-12-10): PASS
- Claim: o servidor rende o formulário e o aviso ("O formulário precisa de JavaScript. Escreva direto para <e-mail>"); o contêiner recebe `data-ready` em `useEffect`; o CSS mostra o aviso sem `data-ready` e o formulário com ele; o contêiner reserva 660 px (< 600 px de largura) e 620 px (≥ 600 px), medidos no Chrome (formulário + margem: 605 a 645 px e ~610 px). Sem `<noscript>`.
- Command: `npx vitest run src/components/ContactForm.test.tsx scripts/prerender.test.ts`; `node scripts/lighthouseRun.mjs --seo /contato /en/contact`
- Exit code: 0; 0
- Summary: `renderToString` traz formulário e aviso com o `mailto:`, sem `data-ready`; depois de montar, `data-ready` presente; `prerender.test.ts` confere o `mailto:` nas duas rotas. Lighthouse: LCP 1052 ms, CLS 0, acessibilidade, boas práticas e SEO 1.
- Verdict: PASS

## T3.1 Sair `/sobre`, `/experiencias`, `/habilidades`, com 301 para o currículo (2026-12-10): PASS
- `git grep` antes de mexer: `routes.ts`, `App.tsx`, `SectionPage.tsx`, `lazyPages.ts`, `test/setup.ts`, `scripts/prerender.ts` (LAZY_SOURCE), `QuickAccess.tsx` (atalho `habilidades`), `paletteItems.ts` (skills levavam a `/habilidades`; seções de `experiencias`), `sections.ts` (caso `experiencias`), `seoHead.ts` (`sobre` era ProfilePage). Nenhum dono fora da 007 quebrou além do ajuste mínimo abaixo; nada precisou parar.
- Diff de `routes.ts`: saem as entradas `sobre`, `habilidades`, `experiencias`; `LEGACY_PAGES` fica `['projetos', 'contato']` e os hashes `#sobre/#about`, `#habilidades/#skills`, `#experiencias/#experience` levam a `/curriculo`.
- Diff de `netlify.toml`: seis `[[redirects]]` 301 sem `force`, depois de `/en/` → `/en` e antes de `/en/*` (404): `/sobre` → `/curriculo#sobre`, `/experiencias` → `/curriculo#experiencias`, `/habilidades` → `/curriculo#competencias`, `/en/about` → `/en/resume#sobre`, `/en/experience` → `/en/resume#experiencias`, `/en/skills` → `/en/resume#competencias`.
- `serveDist.mjs` não honrava 301 do toml: ganhou `permanentRedirects(toml)` (301 com `from` exato, sem `*`), aplicado só quando não há arquivo (como sem `force`).
- Ajustes mínimos registrados: skills da paleta levam a `/curriculo#competencias`; atalho `habilidades` sai do `QuickAccess`; `seoHead` marca `curriculo` como ProfilePage no lugar de `sobre`; em `sections.ts`, o caso `experiencias` sai, e as âncoras do índice do currículo passam aos ids reais da T2.2 (`resumo` → `#sobre`, `experiencias-cv` → `#experiencias`, `projetos-cv` → `#projetos-em-destaque`; antes apontavam para ids que não existem mais).
- Removidos: `src/sections/portfolio/About.tsx` e, por ficarem sem uso, `Skills.tsx`, `Experience.tsx` e `src/pages/SectionPage.tsx`. Testes que usavam `/sobre` como página genérica passaram a `/curriculo`; o e2e `site` mede o GitHub em `/github`. `checkDist` passou a recusar `sobre.html`, `habilidades.html`, `experiencias.html`, `en/about.html`, `en/skills.html`, `en/experience.html` e a exigir `id="sobre|experiencias|competencias"` no HTML do currículo nos dois idiomas. README atualizado.
- Command: `npx vitest run src/data/routes.test.ts src/data/legacyHashes.test.tsx scripts/headers.test.ts scripts/serveDist.test.ts scripts/prerender.test.ts`; `npm run verify`; `node scripts/checkDist.mjs dist`; `git grep -n "sections/portfolio/About" -- src`; os seis endereços no `serveDist` sobre o `dist`
- Exit code: 0; 0; 0; 1 (esperado); 0
- Summary: verify OK em 43,8 s, 171 arquivos e 2107 testes. checkDist OK (58 páginas), sem as três páginas; sitemap sem elas. `serveDist`: os seis respondem 301 com o destino certo; `/curriculo` 200. `git grep` das rotas em `src`, `public` e README só aparece em teste e na nota de redirecionamento.
- Verdict: PASS

## T5.1 e2e do contato (2026-12-10): PASS
- Claim: sobre o `dist-prova` (formulário configurado pelo `.env.prova`), com `api.emailjs.com` sempre respondida por `page.route` (nenhum envio real): sucesso (confirmação e formulário vazio, 1 requisição, sem `hp_ack` no corpo), falha de rede (aviso com `mailto:`, texto mantido), 429 (aviso de limite, texto mantido), armadilha preenchida (0 requisições e confirmação normal), e-mail inválido (erro, foco no campo, 0 requisições), 5001 caracteres (contador "5001 / 5000", aviso, nada cortado, 0 requisições), duplo clique (1 requisição); a página abre sem nenhuma origem além do próprio site e sem aviso no console (nem de hidratação); o chunk do SDK só baixa no primeiro foco; Tab vai de nome a e-mail, mensagem e botão, sem passar pela armadilha. 2 temas × 2 idiomas.
- Nota: o SDK recusa navegador automatizado (`blockHeadless`, erro 451 antes de qualquer requisição). O e2e põe `navigator.webdriver = false` por `addInitScript` para o envio chegar à rota falsa; o código do site não mudou.
- `checkDist` ganhou: (1) nenhum script de entrada nem `modulepreload` de `index.html`, `contato.html` e `en/contact.html` pode conter `https://api.emailjs.com` (o SDK é chunk próprio); (2) nenhum arquivo do dist com formato de segredo (`AIza…`, `sk-…`, chave PEM, `EMAILJS_PRIVATE_KEY`). Os valores do `.env.prova` no publicado já eram recusados (T1.5). `checkDist.test.ts`: 3 casos novos.
- Command: `npm run build:prova`; `npx playwright test --project=shell e2e/contact.e2e.ts`; `node scripts/checkDist.mjs dist`; `node scripts/checkDist.mjs dist-prova`; `npm run verify`
- Exit code: 0; 0; 0; 0; 0
- Summary: 37 passed (12,8 s). checkDist OK (dist 58 páginas; dist-prova 60). verify OK em 43,7 s, 2110 testes.
- Verdict: PASS

## T5.2 e2e sem JavaScript (2026-12-10): PASS
- Claim: com `javaScriptEnabled: false`, `/curriculo`, `/academico`, `/contato`, `/en/resume`, `/en/academics` e `/en/contact` respondem 200 com um `<main>` e um `<h1>` visível; nenhum "Mostrar mais/Show more" visível e nenhum `.expandable-body` recortado; sem rolagem horizontal em 360 px; no contato o formulário fica oculto e o aviso com `mailto:` visível; o currículo tem `#sobre`, `#experiencias`, `#competencias`. Com JavaScript, a troca aviso → formulário em 390 e 1280 px soma CLS ≤ 0,1 (medido por `PerformanceObserver`). Os seis 301 da T3.1 respondem no servidor de teste com o destino certo e a página de destino abre.
- Command: `npx playwright test --project=shell e2e/nojs.e2e.ts`; `npx vitest run scripts/prerender.test.ts`; `npm run verify`
- Exit code: 0; 0; 0
- Summary: 25 passed (6,2 s). prerender.test passa (incluindo o bloco da T3.1 e o do contato sem JavaScript).
- Verdict: PASS

## T5.3 e2e da impressão com PDF aberto e lido (2026-12-10): PASS (com correção na T4.1)
- Claim: `e2e/resume-print.e2e.ts` com mídia de impressão: `.hdr`, `.credits`, `.lang-offer`, `.doc-toc`, `.doc-actions`, `.skip-link` e todo botão do `main` ocultos; fundo `rgb(255, 255, 255)` e texto `rgb(0, 0, 0)` em todo elemento com texto do `main`, sem fundo colorido, nos temas claro e escuro; `break-inside: avoid` em todo `.xp-card` e `.doc-entry`; `::after` de cada link `https` igual a ` (href)`; os seis `h2` visíveis. Gera `e2e/shots/curriculo-pt.pdf` e `curriculo-en.pdf` (A4), confere ≥ 1 página e, com `pdftotext`, as seis seções e o endereço de cada link externo no texto.
- **Correção na T4.1 (achada lendo o PDF):** o primeiro PDF saiu com links azuis, "Finalista…" em laranja, chips roxos com fundo, descrições e títulos de grupo cinza e cartões dos projetos em destaque com borda e fundo. O `print.css` carrega antes do CSS das telas e perdia na cascata. Ajuste: `main, main * { color: black !important }`, e `.doc-entry` com `.card`/`.xp-card` e `.chip` sem fundo nem cor com `!important`. O e2e passou a conferir cor e fundo de todo elemento com texto (antes só o `body`, por isso não pegou). Nota: a mídia de impressão é ligada antes de abrir a página; trocá-la depois dispara as transições de cor da tela e a leitura pega um valor intermediário (o papel não tem transição).
- **Leitura do PDF (Read com `pages`), depois da correção:**
  - PT: 8 páginas (9 antes da correção). EN: 8 páginas.
  - Página 1: nome (h1), título, linha "Estudante de Engenharia de Software — PUC Minas · Belo Horizonte, MG", e-mail, "GitHub (https://github.com/maria-brito15)", "LinkedIn (https://linkedin.com/in/maria-eduarda-brito-a18064358)"; "01 Sobre mim" com a foto e os 4 parágrafos. Sem cabeçalho do site, faixa de idioma, índice nem botão de imprimir.
  - Páginas 2 a 5: "02 Projetos em destaque": Juno (página inteira), Sammy (página inteira), EcoShop + FinanceApp, ShortURL + TutorIA + Portfólio; cada um com "GitHub → (endereço)" quando há repositório, os destaques em lista com o rótulo em negrito. Nenhum projeto partido entre páginas; Juno e Sammy deixam meia página em branco por causa do `break-inside: avoid` (esperado).
  - Páginas 6 e 7: "03 Experiências", 01 a 09 (WebTech Network 07/2026 – atual, Monitoria, Ciberconsciente, Workshop, Palestrante, Imersão Alura, DevArt, Workshops 2025, Maratona SBC), chips com borda preta e sem fundo. Nenhum item partido.
  - Páginas 7 e 8: "04 Competências técnicas" em duas colunas (Linguagens, Front-end, Back-end e dados, Testes e DevOps, Inteligência artificial); "05 Formação e idiomas" (Engenharia de Software 2026–2029 previsão; Ciência da Computação 2025–2025; idiomas); "06 Reconhecimentos" (EcoShop, finalista).
  - Tudo preto sobre branco; links sublinhados em preto com o endereço depois.
- A conferir pela Duda: "2025–2025" na Ciência da Computação (início e fim no mesmo ano, vindo do conteúdo) talvez fique melhor como "2025"; não mexi (é dado da 003 e a regra de exibição é da 007/003).
- TQ-006: `e2e/shots` está no `.gitignore` (linha 13): os PDFs não vão ao commit.
- Command: `npm run build:prova`; `npx playwright test --project=shell e2e/resume-print.e2e.ts`; `pdfinfo` e `pdftotext` nos dois PDFs; Read dos PDFs; `npx vitest run src/styles/print.test.ts src/styles/styles.test.ts`; `npm run verify`
- Exit code: 0; 0; 0; (lido); 0; 0
- Summary: 6 passed (3,4 s). verify OK em 47,0 s, 2110 testes.
- Verdict: PASS

## T5.4 Medição: LCP, INP, CLS, axe e Lighthouse nas três rotas (2026-12-10): PASS nas metas de experiência; orçamento de JS BLOQUEADO (decisão da Duda)
- Mudanças: `lighthouseRun.mjs` mede por padrão `/curriculo`, `/en/resume`, `/academico`, `/en/academics`, `/contato`, `/en/contact` (exportado `DOC_PAGES`, SEO cobrado nessas); `inpRun.mjs` ganhou o roteiro `doc` (menu, tema, "Mostrar mais" duas vezes no currículo, digitar no nome do contato); `e2e/prova.e2e.ts` roda o axe nas seis páginas em 1280 e 390 px, 2 temas × 2 idiomas; `scripts/prova.test.ts` confere a lista (sem `/agora` nem `/setup`, que são rascunho).
- **Correção achada pelo axe:** em 390 px as tabelas de disciplinas do acadêmico rolam na horizontal e não recebiam foco (`scrollable-region-focusable`). `DataTable` ganhou `regionLabel`: com ele o contêiner vira `role="region"`, `tabIndex=0` e `aria-label` (semestre · curso); o acadêmico passa o rótulo. Teste em `ui.test.tsx`.
- Command: `npx vitest run scripts/prova.test.ts`; `CHROME_PATH=/usr/bin/google-chrome npm run prova`; `node scripts/measureBundle.mjs dist-prova --pages curriculo.html,en/resume.html,academico.html,en/academics.html,contato.html,en/contact.html`; `npm audit --omit=dev`; `npm run verify`
- Exit code: 0; 0; **1**; 0; 0
- Summary:
  - `npm run prova`: orçamentos existentes verdes (`_prova` 99,0 KB; catálogo 113,7 KB ≤ 120; estudo de caso 131,5 KB ≤ 135; terminal OK); checkDist OK (60 páginas); Playwright `shell` **246 passed** (1,4 min), com os 48 axe novos (0 violações).
  - Lighthouse 13.6.0, perfil celular, mediana de 3: `/curriculo` e `/en/resume` LCP 1353/1351 ms; `/academico`, `/en/academics`, `/contato`, `/en/contact` LCP 1051 a 1052 ms; CLS 0,000 em todas; acessibilidade 1, boas práticas 1, SEO 1 em todas. (A `/_prova` tem SEO 0,69 por ser `noindex` de propósito; SEO não é cobrado nela.)
  - INP (lab, CPU 4×, mediana de 3): currículo 104 / 80 ms, acadêmico 64 / 64 ms, contato 64 / 56 ms (meta 200).
  - `npm audit --omit=dev`: 0 vulnerabilidades. verify OK em 46,4 s, 2111 testes.
  - **Orçamento de JS (meta da 002, 100 KB gzip por página): estoura.** currículo 120,3 KB, acadêmico 113,2 KB, contato 101,3 KB (CSS 11,9 a 12,5 KB, dentro de 20 KB). O chunk de entrada sozinho tem 98,3 KB; o resto é conteúdo (projetos 8,6 KB, currículo 6,3 KB, experiências 2,8 KB) que cresceu com a 011. O SDK do EmailJS não entra (chunk próprio, conferido pelo checkDist). Pela regra da tarefa: **parar e propor**, sem editar a meta. Proposta à Duda: orçamento próprio de 125 KB para as seis páginas da 007 (como os 120 KB do catálogo e os 135 KB do estudo de caso), ou manter 100 KB e abrir trabalho para enxugar a entrada.
- Verdict: PASS nas metas de LCP, CLS, INP, axe, Lighthouse e audit; orçamento de JS **pendente da Duda**

## T6.1 Remoções, aceite final e Success Metrics (2026-12-10): PASS, com o orçamento de JS da T5.4 pendente da Duda
- Remoções do design: `git grep -n -E "courseColumnsVisible|yearProgress|sections/portfolio/(Contact|About)" -- src scripts` → exit 1 (nada). Rotas `/sobre`, `/experiencias`, `/habilidades`: só em `netlify.toml` (301), testes e README (nota de redirecionamento). `@media print` fora de `print.css`: `tokens.css` (tokens da 002), `ui.css` (cartão e tabela genéricos, não do currículo), `sections.css` (`.gh-section`, GitHub); nenhum trata o currículo.
- Ficaram (dono 009, o terminal ainda usa): `src/data/resume.ts`, `academics.ts`, `experiences.ts`, `profile.ts`, `skillTimeline.ts`, `now.ts`, `uses.ts`, `src/utils/resume.ts`, `src/utils/academics.ts` (`summarizeSemester`, `activitiesByYear`), `src/utils/academicTimeline.ts`, `InfoBodies` (em `InfoPages`).
- Intocáveis: `git diff --stat fe34b2c^ HEAD -- src/pages/Services.tsx src/styles/services.css src/data/services.tsx netlify scripts/personalGuard.ts src/services/integrations .env.example` vazio (o que aparece em `main...HEAD` nesses caminhos vem dos commits da 002 e da 008, não da 007). `git ls-files src.zip` vazio (o arquivo não existe na árvore).
- `npm run verify` 3 vezes, máquina ociosa: 44,2 s, 45,2 s, 44,8 s (suíte 15,8 s, 15,9 s, 16,4 s), todos exit 0. `npm run prova` exit 0 (T5.4). `node scripts/checkDist.mjs dist` exit 0.
- Success Metrics:
  - [x] Currículo, acadêmico e contato a até 2 cliques da home: `e2e/nojs.e2e.ts` "a até 2 cliques da home" (menu + link, PT e EN, 6 passed).
  - [x] Impressão conferida, PDF gerado e lido: T5.3 (`e2e/resume-print.e2e.ts` e leitura registrada acima).
  - [x] Formulário testado (vazio, e-mail inválido, armadilha, falha de rede, sucesso): `ContactForm.test.tsx` (T2.5) e `e2e/contact.e2e.ts` (T5.1).
  - [x] axe sem violação; Lighthouse ≥ 95; zero segredo: `e2e/prova.e2e.ts` (48 axe), Lighthouse 1/1/1 (T5.4), `checkDist` (valores de prova e formatos de segredo, T5.1).
  - [x] Média do semestre calculada e igual ao conteúdo: `Academics.test.tsx` ("média calculada do conteúdo").
- Ações manuais da Duda (pendentes, fora do repositório): (1) restringir domínios no painel do EmailJS; (2) conferir que o template escapa o conteúdo e usa `reply_to`; (3) confirmar as três variáveis `VITE_EMAILJS_*` no Netlify.
- Para a 010 (CSP): `connect-src` precisa de `https://api.emailjs.com`.
- Pendente da Duda: orçamento de JS das seis páginas (T5.4).
- Verdict: PASS (orçamento pendente)
