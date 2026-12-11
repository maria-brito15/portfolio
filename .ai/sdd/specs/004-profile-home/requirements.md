# 004 Profile home, Requirements
**Status:** approved (delegação da Duda no chat, 2026-12-10: "work and finish every spec")   **Version:** 1.0   **Author:** Claude (rascunho para a Duda)   **Date:** 2026-11-22
**Origem:** PLAN (spec 004), `product.md`, tela **Mobile** do `design-reference` e as telas Projetos, Projeto e Pessoal. **A tela Home (Main) nunca foi enviada.** A Duda autorizou, em 2026-11-22, escrever esta spec sem ela: **toda a composição da home é decisão de design a validar** (D-001), não cópia de mockup.

## Overview
A home é a porta de entrada: um RH, professor ou entrevistador deve entender quem é a Duda e achar currículo, projetos e contato em 60 segundos e em até 2 cliques. Ela mostra um cabeçalho de perfil, quatro projetos em destaque, números calculados do conteúdo e a atividade recente. Engenharia vem primeiro; `/pessoal` nunca disputa a atenção (product.md).

## Goals
- Quem chega entende em uma tela quem é a Duda, o que ela constrói e como falar com ela.
- Currículo, projetos e contato alcançáveis a partir da home em ≤ 2 cliques (um clique para currículo e contato).
- Todo número e toda lista da home saem do conteúdo tipado (003, 001), nunca de texto fixo.
- A home funciona sem JavaScript e nos dois idiomas, nos dois temas.

## Non-Goals (v1)
- **Diário, listas, busca global, ano em revisão** (fora do MVP).
- **Foto, frase de apresentação e capas inventadas:** esse conteúdo é da Duda (Q-001, Q-002).
- **Carrossel, animação de entrada, efeito parallax ou vídeo.**
- **Feed ao vivo de filmes, livros ou músicas** (sem API, 008 D-001).
- **Chatbot, trilhas, personas** (fora do MVP).

## User Stories
### US-001: Entender quem ela é em 60 s
**As a** recrutador, **I want to** ver nome, área e uma frase de apresentação logo no topo, **so that** eu decida se continuo lendo.
**Acceptance criteria:**
- [ ] Nome, rótulo de área, frase e as chamadas "ver currículo" e "contato" aparecem sem rolar em 390×844.
- [ ] A home tem um único `<h1>`.

### US-002: Achar evidência de engenharia
**As a** entrevistador, **I want to** ver os projetos principais com ano e nota, **so that** eu escolha o que abrir.
**Acceptance criteria:**
- [ ] Quatro destaques com número, capa, título, nota e data na regra da 001 (FR-013).
- [ ] Cada destaque leva à página do projeto; "Todos" leva ao catálogo.

### US-003: Ver o que mudou
**As a** visitante recorrente, **I want to** ver a atividade recente, **so that** eu saiba se o portfólio está vivo.
**Acceptance criteria:**
- [ ] Cada item mostra tipo, data (regra da 001) e título, do mais recente ao mais antigo.

## Functional Requirements
### FR-001: Cabeçalho do perfil (Must Have) — US-001
THE SYSTEM SHALL mostrar, no topo da home, o rótulo de área, o nome, a frase de apresentação, uma chamada para o currículo e uma para o contato, lidos do conteúdo nos dois idiomas.

### FR-002: Foto (Should) — US-001
WHERE a Duda tiver fornecido uma foto própria, THE SYSTEM SHALL mostrá-la com `alt` descritivo e largura e altura explícitas; IF não houver foto, THE SYSTEM SHALL omitir o espaço dela, sem imagem de reserva nem marcador `[foto]`.

### FR-003: Quatro destaques (Must Have) — US-002
THE SYSTEM SHALL mostrar exatamente os projetos que a Duda marcou como destaque no conteúdo (no máximo quatro), cada um com número, capa, título, nota em estrelas e data, na ordem marcada por ela.

### FR-004: Nota do destaque (Must Have) — US-002
THE SYSTEM SHALL mostrar a nota em estrelas com texto alternativo com o número exato (001, FR-018); WHILE a nota de um projeto não estiver definida, THE SYSTEM SHALL mostrar estrelas vazias e nenhum número (P-005-e).

