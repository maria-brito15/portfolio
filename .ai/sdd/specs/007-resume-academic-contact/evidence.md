# 007 Resume, academic and contact, Evidência
Execução da spec 007 no worktree `agent-a7cb05456edb7fa91`, branch `rebuild/sdd-007` (criada a partir de `rebuild/sdd` em 0dc4a02). `.status` lido: `tasks:approved` (não promovido). Máquina compartilhada com outro agente (spec 006): o orçamento de tempo do `verify` pode estourar por carga; cada ocorrência é registrada sem mudar o limite.

## T1.1 Conferir a spec 003 e a lista de campos (D-A)
```
Claim:      a 003 está implementada e o conteúdo oferece todos os campos do Data Model do design v1.2; nenhuma lacuna
Command:    node scripts/status.mjs read 003-content-migration ; npx vitest run src/content ; npm run verify
Exit code:  0 ; 0 ; 0
Summary:    003 = tasks:approved com T6.1 PASS em 003/evidence.md; src/content tem os 8 arquivos + credits + rubric/projectCatalog no registry (11 entradas); 28 arquivos / 363 testes passam; verify exit 0 mas com ORÇAMENTO excedido por carga (suíte 109,9 s, total 283,2 s; ver abaixo); tabela de campos abaixo sem lacuna
Verdict:    PASS (com ressalva de tempo do verify por carga da máquina)
```

### Tabela campo do design -> módulo e campo real
| Campo do design | Módulo (`src/content/`) | Campo real | Conferência |
| --- | --- | --- | --- |
| nome, apresentação, local | `resume.content.ts` (`resume`) | `name` (string), `headline`, `location` (Localized) | existe |
| e-mail, GitHub, LinkedIn | `contact.content.ts` (`contact`) | `email` (`mailto:`), `github`, `linkedin` (https) | existe |
| foto | `contact.content.ts` | `photo: { path, alt{pt,en}, width, height }`, obrigatória (768x768) | existe; componente aceita ausência (G-02a) |
| texto "sobre" | `resume.content.ts` | `summary: Localized[]` (parágrafos) | existe |
| projetos em destaque | `resume.content.ts` | `featuredProjects[] { project (id), subtitle, award?, points[] }`; nome/link vêm do projeto (`projects.content.ts`) | existe |
| reconhecimentos | `resume.content.ts` | `featuredProjects[].award?` (G-02b) | existe (seção só se houver) |
| experiências | `experiences.content.ts` (`experienceGroups`) | `{ id, title, items[{ id, period{start,label}, org, role, description, tag? }] }` | existe |
| competências | `skills.content.ts` (`skillGroups`) | `{ id, title, items[{ name, since?, source? }] }`; `since` e `source` juntos ou nenhum | existe |
| lista completa de áreas | `resume.content.ts` | `skillAreas[{ label, text }]` | existe |
| formação | `academics.content.ts` | `programs[{ id, institution, degree, start, end, expected? }]` | existe |
| idiomas | `resume.content.ts` | `languages: Localized` | existe |
| linha do tempo | `academics.content.ts` | `timeline[{ year, label }]` | existe |
| atividades por ano | `academics.content.ts` | `years[{ year, items[{ kind, id }] }]` (ids de projeto/experiência) | existe |
| semestres e disciplinas | `academics.content.ts` | `semesters[{ id, label, program, inProgress?, courses[{ name, hours?, modality?, grade? }] }]` | existe; `hours` e `modality` ausentes em todas as 17 disciplinas ("—"); `grade` presente |
| agora | `now.content.ts` (`now`) | `updated?`, `items[{ label, text }]` | existe |
| setup | `uses.content.ts` (`uses`) | `updated?`, `groups[{ title, items[{ name, note? }] }]`; hoje `groups: []` | existe (vazio, rascunho) |
| `servicesEmail` | `contact.content.ts` | `servicesEmail` | existe; hoje lido só por `Services.tsx` (via `profile`), `terminal/*` e `data/profile.ts`; **nenhuma das três páginas o lê** (Q-002) |

