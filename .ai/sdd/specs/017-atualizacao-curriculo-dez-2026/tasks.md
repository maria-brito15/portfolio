# 017 Atualização do currículo (dezembro de 2026) — Tasks
**Versão:** 1.0 · **Data:** 2026-12-11 · Aprovação: delegação da Duda no chat (2026-12-11), registrada em `requirements.md` ("Autorização"); `.status` = `tasks:approved`. Evidência em `evidence.md`.

## Readiness Check
- `requirements.md` e `design.md` v1.0 escritos e aprovados pela mesma delegação.
- Sem dependência nova. Dados só da mensagem da Duda de 2026-12-11.

## Cobertura
| FR | Tarefas |
| --- | --- |
| FR-001 | T1 |
| FR-002, FR-003 | T2 |
| FR-004, FR-005 | T3 |
| FR-006, FR-007 | T4 |
| FR-008, FR-009 | T5 |
| FR-010 | T6 |
| FR-011, NFR-001 a NFR-003 | T7 |

### T1 LinkedIn (FR-001, D-001)
- Verificação: `grep -rn "maria-eduarda-brito-a18064358" --exclude-dir=node_modules --exclude-dir=docs --exclude-dir=.ai .` sem resultado; `npx vitest run src/content/schema/contact.test.ts src/pages/Contact.test.tsx` (exit 0)
### T2 Formação e semestres (FR-002, FR-003, TD-003, D-002)
- Verificação: `npx vitest run src/pages/Academics.test.tsx src/utils src/content` (exit 0)
### T3 Competências e nome bilíngue (FR-004, FR-005, TD-002, D-003)
- Verificação: `npx vitest run src/content src/pages src/components` (exit 0)
### T4 Projeto sem data (FR-006, FR-007, TD-001)
- Teste novo: schema (sem `start` vale; sem `start` com `dateLabel` falha), `order` (grupo sem data por último), `filters` (anos só dos datados).
- Verificação: `npx vitest run src/catalog src/content/schema` (exit 0); `npm run typecheck` (exit 0)
### T5 Projetos novos e Planoriza (FR-008, FR-009, D-004 a D-006)
- Verificação: `npm run content:check` (exit 0)
### T6 Currículo (FR-010, D-007)
- Verificação: `npx vitest run src/pages/Resume.test.tsx` (exit 0)
### T7 Fechamento
- Verificação: `npm run content:check`, `npm run typecheck`, `npm run lint`, `npm test`, `npm run verify` (exit 0); lista "a revisar" no `evidence.md`.
