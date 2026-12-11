# 018 Acadêmico 2026/2, Evidência

Verificações de 2026-12-11, na árvore de trabalho (sem commit).

## Bloqueio do ambiente (não é desta spec)
O mesmo da 017: `.github/modernize/.runtime/agent-hooks/guardModernizeDelegation.mjs`, fora do git, reprovado pelo prettier e pelo ESLint. Por isso `npm run lint` e `npm run verify` saem com 1 na árvore real. O arquivo não foi tocado; o `verify` completo rodou numa cópia da árvore sem essa pasta.

## T1 Disciplinas de 02/2026 (FR-001 a FR-003)
- Claim: `2026-2` com as 6 disciplinas e notas da Duda, em ordem alfabética do PT, nomes PT sem acréscimo, EN = traduções sugeridas por ela (a revisar); `inProgress` já estava ausente (017).
- Command: `npm run content:check`
- Exit code: 0
- Summary: 37 arquivos, 556 testes.
- Verdict: PASS

## T2 Dependentes e testes (FR-004)
- Claim: média e contagem saem do conteúdo (nenhum código mudou). O teste da 017 "concluído sem disciplinas" passou a usar fixture (o conteúdo real não tem mais semestre assim). Teste novo: a página mostra as 6 disciplinas na ordem do conteúdo e "média 77,8 · 6 disciplinas" / "average 77.8 · 6 courses", em PT e EN.
- Command: `npx vitest run src/pages/Academics.test.tsx`
- Exit code: 0
- Summary: 20 testes. Nenhum fixture/golden mudou (não há golden de acadêmico).
- Verdict: PASS

## T3 Fechamento
| Comando | Onde | Exit | Resumo |
| --- | --- | --- | --- |
| `npm run content:check` | árvore real | 0 | 556 testes |
| `npm run typecheck` | árvore real | 0 | sem erro |
| `npm run lint` | árvore real | 1 | 4 erros, todos no arquivo fora do git |
| `npx eslint . --max-warnings 0 --ignore-pattern ".github/modernize/**"` | árvore real | 0 | zero avisos |
| `npm test` | árvore real | 0 | 175 arquivos, 2 164 testes |
| `npm run verify` | árvore real | 1 | parou na etapa 1 (prettier), mesmo arquivo |
| `npm run verify` | cópia sem `.github/modernize/.runtime` | 0 | 5/5 etapas em 34,3 s |

Página Acadêmico no `dist` da cópia: `academico.html` e `en/academics.html` trazem as 6 disciplinas e a média 77,8 · 6 disciplinas / 77.8 · 6 courses; "em andamento" só no programa de Engenharia de Software e em 01/2027.

**Não verificado:** e2e (Playwright) e Lighthouse; na sessão da 017 a execução do Playwright foi negada pelo controle de permissões. Rodar com `npm run prova`.

## Para revisão da Duda
- EN das 6 disciplinas (traduções sugeridas por ela, mantidas como estão): Computer Architecture; Web Application Development and Integration; Human-Computer Interaction; University Outreach Methodologies; Modular Programming; Interdisciplinary Project II.