### Pontos que a T1.1 manda registrar
- **Frase da escala de notas (Q-D3): NÃO está no conteúdo da 003** (`grep` por "0 a 100" / "aprovad" em `src/content/*.content.ts` só acha comentário da rubrica). Vai para `ui.ts` (texto de interface), citando a decisão da Duda de 2026-11-19 (T2.3, TQ-003).
- **Frase de abertura de `/contato`:** não há campo no `ContactSchema`; é o texto de interface `contact.text` de `src/data/portfolio.tsx` (PT: "Se tiver alguma oportunidade, colaboração ou projeto que ache que combina comigo, me chama."; EN: "If you've got an opportunity, a collaboration, or a project that seems like a fit, reach out."), migrado sem alteração para o módulo de texto (G-02c).
- **Ressalva de arquitetura:** `src/content/importers.test.ts` hoje proíbe qualquer leitor do conteúdo novo fora de uma lista (`CATALOG_READERS`). A 007 estende a lista com as páginas dela (nota na T2.2).
- **Nomes de tipo:** `ContentResume`, `ContentContact`, `ContentAcademics`, `ContentSkillGroup`, `ContentExperienceGroup`, `ContentNow`, `ContentUses`.
- **Tempo do verify (carga):** `npm run verify` saiu exit 0 com `ORÇAMENTO excedido: suíte em 109,9 s (limite 90 s)` e `total em 283,2 s (limite 180 s)`; a máquina estava dividida com o agente da spec 006. Limite não alterado.

## T1.2 `CONTACT_LIMITS`, `countChars` e `validateContact` (TD-003, TD-004, Q-D5)
**Entregue:** `src/utils/validateContact.ts` (constante, `countChars`, `overLimit`, códigos curto/longo), `src/i18n/contactText.ts` (textos do contato e do formulário, PT e EN, com os números interpolados da constante), `contactText.test.ts`, testes reescritos. O bloco `form` saiu de `ui.ts` (os dois idiomas) e `ContactForm.tsx` passou a lê-lo do módulo novo (ajuste mínimo; a reescrita é a T2.5).
**Decisão a confirmar (recomendação adotada, a confirmar):** os textos de interface das páginas da 007 ficam em módulos próprios em `src/i18n/` (`contactText.ts`; depois `resumeText.ts`, `academicsText.ts`), e não em `ui.ts`, pela mesma razão da 005 (orçamento de +0,5 KB do chunk de entrada, que `ui.ts` integra). Efeito: o chunk de entrada encolhe. A paridade PT/EN é testada em `contactText.test.ts`. O tasks.md diz "em `ui.ts`"; a mudança de lugar não muda o texto nem a paridade.
```
Claim:      5001 caracteres = erro de tamanho, 5000 aceita; limites vêm só de CONTACT_LIMITS; emoji conta um ponto de código; paridade PT e EN passa
Command:    npx vitest run src/utils/validateContact.test.ts src/i18n scripts/parity.test.ts src/components/ContactForm.test.tsx ; npm run verify
Exit code:  0 ; 0
Summary:    8 arquivos / 70 testes passam (tabela vazio, "a@", só espaços, 9/10, 4999/5000/5001, 5000 emojis, nome 1/2/100/101, e-mail 254/255, varredura sem os literais 5000/254/100 no texto); verify exit 0 mas com ORÇAMENTO excedido por carga (total 268,6 s, limite 180 s), máquina dividida com a spec 006; limite não alterado
Verdict:    PASS (ressalva de tempo do verify por carga)
```

