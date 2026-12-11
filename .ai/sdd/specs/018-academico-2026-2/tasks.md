# 018 Acadêmico 2026/2 — Tasks
**Versão:** 1.0 · **Data:** 2026-12-11 · Aprovação: delegação da Duda no chat (2026-12-11), registrada em `requirements.md`; `.status` = `tasks:approved`. Evidência em `evidence.md`.

## Readiness Check
- `requirements.md` e `design.md` v1.0 aprovados pela mesma delegação. Sem dependência nova; dados só da mensagem da Duda.

## Cobertura
| FR | Tarefas |
| --- | --- |
| FR-001 a FR-003 | T1 |
| FR-004 | T2 |

### T1 Disciplinas de 02/2026 (FR-001 a FR-003)
- Verificação: `npm run content:check` (exit 0)
### T2 Dependentes e testes (FR-004)
- Teste novo: a página mostra as 6 disciplinas e a média calculada de 02/2026 em PT e EN; o teste do semestre concluído sem disciplinas passa a usar fixture.
- Verificação: `npx vitest run src/pages src/utils src/terminal` (exit 0)
### T3 Fechamento
- Verificação: `npm run content:check`, `npm run typecheck`, `npm run lint`, `npm test`, `npm run verify` (exit 0 ou bloqueio documentado); página Acadêmico conferida em PT e EN.
