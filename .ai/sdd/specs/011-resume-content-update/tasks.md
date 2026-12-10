# 011 Resume content update — Tasks
**Versão:** 1.0 · **Data:** 2026-12-10 · Aprovação: escolha da Duda no cartão de decisão (2026-12-10), registrada no `.status`.

### T1.1 Schemas: `highlights` no projeto e `points` na experiência (TD-001, TD-002)
- Verificação: `npx vitest run src/content` (exit 0)
### T1.2 Exibição: lista de destaques no detalhe e de tópicos no currículo
- Verificação: `npx vitest run src/pages` (exit 0)
### T2.1 Projetos: 6 novos e 5 atualizados, catálogo com estado (FR-001, FR-002)
- Verificação: `npm run content:check` (exit 0)
### T2.2 Experiências, competências, currículo e formação (FR-004 a FR-007)
- Verificação: `npm run content:check` (exit 0)
### T3.1 Fechamento: `verify`, `prova`, lista de tradução para revisão
- Verificação: `npm run verify` (exit 0); `npm run prova` (exit 0)