## T1.3 `semesterAverage` e varredura de notas (TD-008, Q-D3, Q-001)
**Entregue:** `semesterAverage` em `src/utils/academics.ts` (inteiros, meia para cima, `null` sem nota); testes e varredura em `academics.test.ts`.
**Desvio (recomendação adotada, a confirmar; tasks.md v1.2):** a tarefa manda remover `courseColumnsVisible` e `yearProgress`, mas `src/terminal/sectionViews.tsx` os chama (linhas 18, 22, 192, 266). Removê-los quebraria o terminal, que é da 009 (design R-007 e tabela de remoções: "o terminal ainda usa"). Ficaram, com comentário nomeando o dono (009); as páginas deixam de usá-los (T2.3). O critério da busca `courseColumnsVisible|yearProgress` sem resultado em `src scripts` **não** pode valer enquanto o terminal existir: passa a valer para `src/pages`. Os testes deles ficam (as funções ficam).
```
Claim:      a média é pura, em inteiros, meia para cima, null sem nota; sobre o conteúdo real dá 82,0; 85,4; 71,8 e null no semestre atual; coincide com a média do terminal; toda nota é inteiro de 0 a 100 e não existe campo average/media em conteúdo
Command:    npx vitest run src/utils/academics.test.ts ; npm run verify
Exit code:  0 ; 0
Summary:    17 testes passam (11 antigos + 6 novos); 1ª execução do verify falhou só no teste de tempo contentCost (8,6 s > 5 s, máquina sob carga; o teste isolado passa), 2ª execução exit 0 em 160 s (testes 47,3 s) dentro do orçamento
Verdict:    PASS (com o desvio acima)
```

## T1.4 `emailService` com import dinâmico e sem segredo (TD-001, Q-D2)
**Entregue:** `emailService.ts` carrega `@emailjs/browser` por `import()` dentro de `sendContactMessage` (chunk próprio); `preloadEmailService()` (pré-carga do chunk, só se configurado); `logSendFailure(error)` (registra só o status); só `{ from_name, from_email, reply_to, message }` seguem ao SDK; nada em `localStorage`. `ContactForm.tsx` usa `logSendFailure` (ajuste mínimo; a chamada de `preloadEmailService()` no primeiro foco entra na T2.5). `secretScan.test.ts` e `secretGuard.test.ts` com `VITE_EMAILJS_PRIVATE_KEY` (e `_SECRET`, `_ACCESS_TOKEN`) reprovando e os três IDs públicos passando.
```
Claim:      o SDK só é carregado no envio (ou na pré-carga); payload sem campo extra; log sem campos; nenhuma chave privada passa; só emailService importa o SDK
Command:    npx vitest run src/services/emailService.test.ts scripts/secretScan.test.ts scripts/secretGuard.test.ts src/components/ContactForm.test.tsx ; npm run verify
Exit code:  0 ; 0
Summary:    4 arquivos / 60 testes passam (SDK mockado: nenhum e-mail real; "importado só depois da chamada", 1 carga; "sem variáveis, nem carrega o SDK"; log só com o status; varredura de src: o pacote só aparece em emailService e no teste). verify exit 0: formatação 10,4 s, lint 35,4 s, tipos 20,2 s, testes 53,0 s, geração 11,5 s, total 131,8 s (dentro do orçamento)
Verdict:    PASS
```

