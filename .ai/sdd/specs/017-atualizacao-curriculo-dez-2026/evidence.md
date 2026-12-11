# 017 Atualização do currículo (dezembro de 2026), Evidência

Todas as verificações rodaram em 2026-12-11, na árvore de trabalho (sem commit).

## Bloqueio do ambiente (não é desta spec)
`.github/modernize/.runtime/agent-hooks/guardModernizeDelegation.mjs` é um arquivo **fora do git** (ignorado por um `.gitignore` local da pasta, criado em 2026-12-10 21:48, antes desta sessão). Ele falha no `prettier --check .` e no `eslint .`, então `npm run lint` e `npm run verify` saem com código 1 na árvore real **antes de chegar ao código**. O arquivo não foi tocado. Para ter a evidência das 5 etapas, o `verify` rodou numa cópia da árvore de trabalho (com `.git`, sem essa pasta). A Duda decide se apaga a pasta ou se a põe no `.prettierignore` e nos ignores do ESLint.

## T1 LinkedIn (FR-001)
- Claim: `contact.content.ts`, `src/data/profile.ts` e `README.md` usam `https://www.linkedin.com/in/maria-eduarda-p-brito-a18064358/`. `ContactChannels` mostra o endereço sem `www.` e sem a barra final (igual ao terminal). `docs/site-original/` não muda (arquivo histórico).
- Command: `grep -rn "maria-eduarda-brito-a18064358" --exclude-dir=node_modules --exclude-dir=docs --exclude-dir=.ai --exclude-dir=.git --exclude-dir='dist*' .`
- Exit code: 1 (nenhuma ocorrência)
- Summary: no build, `contato.html`, `en/contact.html` e `curriculo.html` trazem o endereço novo.
- Verdict: PASS

## T2 Formação e semestres (FR-002, FR-003)
- Claim: `cc` termina em 2026; a linha do tempo de 2026 diz "Ciência da Computação até 2026/1 · Engenharia de Software desde 2026/2"; 02/2026 concluído, sem disciplinas; 01/2027 em andamento. Semestre concluído sem disciplinas mostra "Disciplinas e notas deste semestre ainda não publicadas." / "Courses and grades for this semester not published yet.".
- Command: `npx vitest run src/pages/Academics.test.tsx src/utils src/content src/pages/DocPages.test.tsx src/terminal`
- Exit code: 0
- Summary: teste novo em `Academics.test.tsx` (texto próprio, sem selo, sem média). Ajustados ao dado novo: `programDone(2026)`; "semestre concluído" nos testes de média passa a exigir disciplinas; `DocPages.test.tsx` conta 5 tabelas com 01/2027 primeiro.
- Verdict: PASS

## T3 Competências (FR-004, FR-005)
- Claim: C, C++ e C# em Linguagens ("C/C++" separado); grupo `embedded`. `ContentSkill.name` aceita `{ pt, en }`; `skillName` (em `pick.ts`, sem zod) resolve o idioma; a unicidade usa o PT.
- Command: `npx vitest run src/content src/pages/Resume.test.tsx`
- Exit code: 0
- Summary: testes novos: schema (`{ pt, en }` vale, sem EN falha, repetido pelo PT falha) e currículo (o nome bilíngue aparece só no idioma da página, PT e EN).
- Verdict: PASS

## T4 Projeto sem data (FR-006, FR-007)
- Claim: `start` opcional; sem `start`, `dateLabel` e `versions` são erro. Grupo "Sem data" / "Undated" no fim do catálogo, sem `data-ano`, fora do filtro de ano; o detalhe não mostra o período; o terminal mostra "sem data" / "undated".
- Command: `npx vitest run src/catalog src/content/schema`; `npm run typecheck`
- Exit code: 0; 0
- Summary: testes novos em `project.test.ts`, `order.test.ts` e `filters.test.ts`. Ajustados ao tipo opcional: `filters.test.ts`, `homeData.test.ts`, `ProjectDetail.test.tsx`, `Projects.test.tsx` e `equivalence.test.ts` (sem data = texto "sem data").
- Verdict: PASS

