# 011 Resume content update, Evidência

## T1.1 Schemas: `highlights` e `points` (2026-12-10)
- Claim: `ContentProject.highlights?` (RichText, lista não vazia) e `ContentExperience.points?` (lista não vazia), opcionais; o adaptador `projectView` repassa `highlights`.
- Command: `npx vitest run src/content`; `npx tsc --noEmit`
- Exit code: 0; 0
- Summary: teste novo em `schema/project.test.ts` (lista com rótulo passa; vazia e sem EN falham).
- Verdict: PASS

## T1.2 Exibição (2026-12-10)
- Claim: o detalhe mostra os destaques em lista dentro de "Sobre o projeto"; o currículo mostra os tópicos da experiência (`.xp-points`, também na impressão) e os pontos dos projetos em destaque com `**negrito**` como `<strong>` (componente `RichText`, extraído do `ProjectDetail`).
- Command: `npx vitest run src/pages`
- Exit code: 0
- Summary: teste novo em `ProjectDetail.test.tsx` (cada projeto com destaques mostra a lista inteira); `Resume.test.tsx` compara pelo texto sem marcação.
- Verdict: PASS

## T2.1 Projetos (2026-12-10)
- Claim: 6 projetos novos (juno, sammy, financeapp, tutoria, reciclaki, expense-receipt), no fim do conteúdo (os 6 ids antigos ficam na ordem). EcoShop: descrição, 7 destaques, versão v3, estado "In development". Portfolio: descrição e destaques do currículo, **sem** "215 tests across 20 test files" (número desatualizado). ShortURL: ano 2025 (era 2026), descrição e destaques. File Name Standardizer: descrição do currículo. Juno e Sammy: selo "WebTechFlow", estado no catálogo, sem `repo` (privados). Reciclaki e Expense Receipt sem stack (o currículo não lista). Testes que fixavam "6 projetos" passaram a ler a contagem do conteúdo.
- Command: `npm run content:check`; `npx vitest run`
- Exit code: 0; 0
- Summary: 554 testes de conteúdo; suíte 2 108 testes.
- Verdict: PASS

## T2.2 Experiências, competências, currículo e formação (2026-12-10)
- Claim: WebTech Network (07/2026 – atual, descrição e 4 tópicos); Monitoria (descrição); novas: Ciberconsciente (3 tópicos), Instrutora de Workshop de SDD, Workshops de 2025 (sem organização: o currículo não diz qual). Competências: +Vite, Bootstrap, Spark Framework, JWT · BCrypt, Supabase, JDBC, Flyway, Docker Compose, GitHub Container Registry, Testcontainers, Playwright e o grupo "Inteligência artificial" (Google Gemini API, Azure Custom Vision, Claude Code), todos sem `since`/`source`. Conceitos (arquitetura, requisitos, metodologias) ficam nas áreas do currículo, que são bilíngues (o nome da competência não é). Currículo: título, idiomas ("avançado"), perfil em 4 parágrafos, 9 áreas e 7 projetos em destaque (Juno, Sammy, EcoShop, FinanceApp, ShortURL, TutorIA, Portfolio) com os tópicos do currículo. Formação: Ciência da Computação termina em 2025.
- Command: `npm run content:check`; `npx vitest run`
- Exit code: 0; 0
- Summary: testes ajustados ao dado novo: `academics.test.ts` (a equivalência com o dado antigo ignora só o WebTech), `Academics.test.tsx` (2025), `DocPages.test.tsx` (07/2026 primeiro).
- Verdict: PASS

## T3.1 Fechamento (2026-12-10)
- Command: `npm run verify`; `npm run build:prova`; `measureBundle` (catálogo e detalhe, 120 000 B); `checkDist dist-prova`; `npx playwright test --project=shell`; `lighthouseRun --seo /projetos /en/projects /projetos/juno /en/projects/sammy /curriculo /en/resume`
- Exit code: 0; 0; 1 com 110 000 B → decisão da Duda (120 000 B, emenda no design da 005) → 0; 0; 0; 0
- Summary: verify OK em 50,2 s; catálogo 114,1 KB e detalhe 113,5 KB de JS gzip (limite 120 KB); `checkDist` 66 páginas; e2e 154 de 154; Lighthouse LCP 1,35 s, CLS 0, acessibilidade, boas práticas e SEO 1,0 nas 6 páginas.
- Verdict: PASS

## Para revisão da Duda: tudo em português nesta spec é tradução do Claude
O inglês é o texto do currículo, sem edição. Revisar o português de:
- `src/content/projects.content.ts`: `description` e `highlights` de juno, sammy, financeapp, tutoria, reciclaki, expense-receipt, ecoshop, portfolio, shorturl; `description` de file-name-standardizer; a versão `v3` do EcoShop (o ponto da v3 resume o último tópico do EcoShop).
- `src/content/projectCatalog.content.ts`: `status` de ecoshop, juno e sammy.
- `src/content/experiences.content.ts`: webtech, monitoria, ciberconsciente, workshop-sdd, workshops-2025.
- `src/content/resume.content.ts`: `headline`, `languages`, `summary`, `skillAreas`, `featuredProjects[].subtitle` e `award`.
- `src/content/skills.content.ts`: título do grupo "Inteligência artificial".

## Pendente da Duda
1. Endereço do LinkedIn (o currículo traz "[Add LinkedIn URL]"); o site não mostra LinkedIn até lá.
2. O currículo diz "215 tests across 20 test files" no Portfolio; a suíte hoje tem 2 108 testes em mais de 150 arquivos. O site omite o número.
3. Frases curtas, papel, equipe e notas dos 12 projetos (005, T3.1 a T3.3).
