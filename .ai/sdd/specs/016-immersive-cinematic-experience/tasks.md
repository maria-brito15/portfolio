# 016 Immersive cinematic experience — Tasks
**Versão:** 1.0 · **Data:** 2026-12-11 · Aprovação: delegação da Duda no documento `PROMPT-REDESIGN-016-EXPERIENCIA-CINEMATOGRAFICA.md` (seções 0 e 14.3), registrada no `.status`. Evidência em `evidence.md`.

## Readiness Check
- `requirements.md` e `design.md` v1.0 escritos e aprovados pela mesma delegação.
- Linha de base capturada (`baseline/`) e verificações de base rodadas (`evidence.md`, T0.1).
- Sem dependência nova, sem dado novo.

## Cobertura
| FR | Tarefas |
|---|---|
| FR-001, FR-002, FR-003, FR-005 | T1.1, T1.2 |
| FR-004 | T3.1 |
| FR-006, FR-007, FR-008, FR-009 | T2.1, T2.2 |
| FR-010, FR-011, FR-012 | T4.1 |
| FR-013 | T3.2 |
| FR-014, FR-015, FR-016 | T3.3 |
| FR-017, FR-018 | T5.1 |
| FR-019, FR-020 | T5.2, T5.3 |
| FR-021 | T5.3 |
| FR-022 | todas |
| NFR | T6.1, T6.2 |

## Tarefas
### T0.1 Linha de base e auditoria (1 h)
- Capturas de todas as rotas, verificações de base. Verificação: `audit.md`, `baseline/`.
### T1.1 Tokens: tipografia, larguras, papéis de cor, movimento, camadas (2 h) — FR-002, FR-003, FR-005
- Verificação: `npx vitest run src/styles` (exit 0), com `layout.test.ts` novo.
### T1.2 `layout.css`, `PageHead`, `SectionHead`; limpeza de CSS morto (3 h) — FR-001
- Verificação: `npx vitest run src/styles src/components/ui` (exit 0); varredura de órfãos.
### T2.1 Cabeçalho fixo e menu (2 h) — FR-006, FR-007
- Verificação: `npx vitest run src/components/shell` (exit 0); capturas 1440 e 390 com menu aberto.
### T2.2 Rodapé e transição de página (2 h) — FR-008, FR-009
- Verificação: `npx vitest run src/components/shell src/router` (exit 0).
### T3.1 Pôster e cartão (2 h) — FR-004
- Verificação: `npx vitest run src/components/catalog` (exit 0).
### T3.2 Catálogo (2 h) — FR-013
- Verificação: `npx vitest run src/pages/Projects` (exit 0); capturas.
### T3.3 Detalhe do projeto: hero, ficha fixa, linha do tempo, lightbox (3 h) — FR-014 a FR-016
- Verificação: `npx vitest run src/pages/ProjectDetail` (exit 0); capturas.
### T4.1 Home (4 h) — FR-010 a FR-012
- Verificação: `npx vitest run src/pages src/components/dashboard` (exit 0); capturas.
### T5.1 Estudo de caso e currículo (3 h) — FR-017, FR-018
- Verificação: `npx vitest run src/styles/print.test.ts src/styles/caseStyle.test.ts src/pages` (exit 0).
### T5.2 Acadêmico, contato, pessoal (3 h) — FR-019
- Verificação: testes das páginas; capturas.
### T5.3 GitHub, Serviços, Agora, Setup, 404, terminal (3 h) — FR-019 a FR-021
- Verificação: testes das páginas; capturas.
### T6.1 QA visual integrado: 6 larguras, dois temas, estados (3 h) — NFR-002, NFR-003, NFR-006
- Verificação: matriz de capturas, `scrollWidth` ≤ largura em todas, scorecard em `evidence.md`.
### T6.2 Fechamento (2 h) — NFR-004, NFR-005, NFR-007
- Verificação: lint, tipos, Prettier, `vitest run`, `vite build`, `build:prova` + `measureBundle.mjs` + `checkDist.mjs`, `playwright --project=site --project=shell`.

## Execução
Todas as tarefas de T0.1 a T6.2 foram executadas em 2026-12-11, com um bloco de evidência por tarefa em `evidence.md`. Os desvios (FR-011, FR-008, emojis de Serviços, D-004) estão registrados na mesma página. Nada foi commitado nem publicado.

## Execução v2 (2026-12-11)
A pedido da Duda ("redesenhar o site inteiro, completamente, a partir do prompt"), as páginas foram recompostas conforme D-101 a D-111 do `design.md`. A v2 também fecha o que a v1 deixou de fora: espaço pessoal, acadêmico, terminal, larguras 1920 e 430, estados do formulário, teste sem JavaScript, amostra maior em EN e o scorecard de 8 critérios. A evidência está em `evidence.md`, na seção "Revisão v2".
