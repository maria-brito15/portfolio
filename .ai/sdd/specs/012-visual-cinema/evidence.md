# 012 Visual cinema — Evidence
**Data:** 2026-12-10

### T1.1 Tema escuro padrão e paleta "sala de cinema"
- **Claim:** sem escolha gravada o boot aplica o escuro; a paleta nova passa a matriz de contraste.
- **Command:** `npx vitest run src/boot src/data src/styles` e `npx vitest run scripts/seoPlugin.test.ts`
- **Exit code:** 0
- **Summary:** 25 arquivos, 331 testes; razões novas conferidas (texto 17,02; secundário 7,77; acento 7,09; borda 4,51; texto sobre `tone-dark-2` 6,74).
- **Verdict:** passa.

### T2.1 e T2.2 Grade de pôsteres, backdrop e tipografia
- **Claim:** grade 6/4/3/2, destaque no foco e no mouse, backdrop no tom da capa abaixo da trilha, títulos de cartaz, resumo do caso como veredito, botão primário no acento.
- **Command:** capturas com Playwright (Chrome do sistema) de `/projetos`, `/projetos/ecoshop` e `/estudos-de-caso/whatsapp-dispatcher` em 1440×900 e 390×844, nos temas escuro e claro, sobre `vite build` + `vite preview`.
- **Exit code:** 0
- **Summary:** 12 capturas; nenhuma com rolagem horizontal; 0 erros de console; `data-theme="dark"` na primeira visita sem escolha gravada.
- **Verdict:** passa.

### T3.1 Fechamento
- **Claim:** o repositório inteiro passa na verificação.
- **Command:** `npm run verify`
- **Exit code:** 0
- **Summary:** prettier, eslint (0 avisos), tsc, vitest e vite build OK em 31,0 s (orçamento 180 s).
- **Verdict:** passa.

### T3.1 e2e
- **Claim:** casca, catálogo, caso, pessoal, terminal e prova seguem verdes com o visual novo, com axe sem violação.
- **Command:** `npm run build:prova && npx playwright test --project=shell`
- **Exit code:** 0
- **Summary:** 308 passaram e 16 foram pulados pelas próprias regras da suíte, em 1,2 min.
- **Verdict:** passa.

### Capturas
- 48 capturas de página inteira (12 páginas × 2 temas × 2 telas) em `docs/screenshots/2026-12-10-visual-cinema/`; 0 erros de console; nenhuma rolagem horizontal.
