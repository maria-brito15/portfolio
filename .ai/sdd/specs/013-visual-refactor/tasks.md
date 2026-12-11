# 013 Visual refactor — Tasks
**Versão:** 1.0 · **Data:** 2026-12-10 · Aprovação: delegação da Duda no chat (2026-12-10). Escrito junto com a execução, em sessão única; a evidência está em `evidence.md`.

### T1.1 Sans como fonte de leitura; mono só em metadados, código e terminal (FR-001)
- Verificação: `npx vitest run src/styles` (exit 0)
### T1.2 Home refeita: destaque, prateleira, atalhos, GitHub (FR-002)
- Verificação: `npx vitest run src/pages/Workspace.test.tsx src/data` (exit 0)
### T1.3 Estado vazio do `/pessoal` (FR-003)
- Verificação: `npx vitest run src/pages/personal src/components/personal` (exit 0)
### T1.4 Contato, detalhe do projeto e pôster: largura, centro e título (FR-004)
- Verificação: capturas 1440×900 e 390×844 nos dois temas
### T1.5 Fechamento
- Verificação: lint, tipos, `vitest`, build, `playwright --project=shell --project=site` (exit 0)
