# 011 Resume content update — Requirements
**Versão:** 1.0 · **Data:** 2026-12-10 · **Origem:** currículo atual da Duda (texto em inglês colado no chat do projeto em 2026-12-10) e a escolha dela no cartão "Should I add your new resume content to the site now?" → **"Yes, add it all and translate to PT"** (2026-12-10).

## Contexto
O conteúdo do site (spec 003) foi migrado do site antigo. O currículo novo da Duda traz projetos, experiências, competências e reconhecimentos que o site não tem, e muda alguns que tem. O currículo é a **fonte de verdade** de conteúdo onde os dois divergem.

## Requisitos funcionais
- **FR-001** Projetos novos no catálogo (005) e no detalhe, em PT e EN: Juno, Sammy, FinanceApp, TutorIA, Reciclaki, Expense Receipt.
- **FR-002** Projetos atualizados pelo currículo: EcoShop (descrição, V3, estado), Portfolio (descrição), ShortURL (ano 2025), Planoriza (finalista; sem mudança de dado), File Name Standardizer (descrição).
- **FR-003** Os tópicos (bullets) de cada projeto aparecem no detalhe como lista ("destaques"), com o rótulo em negrito quando o currículo tem rótulo.
- **FR-004** Experiências: WebTech Network (período julho/2026 – atual, descrição e tópicos), Monitoria (descrição), Ciberconsciente (nova, com tópicos), Workshop de SDD (nova), Workshops de 2025 (nova).
- **FR-005** Competências: grupos e itens do currículo; item novo entra **sem** `since`/`source` (ano e origem não estão no currículo).
- **FR-006** Currículo (`resume.content.ts`): título, local, idiomas, perfil (4 parágrafos), áreas de competência (9) e projetos em destaque (Juno, Sammy, EcoShop, FinanceApp, ShortURL, TutorIA, Portfolio).
- **FR-007** Formação: Ciência da Computação 2025/1 – 2025/2 (fim 2025, era 2026); Engenharia de Software desde 2026/2.
  - **Substituída pela spec 017 (2026-12-11):** a Duda corrigiu: Ciência da Computação vai de 2025/1 a 2026/1 (fim 2026). Ver `.ai/sdd/specs/017-atualizacao-curriculo-dez-2026/requirements.md`.
- **FR-008** O texto em português é **tradução feita pelo Claude** do texto em inglês da Duda; cada campo traduzido fica listado no `evidence.md` para a Duda revisar.

## Fora do escopo (decidido)
- Telefone: **não** entra no site (nenhuma spec publica telefone).
- LinkedIn: o currículo traz "[Add LinkedIn URL]"; **fica ausente** até a Duda mandar o endereço.
  - **Nota da spec 017 (2026-12-11):** a Duda mandou o endereço certo; a 017 o corrige no contato.
- Número de testes do Portfolio ("215 tests across 20 test files"): a frase do currículo está desatualizada (a suíte hoje tem mais de 1 000 testes); **não entra** no site. A Duda decide se atualiza o currículo.
- Frases curtas (`summary`), papel, equipe e notas dos projetos (005, T3.1 a T3.3): continuam da Duda.
- Projeto WhatsApp Dispatcher e Planoriza: ficam (o currículo é uma seleção).

## Restrições
Conteúdo é dado tipado e validado (003); nada inventado (só o que está no currículo, mais a tradução); PT e EN em todo texto; `verify` verde a cada tarefa.

## Success Metrics
- [ ] Os 12 projetos validam e aparecem no catálogo e no detalhe nos dois idiomas.
- [ ] Nenhum texto fora do currículo (conferido campo a campo no `evidence.md`).
- [ ] `verify` e `prova` verdes.
