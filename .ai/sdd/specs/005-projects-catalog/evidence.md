# 005 Projects catalog, Evidências
Um bloco por tarefa fechada (Claim, Command, Exit code, Summary, Verdict). Execução por agente em 2026-11-22, autorizada pela Duda a seguir as recomendações do design; cada recomendação adotada fica em "Decisions" do `design.md` como "a confirmar".

### T0.1 Spike da rota-padrão e medição da entrada
- Claim: a rota-padrão é viável e a entrada base é 97,94 KB gzip (folga de 2,06 KB para o +0,5 KB do TD-011).
- Command: `npm run build:prova` e `node scripts/measureBundle.mjs dist-prova`; `test -f .ai/sdd/specs/005-projects-catalog/spike-001.md && grep -n -E "viável|inviável" .ai/sdd/specs/005-projects-catalog/spike-001.md`
- Exit code: 0 (build), 0 (measureBundle), 0 (test/grep)
- Summary: `index-*.js` 97,94 KB gzip; `_prova.html` JS 98,4 KB, CSS 13,7 KB; veredito "viável" no `spike-001.md`; `git status` só com spike, design e evidence.
- Verdict: PASS