## T5 Projetos novos e Planoriza (FR-008, FR-009)
- Claim: `jogo-da-memoria` (2025), `gerenciamento-de-pessoas`, `conta-bancaria` e `chatapp` (sem data), sem `repo`, com entrada vazia no catálogo. Planoriza com Bootstrap.
- Command: `npm run content:check`
- Exit code: 0
- Summary: 556 testes. `catalog.content.test.ts` (lista de ids publicados, TD-004 da 005) recebeu os 4 ids novos, de propósito.
- Verdict: PASS

## T6 Currículo (FR-010)
- Claim: C# em "Linguagens de programação"; área "Sistemas embarcados" (Arduino, C/C++); resumo com os 4 períodos e a base em C, C++, C# e sistemas embarcados com Arduino. Sem telefone.
- Command: `npx vitest run src/pages/Resume.test.tsx src/terminal src/content`
- Exit code: 0
- Summary: 716 testes.
- Verdict: PASS

## T7 Fechamento
| Comando | Onde | Exit | Resumo |
| --- | --- | --- | --- |
| `npm run content:check` | árvore real | 0 | 37 arquivos, 556 testes |
| `npm run typecheck` | árvore real | 0 | sem erro |
| `npm run lint` | árvore real | 1 | 4 erros, todos no arquivo fora do git (ver "Bloqueio") |
| `npx eslint . --max-warnings 0 --ignore-pattern ".github/modernize/**"` | árvore real | 0 | zero avisos no repositório |
| `npm test` | árvore real | 0 | 175 arquivos, 2 163 testes |
| `npm run verify` | árvore real | 1 | parou na etapa 1 (prettier) pelo mesmo arquivo |
| `npm run verify` | cópia sem `.github/modernize/.runtime` | 0 | 5/5 etapas OK em 34,2 s (orçamento 180 s) |
| `npm run build:prova` + `measureBundle` | cópia | 0 | entrada 99,9 KB (era 99,8; limite 100); catálogo 117,2 KB (era 115,6; limite 120); terminal 4 592 B |
| `checkDist dist-prova` | cópia | 0 | 70 páginas, entre elas as dos 4 projetos novos em PT e EN |

Conferido no `dist` da cópia: sitemap com `/projetos/jogo-da-memoria`, `/gerenciamento-de-pessoas`, `/conta-bancaria` e `/chatapp`; grupo `ano-sem-data` em `projetos.html` ("Sem data") e `en/projects.html` ("Undated"); 13 cartões com `data-ano` e 3 sem; texto do semestre concluído sem disciplinas nos dois idiomas; C#, "Sistemas embarcados" / "Embedded systems" e o item bilíngue no idioma certo em `curriculo.html` e `en/resume.html`.

**Não verificado:** e2e do Playwright (`--project=shell`) e Lighthouse. A execução do Playwright foi negada pelo controle de permissões desta sessão; o Lighthouse depende do mesmo servidor e navegador. Rodar com `npm run prova`.

**Atenção à margem:** a entrada está a 0,1 KB do limite de 100 KB (o aumento desta spec foi 0,1 KB, de dois textos em `ui.ts`).

## Para revisão da Duda
O EN abaixo é tradução do Claude a partir do PT dela; onde está marcado "os dois", o PT também foi escrito pelo Claude a partir da instrução.
- `src/content/projects.content.ts`: `name`, `description` e `highlights` em EN dos 4 projetos novos. "CPF (Brazilian taxpayer ID)" acrescenta uma explicação no EN.
- `src/content/skills.content.ts`: "Embedded systems" e "C/C++ programming for microcontrollers".
- `src/content/academics.content.ts`: rótulo EN da linha do tempo de 2026.
- `src/content/resume.content.ts`: os dois idiomas do trecho novo do resumo (4 períodos; C, C++, C#, sistemas embarcados, Arduino); rótulo EN "Embedded Systems".
- `src/i18n/ui.ts` e `src/i18n/catalogText.ts`: textos de interface novos (semestre sem disciplinas publicadas, "sem data").

## Pendente da Duda
1. Jogo da Memória: o conteúdo acadêmico tem "Laboratório de **Iniciação** à Programação" (01/2025); a mensagem diz "**Introdução**". Confirmar o nome e se o ano 2025 está certo.
2. Datas e repositórios dos 4 projetos novos (3 estão sem data no catálogo).
3. Planoriza: escolher entre a descrição atual e a alternativa (design D-006).
4. Disciplinas e notas de 02/2026.
5. Equipe/papel no Jogo da Memória (só "em equipe" foi informado; está na descrição).