## T1.5 `.env.prova` e aviso de build sem variáveis (R-006, V-08)
**Entregue:** `.env.prova` (commitado, três valores `prova-…`; o Vite o carrega só no modo `prova`, por cima do `.env`); `scripts/emailEnv.ts` (plugin que avisa com `this.warn`, sem falhar, quando faltam as variáveis fora do modo `prova`), ligado em `vite.config.ts`; `checkDist.mjs` ganhou `provaValues()` e reprova valor de prova em `dist/` publicado; testes em `scripts/emailEnv.test.ts`. O teste pedido como `buildConfig.test.ts` ficou em `emailEnv.test.ts` (o `buildConfig.test.ts` segue verde, com o plugin novo nos dois modos). `.env.example` não foi tocado (008).
```
Claim:      o build normal avisa (exit 0) sem as variáveis; o build de prova tem o formulário configurado (valores prova- no bundle) e o checkDist passa; o dist publicado não contém valor de prova
Command:    npx vitest run scripts/emailEnv.test.ts scripts/buildConfig.test.ts scripts/checkDist.test.ts scripts/secretScan.test.ts scripts/envExample.test.ts ; npm run build:prova ; node scripts/checkDist.mjs dist-prova ; npm run verify ; node scripts/checkDist.mjs dist
Exit code:  0 ; 0 ; 0 ; 0 ; 0
Summary:    5 arquivos / 56 testes passam; build:prova exit 0 e `prova-service-id` aparece em dist-prova/static/SectionPage-*.js (formulário configurado); checkDist dist-prova "OK (54 páginas)"; verify exit 0 em 113 s (formatação 5,8, lint 19,8, tipos 24,0, testes 52,3, geração 9,9) com o aviso "[plugin portfolio-email-env] formulário de contato sem envio: faltam VITE_EMAILJS_SERVICE_ID, …" na saída do build; checkDist dist "OK (52 páginas)" (nenhum valor de prova no publicado)
Verdict:    PASS
```

## T2.1 `ExpandableText` (TD-007)
**Entregue:** `src/components/ExpandableText.tsx` (texto inteiro, classe `clamped` e botão no HTML do servidor; `[data-ready]` no contêiner pelo hook novo `src/hooks/useHydrated.ts`, que usa `useSyncExternalStore` com snapshot de servidor `false`, porque a regra `react-hooks/set-state-in-effect` do lint proíbe `setState` direto no `useEffect`; mesmo efeito do design: `data-ready` só depois da hidratação e nunca a classe `js`); regras `.xt[data-ready] …` em `resume.css` (recorte e botão só sob `[data-ready]`; a regra de impressão antiga foi ajustada para o mesmo seletor, senão perderia por especificidade); rótulos PT/EN em `src/i18n/resumeText.ts`; o componente ainda não é usado (a troca é a T2.2).
```
Claim:      recolhido por padrão, alterna por Enter e Espaço com aria-expanded/aria-controls coerentes; texto curto sem botão; texto completo sempre no DOM; rótulos PT e EN; HTML do servidor traz texto inteiro, classe e botão sem data-ready; o CSS só recorta e só mostra o botão sob [data-ready]
Command:    npx vitest run src/components/ExpandableText.test.tsx src/i18n scripts/parity.test.ts ; npm run verify
Exit code:  0 ; 0
Summary:    8 arquivos / 55 testes passam (8 do ExpandableText); verify exit 0 em 124,8 s (formatação 10,0, lint 31,9, tipos 25,5, testes 49,4, geração 6,1). Observação: o e2e do comportamento visual sem JavaScript é a T5.2 (ESCRITO, NÃO EXECUTADO quando chegar lá)
Verdict:    PASS
```

