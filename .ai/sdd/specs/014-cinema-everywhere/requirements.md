# 014 Cinema everywhere — Requirements
**Versão:** 1.0 · **Data:** 2026-12-10 · **Origem:** Duda no chat (2026-12-10): "just do everything and make it as most film-like imdb-like and letterboxd and rotten tomatoes like IN EVERY PAGE, EVERY PROJECT, EVERY RATING, everything", com a delegação de aprovação dada antes no mesmo chat.

## Decisões
- **Substitui a Q-C6 da 012:** a Duda pediu o vocabulário de cinema em todas as páginas. Os rótulos de interface passam a usar termos de cinema (sinopse, cenas, elenco e equipe, cortes), sempre com o termo claro para quem lê, em PT e EN.
- **Continua valendo (`product.md`):** convenções do gênero, nunca a marca de Letterboxd, IMDb ou Rotten Tomatoes (nome, logo, paleta, ícones, selos como o tomate, "Fresh", "Tomatometer" ou o selo amarelo).
- **Nenhuma nota inventada (princípio 7):** as notas dos projetos continuam vindo só da Duda (`scores` em `projectCatalog.content.ts`). Esta spec constrói as formas de mostrar a nota; sem nota, todas mostram "sem nota".

## Requisitos funcionais
- **FR-001 (Must)** THE SYSTEM SHALL mostrar a nota de cada projeto em um painel com três leituras da mesma nota: número grande sobre 5, estrelas e **aprovação** (porcentagem dos critérios com nota 3 ou mais), com a regra da aprovação escrita no painel. Sem nota completa, o painel diz "sem nota" e quantos critérios faltam.
- **FR-002 (Must)** WHEN um projeto tem nota completa, THE SYSTEM SHALL mostrar a nota no canto do pôster em todo lugar onde o pôster aparece (catálogo e home).
- **FR-003 (Must)** THE SYSTEM SHALL mostrar o detalhe do projeto como página de filme: painel de nota ao lado do título, "Sinopse", "Elenco e equipe" (papel e equipe), "Cortes e versões", "Cenas" (imagens).
- **FR-004 (Must)** THE SYSTEM SHALL mostrar cada nota de disciplina do Acadêmico como medidor (barra de 0 a 100 com o número) e a média do semestre como nota de destaque.
- **FR-005 (Should)** THE SYSTEM SHALL mostrar as experiências do currículo como filmografia: ano na coluna da esquerda, título e papel à direita. A impressão do currículo não muda.
- **FR-006 (Should)** THE SYSTEM SHALL mostrar os números do GitHub como bilheteria (números grandes, rótulo pequeno), e a 404 com texto de cena cortada.
- **FR-007 (Must)** Todo texto novo em PT e EN, com o teste de paridade.

## Não funcionais
- **NFR-001** Regras da 002, 012 e 013 continuam (tokens, contraste AA, foco, sem rolagem horizontal, movimento reduzido, sem JavaScript o conteúdo aparece).
- **NFR-002** Lint, tipos, suíte, build e e2e (`shell` e `site`) verdes.

## Fora do escopo
Inventar notas; busca; imagens de pôster de terceiros; limpeza do servidor da 008 (fica na 008).
