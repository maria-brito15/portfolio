# 014 Cinema everywhere — Tasks
**Versão:** 1.0 · **Data:** 2026-12-10 · Aprovação: delegação da Duda no chat (2026-12-10). Escrito junto com a execução, em sessão única; a evidência está em `evidence.md`.

### T1.1 Aprovação e painel de nota (FR-001)
- Verificação: `npx vitest run src/catalog src/components/catalog` (exit 0)
### T1.2 Nota no pôster e rótulos de cinema no detalhe (FR-002, FR-003, FR-007)
- Verificação: `npx vitest run src/pages/ProjectDetail.test.tsx src/i18n` (exit 0)
### T1.3 Notas do Acadêmico como medidor; currículo como filmografia (FR-004, FR-005)
- Verificação: `npx vitest run src/pages/Academics.test.tsx src/pages/Resume.test.tsx` (exit 0)
### T1.4 GitHub como bilheteria; 404 como cena cortada (FR-006)
- Verificação: capturas de `/github` e da 404
### T1.5 Orçamento do 1º acesso: prateleira da home sob demanda
- Verificação: `node scripts/measureBundle.mjs dist-prova` (exit 0)
### T1.6 Fechamento
- Verificação: lint, tipos, `vitest`, build, `playwright --project=shell --project=site` (exit 0)
