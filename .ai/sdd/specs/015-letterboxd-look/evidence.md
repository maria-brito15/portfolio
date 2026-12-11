# 015 Letterboxd look — Evidence
**Data:** 2026-12-10

### T1.1 Paleta e matriz de contraste
- **Claim:** o tema escuro usa a paleta da FR-001.
  - **Superfície:** `#1f262d`. A primeira escolha, `#2c3440`, reprovou no axe (`.pe-state`, texto secundário sobre `--surface-2`).
  - **Contraste sobre `#14181c`:** texto 15,26:1, secundário 7,96:1, verde 10,02:1, borda de controle 4,39:1.
  - **Teste ajustado:** `contrast.test.ts` deixou de afirmar que o acento sobre os tons escuros fica abaixo de 4,5:1 (o verde passa, ≈ 6:1). O par continua fora da matriz.
- **Command:** `npx vitest run src/styles scripts/seoPlugin.test.ts src/boot`
- **Exit code:** 0
- **Summary:** 157 testes.
- **Verdict:** passa.

### T1.2 e T1.3 Cabeçalho, pôsteres, botões, títulos e faixa de números
- **Claim:**
  - **Cabeçalho:** menu em caixa alta, cinza, que clareia e sublinha no mouse.
  - **Pôsteres:** cantos de 4 px, contorno verde interno no mouse e no foco.
  - **Botões e títulos:** botões em caixa alta; títulos de seção em sans.
  - **Home:** foto ao lado do nome e números com divisórias verticais.
  - **Correção à parte:** no celular, o cabeçalho tinha margem zero (`--gutter: 0`) e o nome do site encostava na borda; agora a margem é de 16 px.
- **Command:** capturas 1440×900 de `/`, `/projetos`, `/projetos/ecoshop` e `/curriculo`, e 390×844 de `/`, no servidor de desenvolvimento.
- **Exit code:** 0
- **Summary:** conferidas a olho; sem rolagem horizontal (390 px: `scrollWidth` 390).
- **Verdict:** passa.

### T1.4 Fechamento
- **Command:** `npx eslint . --max-warnings 0`; `npx tsc --noEmit`; `npx prettier --check` (arquivos alterados); `npx vitest run`; `npm run build:prova && node scripts/measureBundle.mjs dist-prova`; `node scripts/checkDist.mjs dist-prova`; `npx vite build`; `npx playwright test --project=shell --project=site`
- **Exit code:** 0 em todos
- **Summary:** 2114 testes de unidade; orçamento OK; 60 páginas; e2e: 340 passaram, inclusive o axe nos dois temas.
- **Verdict:** passa.
