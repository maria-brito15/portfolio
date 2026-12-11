# 017 Atualização do currículo (dezembro de 2026) — Design
**Versão:** 1.0 · **Data:** 2026-12-11 · Aprovado por delegação da Duda (2026-12-11), ver `requirements.md`, "Autorização".

## Requirements Mapping
| FR | Onde | TD / D |
| --- | --- | --- |
| FR-001 | `contact.content.ts`, `src/data/profile.ts`, `README.md`, comentário de `resume.content.ts` | D-001 |
| FR-002, FR-003 | `academics.content.ts`, `Academics.tsx`, `ui.ts` (`closedSemesterNoCourses`) | D-002, TD-003 |
| FR-004, FR-005 | `skills.content.ts`, `schema/skills.ts`, consumidores do nome | TD-002, D-003 |
| FR-006, FR-007 | `schema/project.ts`, `catalog/*`, `ProjectCard`, `ProjectDetail`, `FeaturedProjects`, `terminal/sources.ts`, `utils/academics.ts`, `catalogText.ts` | TD-001 |
| FR-008 | `projects.content.ts`, `projectCatalog.content.ts` | D-004, D-005 |
| FR-009 | `projects.content.ts` (Planoriza) | D-006 |
| FR-010 | `resume.content.ts` | D-007 |
| FR-011 | comentários "a revisar" e `evidence.md` | D-008 |

## TD-001 Projeto sem data (FR-006, FR-007)
- `ContentProject.start?: ContentDate`. Regra nova no schema: sem `start`, `dateLabel` e `versions` são erro ("sem data de início").
- `catalog/order.ts`: `Dated.start?`; `groupByYear` devolve `year: number | null`; o grupo `null` vem por último, na ordem do conteúdo, com `indeterminate = itens > 1`. `dateText` devolve `string | undefined` (sem `start` e sem rótulo: ausente).
- `catalog/filters.ts`: os anos saem só de projetos com `start`; com filtro de ano ativo, projeto sem data não passa.
- `Projects.tsx`: o grupo sem data tem título `text.undated` e id `ano-sem-data`; a nota usa `text.orderUndeterminedUndated`.
- `ProjectCard`: sem data, sem `data-ano` (o filtro por CSS do boot já esconde quem não tem o atributo) e sem a linha de data. `ProjectDetail`: sem data, o título não traz ano e a ficha não traz "Período". `FeaturedProjects`: sem data, não mostra a data.
- Terminal (`projectLines`): sem data vai por último e mostra `sem data` / `undated` (texto em `catalogText`).
- `utils/academics.ts`: um projeto sem data referenciado na lista "por ano" é descartado (a lista "por ano" exige data; hoje nenhum projeto sem data é referenciado).

## TD-002 Nome de competência bilíngue (FR-005)
`ContentSkill.name: string | Localized`. Texto (string) continua sendo nome próprio; objeto `{ pt, en }` é para nome descritivo. Função `skillName(skill, lang)` em `src/content/pick.ts` (ou junto do schema) resolve o nome; a unicidade no grupo usa o nome em PT. Consumidores (`Resume.tsx`, `InfoPages.tsx`, `InfoBodies.tsx`, `paletteItems.ts`) passam a usar a função.

## TD-003 Semestre concluído sem disciplinas (FR-003)
`Academics.tsx`: o texto de tabela vazia é `a.emptySemester` quando `inProgress`, e `a.closedSemesterNoCourses` ("Disciplinas e notas deste semestre ainda não publicadas." / "Courses and grades for this semester not published yet.") quando concluído. Sem média.

## Decisões por falta de informação
- **D-001 LinkedIn.** Troca em `contact.content.ts` (fonte do site), `src/data/profile.ts` (ainda lido por Serviços, `ContactLinks`, `GithubStats` e a mensagem do console) e `README.md`. `docs/site-original/` não muda: é a cópia arquivada do site antigo.
- **D-002 Semestres.** 02/2026 passa a concluído, sem disciplinas (não informadas). 01/2027 entra em andamento, `program: 'es'`, sem disciplinas. A linha do tempo de 2026 vira "Ciência da Computação até 2026/1 · Engenharia de Software desde 2026/2".
  - **Nota da spec 018 (2026-12-11):** a Duda informou as disciplinas e notas de 02/2026; a 018 as preenche. O resto desta decisão continua valendo.
- **D-003 C e C++.** O schema aceita itens separados: "C/C++" vira "C" e "C++", sem `since`/`source` (o item antigo também não tinha). "Programação em C/C++ para microcontroladores" usa o nome bilíngue (TD-002); os outros três itens do grupo são nomes próprios.
- **D-004 Datas dos projetos novos.** O Jogo da Memória é o trabalho final de "Laboratório de Introdução à Programação"; o conteúdo acadêmico tem "Laboratório de Iniciação à Programação" no semestre 01/2025 (programa `cc`), que é a mesma disciplina com o nome escrito de outro jeito. **Decisão:** `start: { year: 2025 }`, só o ano, sem mês e sem `dateLabel`. **A Duda deve conferir** se é a mesma disciplina e qual é o nome certo. Os outros três (Gerenciamento de Pessoas, Conta Bancária, ChatApp) não têm disciplina nem data no repositório: ficam **sem data** (TD-001).
- **D-005 Projetos novos: campos.** Sem `repo` (não informado), sem `images`, sem `badge`. Stack só com nome próprio de tecnologia: Jogo da Memória = Arduino, C/C++, MIT App Inventor, Bluetooth; Pessoas = C++, STL; Conta Bancária = C++; ChatApp = Java. Conceitos (POO, sockets TCP, threads, padrões) ficam na descrição e nos destaques. "Em equipe" fica na descrição do Jogo da Memória; o campo `team` do catálogo continua ausente (o tamanho da equipe e o papel dela não foram informados). Ids: `jogo-da-memoria`, `gerenciamento-de-pessoas`, `conta-bancaria`, `chatapp`. Entram no fim do conteúdo, depois de `expense-receipt`.
- **D-006 Planoriza.** Descrição atual mantida. Bootstrap entra na stack (`bootstrap`). Descrição alternativa da Duda, para ela escolher depois: "app web para estudantes, com prioridades, modo foco, metas diárias e gamificação, feito em HTML, CSS, Bootstrap e JavaScript para o Trabalho Interdisciplinar 'Dificuldade na Organização do Tempo'".
- **D-007 Resumo do currículo.** O 1º parágrafo ganha a formação ("4 períodos concluídos: 3 em Ciência da Computação e 1 em Engenharia de Software"); o 2º ganha uma frase sobre a base em C, C++ e C# e em sistemas embarcados, com experiência prática em Arduino. Os dois idiomas desses trechos são texto do Claude a partir da instrução da Duda: os dois ficam "a revisar". Área nova "Sistemas embarcados": "Arduino, C/C++.". Sem telefone.
- **D-008 Tradução.** A Duda escreveu em PT: o PT dos projetos novos segue o texto dela, e o EN é tradução do Claude, marcada "a revisar" no comentário de cada bloco e listada no `evidence.md`.
