# 004 Profile home — Tasks
**Versão:** 1.0 · **Data:** 2026-12-10 · Aprovação: delegação da Duda no chat (2026-12-10), registrada no `.status`.

### T1.1 Dados da home: destaques, números e atividade (TD-002, TD-003)
- Verificação: `npx vitest run src/data` (exit 0)
### T1.2 Blocos e cabeçalho com foto e chamadas (TD-001, TD-004)
- Verificação: `npx vitest run src/pages src/App.test.tsx` (exit 0)
### T1.3 Fechamento: orçamento, e2e e capturas
- Verificação: `node scripts/measureBundle.mjs dist-prova` (exit 0); `npx playwright test --project=shell --project=site` (exit 0)
