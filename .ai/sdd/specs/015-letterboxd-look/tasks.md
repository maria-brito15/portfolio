# 015 Letterboxd look — Tasks
**Versão:** 1.0 · **Data:** 2026-12-10 · Aprovação: escolha da Duda no cartão "Letterboxd-like palette" e a delegação no chat.

### T1.1 Paleta e matriz de contraste (FR-001)
- Verificação: `npx vitest run src/styles scripts/seoPlugin.test.ts` (exit 0)
### T1.2 Cabeçalho, pôsteres, estrelas, botões e títulos (FR-002, FR-003, FR-005, FR-006)
- Verificação: capturas 1440×900 e 390×844 nos dois temas
### T1.3 Faixa de estatísticas da home (FR-004)
- Verificação: `npx vitest run src/pages/Workspace.test.tsx` (exit 0)
### T1.4 Fechamento
- Verificação: lint, tipos, `vitest`, build, orçamento, `playwright --project=shell --project=site` (exit 0)
