# 013 Visual refactor — Evidence
**Data:** 2026-12-10

### FR-001 a FR-005
- **Claim:** sans em todas as páginas (mono só em metadados, código e terminal); home refeita (destaque, prateleira de pôsteres, atalhos, GitHub); `/pessoal` com estado vazio; contato em duas colunas e centrado; detalhe do projeto centrado; pôster com o nome como título; links no acento; sem os glifos `//` e `##`.
- **Command:** capturas de página inteira das 12 páginas, temas escuro e claro, 1440×900 e 390×844 (`vite build` + `vite preview`, Chrome do sistema)
- **Exit code:** 0
- **Summary:** 48 capturas, 0 erros de console, nenhuma rolagem horizontal.
- **Verdict:** passa.

### NFR-002
- **Command:** `npx eslint . --max-warnings 0`; `npx tsc --noEmit`; `npx vitest run`; `npx vite build`; `npm run build:prova && npx playwright test --project=shell`; `npx playwright test --project=site`
- **Exit code:** 0 em todos
- **Summary:** 2112 testes de unidade; e2e `shell` 308 passaram e 16 foram pulados pela suíte; e2e `site` 32 passaram.
- **Verdict:** passa.
- **Ressalva:** `npm run verify` para na etapa de formatação por causa de `.github/modernize/.runtime/agent-hooks/guardModernizeDelegation.mjs`, arquivo de outra ferramenta, criado em 2026-12-10 às 21:48, fora do git e fora desta spec. Ele não foi alterado. Os arquivos desta spec passam no `prettier --check`.
