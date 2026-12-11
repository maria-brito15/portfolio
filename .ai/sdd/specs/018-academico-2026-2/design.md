# 018 Acadêmico 2026/2 — Design
**Versão:** 1.0 · **Data:** 2026-12-11 · Aprovado por delegação da Duda (2026-12-11), ver `requirements.md`.

## Requirements Mapping
| FR | Onde | TD / D |
| --- | --- | --- |
| FR-001 a FR-003 | `src/content/academics.content.ts` (`semesters[id=2026-2].courses`) | D-001, D-002 |
| FR-004 | nenhum código muda: `semesterAverage`, `summarizeSemester` e a página já leem o conteúdo | TD-001 |

## TD-001 Nada derivado é escrito à mão
A média (soma ÷ quantidade, uma casa, `.x5` para cima) e a contagem saem de `semesterAverage`/`summarizeSemester`. Esperado para 02/2026: (77 + 65 + 94 + 70 + 84 + 77) ÷ 6 = 467 ÷ 6 = 77,83 → **77,8**.

## Testes
O teste da spec 017 "semestre concluído sem disciplinas tem texto próprio" lia o conteúdo real e exigia ao menos um semestre assim; o único era o 02/2026. Ele passa a usar um semestre de teste (fixture do próprio arquivo), sem perder a cobertura do texto `closedSemesterNoCourses`, que continua no código para o próximo semestre que fechar sem notas.

## Decisões por falta de informação
- **D-001 Ordem.** Alfabética em PT (padrão conferido em 2025-1, 2025-2 e 2026-1): Arquitetura de Computadores; Desenvolvimento e Integração de Aplicações Web; Interação Humano-Computador; Metodologias de Extensão Universitária; Programação Modular; Trabalho Interdisciplinar II.
- **D-002 Nome igual a outro semestre.** 2025-2 já tem "Trabalho Interdisciplinar II: Back-end" (Ciência da Computação). O novo fica "Trabalho Interdisciplinar II", sem subtítulo, como a Duda pediu. A chave da linha na tabela é o nome em PT dentro do semestre, então não há colisão.
- **D-003 Carga horária e modalidade:** não informadas, ausentes (mostram "—", como nos outros semestres).