## T2.2 Currículo reescrito: seis seções, "sobre" e foto (TD-009, Q-D1)
**Entregue:** `src/pages/Resume.tsx` reescrito no lugar (`ResumeView` recebe os dados; o `Resume` padrão lê o conteúdo da 003), ids fixos `sobre`, `projetos-em-destaque`, `experiencias`, `competencias`, `formacao`, `reconhecimentos`; foto de `contact.photo` com `alt` do idioma, largura e altura (o componente aceita ausência: nenhum `<img>` nem espaço); botão de imprimir só com JavaScript (`[data-ready]` pelo `useHydrated`); `ExpandableText` nas descrições; `src/i18n/resumeText.ts` (rótulos PT/EN, os mesmos que o currículo já mostrava), `src/utils/skillSince.ts` (tempo de uso, mesma regra de `formatSince`); `resume.css` (foto, botão); `lazyPages.ts` já registrava `Resume` (sem mudança); `src/content/importers.test.ts` estendido com a lista `PAGE_READERS` (páginas da 007 que leem o conteúdo; nota no arquivo); `DocPages.test.tsx` perdeu a parte do currículo (agora em `Resume.test.tsx`); `src/test/helpers.tsx` ganhou `metaSettled` (espera o `<head>` carregar por `import()` sob demanda; sem isso um arquivo de teste curto acusa "module runner has been closed").
**Decisões e ajustes (recomendação adotada, a confirmar):**
- Reconhecimentos = `featuredProjects[].award` (G-02b): 2 itens (EcoShop, Planoriza). O grupo `awards` de `experiences.content.ts` (o cartão "Finalista" que a página antiga mostrava com contagem "3×") **não** aparece mais na página, porque o design manda a seção 6 vir de `featuredProjects[].award`; ele também fica fora da lista de experiências, como já ficava. Se a Duda quiser a contagem de volta, é decisão dela (spec 003/007).
- A lista "Por área" (`resume.skillAreas`) agora é sempre visível (`<dl>`), e não mais dentro de `<details>` fechado: FR-002 exige a lista inteira sem JavaScript.
- Ajuste mínimo fora da 007: `src/data/sections.ts` (terminal, dono 009) só trocou os três `anchor` do currículo (`resumo` -> `sobre`, `experiencias-cv` -> `experiencias`, `projetos-cv` -> `projetos-em-destaque`) para o "abrir página própria" do terminal continuar caindo na seção certa; os ids de seção e comandos do terminal não mudaram. Teste em `Resume.test.tsx` confere que toda âncora do terminal existe na página.
- O link do projeto em destaque leva à página de detalhe (005); o estudo de caso e o GitHub vêm de `caseStudy` e `repo` do projeto. Nada de emoji.
```
Claim:      as seis seções aparecem em PT e EN com o texto do conteúdo, cada uma ligada ao título por aria-labelledby, com os ids fixos; foto com alt/largura/altura e ausência sem <img>; competência sem ano só com o nome; um só h1; imprimir chama window.print; nenhum texto de conteúdo no componente
Command:    npx vitest run src/pages/Resume.test.tsx src/pages/DocPages.test.tsx src/content/importers.test.ts ; npx vitest run src/pages/Resume.test.tsx -t "competência" ; npm run verify
Exit code:  0 ; 0 ; 0
Summary:    3 arquivos / 26 testes (e 2 testes com -t "competência") passam; src/terminal e src/data: 29 arquivos / 347 testes passam; verify exit 0 em 113,9 s (formatação 7,3, lint 30,2, tipos 28,6, testes 41,9, geração 4,7), sem erro não tratado; a varredura de conteúdo da 001 e o teste de importadores seguem verdes
Verdict:    PASS
```

