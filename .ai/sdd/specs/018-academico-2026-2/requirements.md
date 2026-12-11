# 018 Acadêmico 2026/2 — Requirements
**Versão:** 1.0 · **Data:** 2026-12-11 · **Origem:** mensagem da Duda no chat em 2026-12-11, com as disciplinas e notas do semestre 02/2026 (Engenharia de Software).

## Autorização
A Duda autorizou no chat, em **2026-12-11**: "você pode criar a spec, promover requirements, design e tasks para approved, implementar, atualizar testes e verificar, tudo nesta sessão, sem parar para me pedir aprovação. Vale só para esta spec". O `.status` vai direto para `tasks:approved` com base nesta autorização. Não cobre commit, push, deploy nem outra spec.

## Precedência (princípio 10)
- **Spec 017, D-002:** deixou 02/2026 concluído e **sem disciplinas** (não informadas na época). Esta spec preenche as disciplinas; o resto da D-002 (02/2026 concluído, 01/2027 em andamento) continua valendo. A 017 recebe uma nota apontando para cá.
- A mensagem da Duda diz que hoje o 2026-2 está com `inProgress: true`; no repositório ele já estava concluído (spec 017, commit `30ded3e`). Nada a remover: o campo `inProgress` já está ausente.

## Requisitos funcionais
- **FR-001 (Must)** O semestre `2026-2` (rótulo 02/2026, programa `es`) traz exatamente estas disciplinas e notas, na escala dos outros semestres (0 a 100), com os nomes em PT sem acréscimo: Trabalho Interdisciplinar II (77), Programação Modular (65), Metodologias de Extensão Universitária (94), Interação Humano-Computador (70), Desenvolvimento e Integração de Aplicações Web (84), Arquitetura de Computadores (77).
- **FR-002 (Must)** Nomes em EN: as traduções sugeridas pela Duda, marcadas "a revisar".
- **FR-003 (Must)** Ordem das disciplinas: alfabética em PT, que é o padrão dos três semestres anteriores.
- **FR-004 (Must)** O que é derivado (média e contagem do semestre na página Acadêmico, no terminal e na linha do tempo) sai do conteúdo, sem número escrito à mão.

## Fora do escopo
Datas e programas (`cc`, `es`), o semestre 01/2027, carga horária e modalidade (não informadas: ausentes), projeto, experiência ou nota não informados.

## Success Metrics
- [ ] A página Acadêmico mostra as 6 disciplinas em PT e EN, com média 77,8 / 77.8 · 6 disciplinas / courses.
- [ ] `content:check`, `typecheck`, `lint`, `test` e `verify` com exit 0 (ou bloqueio do ambiente documentado).