### FR-005: Capa (Must Have) — US-002
THE SYSTEM SHALL mostrar como capa o bloco tipográfico colorido do design system (002) ou imagem própria validada pela 001 (FR-009); SHALL NOT mostrar imagem de terceiros sem registro de licença.

### FR-006: Links dos destaques (Must Have) — US-002
THE SYSTEM SHALL levar cada destaque à página do projeto e oferecer o link "Todos" para o catálogo, pelas rotas de `src/data/routes.ts`.

### FR-007: Números calculados (Must Have) — US-001
THE SYSTEM SHALL calcular os números da home (projetos, casos e, quando houver, filmes e livros) do conteúdo tipado, e SHALL NOT aceitar número digitado à mão.

### FR-008: Número sem fonte (Must Have) — US-001
IF o conteúdo de filmes ou livros ainda não existir ou estiver vazio, THE SYSTEM SHALL ocultar esse número em vez de mostrar zero ou valor de exemplo; WHILE o histórico não for declarado completo (008, FR-008), THE SYSTEM SHALL rotular o número como "itens registrados".

### FR-009: Atividade recente (Must Have) — US-003
THE SYSTEM SHALL listar até cinco itens de atividade recente, cada um com tipo, data e título, ordenados do mais recente ao mais antigo, com a regra de datas da 001 (FR-013): sem mês confirmado, só o ano; a ordem entre itens do mesmo ano sem mês é marcada como indeterminada.

### FR-010: Origem da atividade (Must Have) — US-003
THE SYSTEM SHALL derivar a atividade recente do conteúdo existente (projetos e casos) e SHALL NOT exigir arquivo de diário (fora do MVP); itens de filme e livro só entram se a Duda decidir (Q-003).

### FR-011: Alcance em dois cliques (Must Have) — US-001, US-002
THE SYSTEM SHALL oferecer, a partir da home, currículo, projetos e contato com no máximo 2 cliques, sem depender do terminal nem de busca.

### FR-012: Hierarquia (Must Have) — US-001
THE SYSTEM SHALL NOT mostrar `/pessoal` na home com mais destaque que a engenharia; WHERE houver menção a `/pessoal`, THE SYSTEM SHALL colocá-la depois da atividade recente, em peso visual menor que os destaques.

### FR-013: Idiomas e sem JavaScript (Must Have) — US-001
THE SYSTEM SHALL servir a home em PT e EN (002, FR-020), com todo o texto de interface e de conteúdo nos dois idiomas e paridade testada (001, FR-014), e entregar cabeçalho, destaques, números e atividade no HTML sem JavaScript.

### FR-014: Estado vazio dos destaques (Must Have) — US-002
IF nenhum projeto estiver marcado como destaque, THE SYSTEM SHALL omitir a seção em vez de mostrar caixas vazias, e a verificação de conteúdo SHALL avisar o arquivo e o campo.

### FR-015: Metadados da página (Should) — US-001
THE SYSTEM SHALL definir título e descrição da home por idioma a partir de `routes.ts` (002, DQ-026).

## Tabela de validação
| Entrada | Saída esperada |
| --- | --- |
| 0 projetos marcados como destaque | seção "Quatro destaques" omitida; aviso na verificação |
| 5 projetos marcados | verificação falha: máximo de 4 (arquivo, campo, motivo) |
| projeto destaque sem nota | estrelas vazias, sem número |
| conteúdo de filmes ausente | número "Filmes" oculto |
| foto não fornecida | cabeçalho sem foto, sem marcador |
| item de atividade só com ano | "2025", ordem marcada indeterminada entre iguais |
| texto com marcador `[entre colchetes]` | verificação falha |

## Non-Functional Requirements
### NFR-001: Performance
LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1 em celular médio; a foto, quando houver, tem largura e altura explícitas para não degradar o CLS.
### NFR-002: Acessibilidade
WCAG 2.1 AA; axe sem violação; Lighthouse acessibilidade ≥ 95; alvos de toque 44×44; estado nunca só por cor; contraste do texto ≥ 4,5:1 sobre as capas coloridas.
### NFR-003: Alcance
Currículo e contato a 1 clique; projetos a 1 clique; qualquer projeto em destaque a 1 clique da home.
### NFR-004: Segurança
Sem segredo no cliente; links externos em `https` (001, FR-010).