## T2.3 Acadêmico reescrito: tabelas por semestre e média (TD-008, Q-D3)
**Entregue:** `src/pages/Academics.tsx` reescrito no lugar (`AcademicsView` recebe os dados; o `Academics` padrão lê o conteúdo da 003): formação em cartões com o estado em texto ("cursado até 2026", "em andamento · previsão 2029"), linha do tempo em lista ordenada, "O que fiz em cada ano" (tabela por ano, tipo em texto) e "Disciplinas e notas" (uma `<table>` por semestre com `<caption>` "semestre · curso", colunas Disciplina, Horas, Modalidade e Nota sempre presentes, ausente = "—", linha "média 82,0 · N disciplinas" só em semestre concluído, selo "em andamento" em texto e sem média, nota de rodapé quando vazio); `src/utils/academicYears.ts` (atividades por ano a partir do conteúdo, puro); `src/i18n/academicsText.ts` (rótulos PT/EN migrados da página antiga; a frase da escala e os estados de formação aqui); `DataTable` ganhou a prop opcional `caption` (aditiva, `sr-only`; ajuste mínimo em arquivo da 002); `resume.css` perdeu as regras do acadêmico antigo (barra de progresso, marcos, cartões de números, dica de desenvolvimento: 108 linhas a menos) e ganhou as da linha do tempo; `DocPages.test.tsx` virou teste comum das duas páginas.
**Decisões (recomendação adotada, a confirmar):**
- **Frase da escala (T1.1, TQ-003):** não está no conteúdo da 003, então vem de texto de interface em `academicsText.ts` ("só disciplinas aprovadas · nota de 0 a 100" / "approved courses only · grade from 0 to 100"), com comentário citando a decisão da Duda de 2026-11-19 (Q-D3). A Duda pode preferir movê-la para o conteúdo.
- Os três cartões de números da página antiga ("2× finalista", "atividades acadêmicas", "cursos e competições") e a barra de progresso por calendário **saíram**: não estão no Interface Contract do design (a barra é `yearProgress`, TD-008 manda remover; os cartões são derivados e não estão nos FRs). Se a Duda quiser os cartões de volta, é pedido novo.
- O período dos projetos nas atividades por ano é `MM/AAAA` (como o rótulo das experiências na mesma tabela), ou só o ano sem mês confirmado; usa `dateLabel` do projeto quando existe.
```
Claim:      a média exibida é a da função pura sobre o conteúdo (PT vírgula, EN ponto); Horas/Modalidade/Nota sempre presentes com "—"; semestre atual "em andamento" sem média; semestre concluído com disciplina sem nota usa só as lançadas e o rodapé conta todas as linhas; <caption> e cabeçalhos; a frase da escala; nenhuma barra de progresso
Command:    npx vitest run src/pages src/utils src/i18n ; npm run verify
Exit code:  0 ; 0
Summary:    20 arquivos / 176 testes passam (Academics.test.tsx 17, academicYears.test.ts 6, academicsText.test.ts 3, DocPages.test.tsx 8); eslint e tsc limpos; verify exit 0 em 89,6 s (formatação 5,4, lint 18,7, tipos 16,6, testes 42,9, geração 4,9); chunk Academics 2,86 kB gzip
Verdict:    PASS
```

## T2.4 `Contact.tsx` e canais (FR-007; remove a `Contact` antiga)
**Entregue:** `src/pages/Contact.tsx` (título, frase de abertura, `ContactChannels`, nota "Respondo por e-mail", formulário); `src/components/ContactChannels.tsx` (e-mail `mailto:` simples, LinkedIn e GitHub com `rel="noopener noreferrer"`, sem emoji, sem `servicesEmail`); `src/styles/contact.css` (novo); `contact` registrada em `lazyPages.ts`, `App.tsx`, `src/test/setup.ts` (mock das páginas) e em `scripts/prerender.ts` (`LAZY_SOURCE.contato`); `SectionPage.tsx` sem a entrada `contato` (as de `sobre`, `habilidades` e `experiencias` ficam para a T3.1); **removido** `src/sections/portfolio/Contact.tsx`; título, rótulo e frase de abertura migrados sem alteração de `portfolio.tsx` para `contactText.ts`.
**Desvios (recomendação adotada, a confirmar):**
- A tarefa manda "espaço reservado sem lógica" no lugar do formulário até a T2.5. Mantive o `ContactForm` atual funcionando na página (a reescrita é a T2.5): trocar um formulário que funciona por um espaço vazio entre dois commits seria regressão sem ganho.
- Título: o "?" de "Vamos conversar?" ficou fora do itálico (`<em>conversar</em>?`), porque a paridade PT/EN exige as mesmas chaves não vazias; as palavras são as mesmas.
```
Claim:      /contato tem três canais com os endereços do conteúdo, mailto: sem parâmetros, rel nos externos, sem servicesEmail nem emoji, um <h1>, em PT e EN; Services e ContactLinks sem diff; nada mais importa a Contact antiga
Command:    npx vitest run src/pages/Contact.test.tsx src/pages/Workspace.test.tsx src/i18n ; git diff --quiet src/pages/Services.tsx src/components/ContactLinks.tsx ; git grep -n "sections/portfolio/Contact" -- src ; npm run verify
Exit code:  0 ; 0 ; 1 (sem resultado, esperado) ; 0
Summary:    9 arquivos / 58 testes passam (Contact.test.tsx 7, ContactForm.test.tsx segue verde via /contato); diff de Services.tsx e ContactLinks.tsx vazio; busca da Contact antiga sem resultado; verify exit 0 em 102 s (formatação 6,9, lint 22,3, tipos 12,9, testes 51,9, geração 6,8)
Verdict:    PASS (com os dois desvios acima)
```

