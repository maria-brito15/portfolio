# 014 Cinema everywhere — Evidence
**Data:** 2026-12-10

### FR-001 a FR-007
- **Claim:**
  - Painel de nota no detalhe do projeto: número sobre 5, estrelas e aprovação, a regra escrita no painel e "sem nota" com os critérios que faltam.
  - Nota no canto do pôster quando a nota está completa.
  - Rótulos de cinema no detalhe: Sinopse, Cortes e versões, Cenas.
  - Home com a prateleira "Em cartaz" / "Now showing".
  - Notas das disciplinas como medidor de 0 a 100.
  - Experiências do currículo como filmografia, só na tela.
  - GitHub como bilheteria, com título visível e grade de repositórios.
  - 404 como "Cena cortada" / "Deleted scene".
  - Nenhuma nota inventada: os 12 projetos seguem sem `scores`.
- **Command:** `npx vitest run src/catalog src/components/catalog src/pages src/i18n`, mais capturas de `/projetos/ecoshop`, `/academico`, `/curriculo` e `/github` em 1440×900.
- **Exit code:** 0
- **Summary:** testes novos `score.approval.test.ts` (3) e `ScorePanel.test.tsx` (3); paridade PT/EN verde.
- **Verdict:** passa.

### Orçamento do 1º acesso (002 TD-025)
- **Claim:** a home passou a usar o catálogo e levou 12 KB ao chunk de entrada (111,6 KB > 100 KB). A prateleira virou chunk sob demanda (`FeaturedShelf` em `lazyPages.ts`); a home a pré-carrega (`LAZY_SOURCE.home` em `scripts/prerender.ts`) e o HTML pré-renderizado já traz os pôsteres.
- **Command:** `npm run build:prova && node scripts/measureBundle.mjs dist-prova`
- **Exit code:** 0
- **Summary:** 98,8 KB de JS gzip no 1º acesso. O commit `d744578`, de antes de 012 a 014, media 99,0 KB.
- **Verdict:** passa.

### NFR-002
- **Command:** `npx eslint . --max-warnings 0`; `npx tsc --noEmit`; `npx vitest run`; `npx vite build`; `npx playwright test --project=shell --project=site`
- **Exit code:** 0 em todos
- **Summary:** 2118 testes de unidade; e2e: 340 passaram.
- **Verdict:** passa.