## Constraints
- Conteúdo em `src/content/`, tipado e validado; rotas só em `src/data/routes.ts`.
- Depende da 002 (casca, tokens, rodapé), da 003 (conteúdo) e da 005 (nota por critérios e catálogo).
- Branch `rebuild/sdd`; sem `push` sem pedido; aprovação só pela Duda.
- Nada inventado: foto, frase, notas e capas só existem se forem da Duda.

## Decisions
### D-001: Home desenhada sem o mockup (2026-11-22)
**Decision:** a composição (perfil → quatro destaques → números → atividade recente) vem da tela Mobile e das specs vizinhas, por autorização da Duda. **Rationale:** a Home (Main) nunca foi enviada. **Alternatives considered:** esperar o mockup (bloqueia a 004). **A validar:** a Duda confirma a composição antes do design.

### D-002: Números e atividade derivados (2026-11-22)
**Decision:** tudo calculado do conteúdo. **Rationale:** o mockup traz "Filmes 120 / Livros 40" só como exemplo; digitar número à mão seria dado inventado.

## Questions
### Q-001 (answered 2026-12-10): Foto
**Resposta (delegação):** a foto própria que já está no conteúdo (`contact.content.ts`, `photo`), a mesma do currículo.
Qual foto entra e ela é sua? Sem foto, a home sai sem ela (FR-002).
### Q-002 (answered 2026-12-10): Frase de apresentação e rótulo de área
**Resposta (delegação):** o texto que a Duda já escreveu para a home (`portfolio.tsx`: `hero.tag`, `hero.sub`, `roles`).
O mockup tem `[Uma frase sobre o que você constrói e que problema resolve.]`. Qual é a frase, em PT e EN? "Engenharia de software" é o rótulo certo?
### Q-003 (answered 2026-12-10): Filmes e livros na atividade recente
**Resposta (delegação):** só engenharia (a recomendação).
O mockup mostra "FILME" na atividade e "Filmes/Livros" nos números. Entram (dependem da 008) ou a home fica só com engenharia? Recomendação: só engenharia até a 008 existir.
### Q-004 (answered 2026-12-10): Quais são os quatro destaques
**Resposta (delegação):** os quatro primeiros de "Projetos em destaque" do currículo da Duda (`resume.content.ts`, `featuredProjects`, spec 011): Juno, Sammy, EcoShop e FinanceApp. Um teste mantém a home igual ao currículo.
Quais projetos, em que ordem? Um campo `destaque` por projeto no conteúdo, escolhido por você.
### Q-005 (answered 2026-12-10): Números exibidos
**Resposta (delegação):** projetos e estudos de caso; filmes e livros só quando houver itens.
Projetos, casos e (condicional) filmes e livros bastam, ou há outros (anos de experiência, disciplinas)?
### Q-006 (answered 2026-12-10): Menção a `/pessoal`
**Resposta (delegação):** só no acesso rápido (se a rota estiver no ar), depois da atividade recente.
A home linka `/pessoal` (depois da atividade recente) ou só o menu o faz?

## Implementation FAQ
- **A home lê estrelas de onde?** Da nota por critérios da 005; até a Duda avaliar, estrelas vazias.
- **Posso usar os 4 projetos do mockup?** Não: os `[Projeto de exemplo]` são marcadores e quebram a verificação.
- **E o terminal?** Fica em `/terminal`, fora da home (product.md).

## Success Metrics
- Currículo, projetos e contato alcançáveis em ≤ 2 cliques (medido por e2e).
- LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1; Lighthouse ≥ 95 em acessibilidade, SEO e boas práticas; axe 0 violações.
- Paridade PT/EN testada; 0 marcadores `[...]` publicados.

## Risks
- **Home sem mockup:** a composição pode não agradar. Mitigação: D-001 exige validação da Duda antes do design.
- **Dependência da 005 (nota) e do conteúdo de destaque:** sem eles, a home mostra estrelas vazias. Mitigação: FR-004.
- **Foto e frase pendentes:** a home pode ficar sem rosto. Mitigação: FR-002 e Q-001/Q-002.

## Confirm before building
- [ ] A Duda aprova a composição da home (D-001).
- [ ] Q-001 a Q-006 respondidas e registradas.
- [ ] Spec 005 com nota por critérios aprovada (já `tasks:approved`).