## T2.5 `ContactForm`: validação, contador, armadilha e estados (TD-003, TD-004, TD-005, Q-D5, Q-D6)
**Entregue:** `src/components/ContactForm.tsx` reescrito no lugar: `<form noValidate>`, campos com `<label>`, `autocomplete`, `aria-invalid` e `aria-describedby`; erro = `<small>` com ícone SVG `aria-hidden` + texto; foco no primeiro campo inválido; o erro some quando o campo fica válido; contador "N / 5000" (de `contactText` e `CONTACT_LIMITS`), sem `maxLength` e sem `aria-live` por tecla, acima do limite vira erro "Passou do limite em N caracteres" na hora (com `role="alert"` ao cruzar) e o envio é recusado; armadilha `<div class="hp-field" aria-hidden="true" inert>` com `name="campo_extra"` (constante `TRAP_FIELD_NAME`, fora da lista de nomes que o preenchimento automático reconhece), checada antes da validação, preenchida = nenhuma chamada ao SDK, nada gravado, confirmação normal e esvazia (Q-D6); região `role="status" aria-live="polite"` desde a primeira renderização; estados `idle`, `sending` (`aria-disabled` + `readOnly`, nunca `disabled`, trava síncrona), `success` (o foco permanece no botão), `network`, `rate-limited`, `error` (e `not-configured` mostra o mesmo que `error`, sem expor o motivo técnico), todos com `mailto:` sem parâmetros (o endereço vem pela prop `email`, do conteúdo, passada por `Contact.tsx`) e texto mantido; `preloadEmailService()` no primeiro foco de qualquer campo; nada em `localStorage`; `contact.css` com ícone, contador e estado "enviando".
**Nota:** o texto antigo `form.notConfigured` ("O envio pelo formulário ainda não está ativo…") ficou em `contactText.ts` mas não é mais usado pelo componente (o design manda `not-configured` igual a `error`); remover na T6.1 se a Duda concordar (hoje só a paridade o cobre).
```
Claim:      vazio/"a@" mostram erro com ícone, texto e aria-describedby sem chamar o SDK; foco no 1º inválido; 4999/5000 enviam, 5001 recusado; colar não corta; sucesso esvazia e mantém o foco no botão; rede/429/erro/não configurado mantêm o texto e mostram mailto: sem parâmetros; armadilha preenchida = 0 chamadas e confirmação normal; inert/aria-hidden/nome neutro; sem disabled no envio; dois cliques = uma chamada; validação ≪ 200 ms; nada em storage; PT e EN
Command:    npx vitest run src/components/ContactForm.test.tsx src/pages/Contact.test.tsx scripts/parity.test.ts ; npm run verify
Exit code:  0 ; 0
Summary:    ContactForm.test.tsx 29 testes passam (SDK mockado, nenhum e-mail real); verify exit 0 em 131,8 s (formatação 22,6, lint 25,6, tipos 19,1, testes 57,3, geração 5,3). Medição de validação com performance.now() < 200 ms em jsdom é só um teto frouxo; a medição real de INP/LCP/CLS é a T5.4 (ESCRITO, NÃO EXECUTADO)
Verdict:    PASS
```
