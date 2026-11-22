# 007 Resume, academic and contact: revisão geral (revisão de especificação)
**Data:** 2026-11-22 · **Revisor:** agente com contexto novo · **`.status` lido (não alterado):** `tasks:approved`
**Escopo:** `requirements.md` v1.1, `design.md` v1.1, `tasks.md` v1.0, contra `AGENTS.md`, `.ai/steering/*`, specs 002, 003 e 009 e o código atual. Nenhum código nem spec foi editado.

## Veredito
**APROVÁVEL COM RESSALVAS (spec fix needed antes da T1.1).** A cobertura FR → TD → T → V é completa e os IDs são estáveis. A spec **não está implementada** (nada de T1.x a T6.x existe no código). Há 5 contradições que fazem uma tarefa parar ou falhar na execução (G-01 a G-05) e 4 de rastreabilidade ou texto (G-06 a G-09).

## Estado da implementação (evidência)
```
Claim:     Nenhuma tarefa da 007 foi implementada
Command:   for f in src/pages/Contact.tsx src/components/ExpandableText.tsx src/styles/print.css .env.prova e2e/contact.e2e.ts; do test -e $f; echo "$f exit=$?"; done
Exit code: 0 (o laço); cada test devolveu 1
Summary:   os 4 arquivos novos não existem; git grep de semesterAverage|CONTACT_LIMITS|countChars em src = 0 ocorrências; git log não tem commit da 007
Verdict:   PASS (confirmado: não implementada; revisão é só de especificação)
```
```
Claim:     O estado da 003 que a T1.1 exige
Command:   node scripts/status.mjs read 003-content-migration
Exit code: 0
Summary:   saída "tasks:approved"; src/content tem os 8 arquivos da 003 + credits e o registry os lista (a 003 está implementada, T6.1 fechada em 1895a04)
Verdict:   FAIL (a T1.1 manda parar se a 003 não estiver "review:done ou equivalente"; ver G-01)
```
```
Claim:     O código atual coincide com o que o design diz que será removido/ajustado
Command:   grep -n -E "export (function|const)" src/utils/academics.ts src/utils/validateContact.ts; grep -n "import emailjs" src/services/emailService.ts
Exit code: 0
Summary:   courseColumnsVisible e yearProgress existem (serão removidos na T1.3); emailjs é import estático na linha 1 (T1.4 troca por import dinâmico); validateContact sem CONTACT_LIMITS
Verdict:   PASS
```

## Achados por FR e NFR
| ID | Cobertura (design → tarefas → prova) | Achado | Verdict |
| --- | --- | --- | --- |
| FR-001 | TD-009 → T1.1, T2.2 → V-01, V-02 | O Data Model pede "reconhecimentos" e "formação e idiomas" como campos. O `ResumeSchema` real não tem `reconhecimentos` nem formação (vêm de `experiences` (`award`) e de `academics`; só `languages` existe). A T1.1 mapeia, mas o design não diz de onde sai a seção 6 (G-02) | PASS com ressalva |
| FR-002 | TD-007 → T2.1, T2.2, T5.2 → V-03, V-10 | Contradição interna TD-002 x TD-007 (G-03) | FAIL |
| FR-003 | TD-006 → T4.1, T5.3 → V-04, V-11 | OK. `styles.test.ts` tem de fato a isenção `resume.css @media print` (max 7) que a T4.1 remove. `e2e/shots` já é ignorado pelo git (responde TQ-006) | PASS |
| FR-004 | TD-008 → T1.3, T2.3 → V-05 | OK. O schema real de `grade` não tem teto (`min(0)`); a escala 0 a 100 vira teste de varredura na T1.3 (Q-D3), coerente | PASS |
| FR-005 | TD-008 → T1.3, T2.3 → V-05 | OK | PASS |
| FR-006 | TD-009 → T2.2, T3.1 → V-01, V-12 | `ContactSchema.photo` é **obrigatório** (`photo: ImageSchema`), mas FR-006 e o design dizem "foto opcional / ausente = nada" (G-02) | PASS com ressalva |
| FR-007 | → T2.4, T2.5 → V-06, V-07 | O design pede "frase de abertura (conteúdo da 003)" em `/contato`; `ContactSchema` não tem esse campo (só email, servicesEmail, github, linkedin, photo). Conflito de `ContactLinks` com `Services.tsx` (G-04) | FAIL |
| FR-008 | TD-003 → T1.2, T2.5 → V-06, V-07 | OK | PASS |
| FR-009 | TD-001 → T1.4, T2.5, T5.1 → V-07, V-08 | OK | PASS |
| FR-010 | TD-005 → T2.5, T2.6, T5.1 → V-07, V-08 | OK. O `name` atual da armadilha é `website` (existe em `ContactForm.tsx`); a T2.5 o troca, coerente com o design | PASS |
| FR-011 | TD-004 → T1.2, T2.5 → V-06 | OK | PASS |
| FR-012 | TD-001 → T1.4, T1.5, T5.1 → V-09 | OK. `netlify.toml` já tem `SECRETS_SCAN_OMIT_KEYS` com os 3 IDs; `.env.prova` não é ignorado pelo `.gitignore` (só `.env` e `.env.local`), então pode ser comitado como o design quer | PASS |
| FR-013 | Architecture → T2.2, T2.3, T2.4, T3.1 → V-12 | As rotas existem em `routes.ts`. A remoção de `experiencias` e `habilidades` e os 6 redirecionamentos não têm FR no requirements (G-06) | PASS com ressalva |
| FR-014 | TD-002 → T2.6, T5.2 → V-10 | OK | PASS |
| FR-015 | TD-011 → T1.1, T2.7 → V-16 | OK. Emenda aceita implicitamente por `tasks:approved`, mas os cabeçalhos ainda dizem "aguarda aprovação" (G-08) | PASS com ressalva |
| NFR-001 | TD-010 → T2.5, T5.4 → V-13 | Medição de INP/CLS depende da infra `npm run prova` da 002, que existe, mas a 002 ainda não está `review:done` (G-09). "Validação ≤ 200 ms" por `performance.now()` em jsdom é fraca como evidência, mas o V-13 mede de verdade | PASS com ressalva |
| NFR-002 | Segurança → T1.4, T1.5, T5.1 → V-07, V-09 | OK | PASS |
| NFR-003 | → T2.5, T4.1, T5.3, T5.4 → V-11, V-14 | OK | PASS |

## Achados por tarefa
| Tarefa | Horas | Achado |
| --- | --- | --- |
| T1.1 | 2 | Premissa desatualizada e gate impossível (G-01). Resto bem formulado (tabela campo → módulo real) |
| T1.2 a T1.5 | 3, 2, 3, 2 | Bem formuladas, com verificação. T1.3: a frase "82,0; 85,4; 71,8 do mockup, calculados sobre as notas reais" pressupõe que o conteúdo reproduza essas médias; se não reproduzir, o teste só pode comparar com cálculo independente (não é defeito, é cuidado de execução) |
| T2.1 | 3 | Depende da correção do G-03 |
| T2.2 | 4 | Depende de G-02 (seção 6 e foto) |
| T2.3 | 4 | OK |
| T2.4 | 3 | Conflito de `ContactLinks` com `Services.tsx` (G-04); o próprio critério já manda parar |
| T2.5 | 4 | OK |
| T2.6 | 2 | OK |
| T2.7 | 3 | OK (Should) |
| T3.1 | 4 | Efeito em outra spec (G-05): 009 usa `sobre` |
| T4.1 | 4 | OK |
| T5.1 a T5.4 | 4, 3, 3, 4 | OK. T5.4 estende `npm run prova`, que a 008 T6.1 também altera (modo `prova`); ordem entre specs não declarada (G-09) |
| T6.1 | 3 | O comando `git diff --stat main...HEAD -- netlify ...` "sem nada da 008" só vale se a 007 fechar antes da 008 (G-09) |
Soma conferida: 19 tarefas, 60 h, todas entre 2 e 4 h. Toda tarefa tem verificação com comando e `npm run verify`.

## Cobertura (US → FR → TD → T → evidência)
| US | FR | TD | Tarefas | Evidência prevista |
| --- | --- | --- | --- | --- |
| US-001 | FR-001, 002, 006, 013, 014 | TD-007, TD-009, TD-002 | T1.1, T2.1, T2.2, T3.1, T5.2 | V-01, V-02, V-03, V-10, V-12 |
| US-002 | FR-003 | TD-006 | T4.1, T5.3 | V-04, V-11 (PDF lido) |
| US-003 | FR-004, 005 | TD-008 | T1.3, T2.3 | V-05 |
| US-004 | FR-007 a 012 | TD-001 a TD-005 | T1.2, T1.4, T1.5, T2.4 a T2.6, T5.1 | V-06 a V-09 |
| US-005 | FR-015 | TD-011 | T1.1, T2.7 | V-16 |
| (todas) | NFR-001 a 003 | TD-010 | T2.5, T5.4 | V-13, V-14, V-15 |
Nenhum FR sem tarefa; nenhuma tarefa sem FR, exceto T3.1 em sua parte de `experiencias`/`habilidades` (G-06).

## Conformidade com steering e specs
- Rotas só em `routes.ts`, conteúdo em `src/content/`, PT e EN com paridade, sem dado inventado: respeitado (design proíbe campo novo; frase da escala vai ao conteúdo ou a `ui.ts` com a decisão citada).
- Sem segredo: coerente com `tech-stack.md` (EmailJS, IDs públicos, exceção da 001). A parte "sem nenhuma Function" do steering não é violada.
- Sem foto de terceiros: não aplicável; a foto é do `contact.photo`.
- Não há pôster nem capa; 008 não é tocada além de `netlify.toml` (intocável declarado).

## Gaps (só lacunas; nenhum requisito novo)
- **G-01 (spec fix needed: `tasks.md`, Readiness Check e T1.1).** A linha "Hoje `src/content/` só tem `credits.content.ts`" está desatualizada: a 003 está implementada (8 arquivos + registry). O gate da T1.1 exige a 003 "com `review:done` ou equivalente", mas `.status` da 003 é `tasks:approved` e o INDEX diz o mesmo; seguida ao pé da letra, a T1.1 para. Definir o critério real de entrada (por exemplo, `evidence.md` da 003 com T6.1 PASS).
- **G-02 (spec fix needed: `design.md`, Data Model, e `tasks.md` T1.1/T2.2).** Três divergências com o conteúdo real da 003: (a) `contact.photo` é obrigatório, mas FR-006 e o design tratam a foto como opcional; decidir se a foto é renderizada sempre e se o teste "sem foto, sem `<img>`" usa fixture; (b) `reconhecimentos` e `formação` não são campos do `ResumeSchema`, vêm de `experiences` e `academics`, e o design não diz qual fonte alimenta a seção 6; (c) `ContactSchema` não tem "frase de abertura" do `/contato`. Voltar à 003 (D-A do próprio design) ou ajustar o design.
- **G-03 (spec fix needed: `design.md`, TD-007).** TD-002 recusa a classe `js` do `<html>` porque ela é posta pelo boot **antes** do pacote carregar, o que deixaria um formulário morto se o pacote falhar. TD-007 usa exatamente essa classe para aplicar o recorte e mostrar o botão "Mostrar mais": com o pacote falho, o texto ficaria recortado e o botão inerte, violando FR-002. O mesmo critério de TD-002 (ligar por sinal pós-hidratação, como `data-ready`) precisa valer em TD-007.
- **G-04 (spec fix needed: `design.md`, tabela de remoções, e `tasks.md` T2.4).** `src/pages/Services.tsx` (intocável) chama `<ContactLinks email={profile.servicesEmail} emailLabel=... />`. A T2.4 reescreve `ContactLinks` para ler o contato da 003 e "não mostrar `servicesEmail`". As duas coisas colidem. O critério da T2.4 manda parar e perguntar; a decisão (manter a prop `email`, ou criar componente separado) deve entrar na spec antes.
- **G-05 (spec fix needed: `tasks.md` T3.1 e acordo com a 009).** A 009 (DQ-001) aponta `whoami` para `/sobre` ou `/curriculo`, e `sectionViews` do terminal usa as entradas removidas. A TQ-002 trata do `git grep`, mas não define quem corrige o terminal se a 007 vier primeiro (a 009 declara a 008, não a 007, como intocável nessa área). Registrar a ordem 007 → 009 ou a exceção.
- **G-06 (spec fix needed: `requirements.md`, emenda, ou declarar em `design.md` que é decisão só de design).** Os 301 de `/experiencias` e `/habilidades` e a saída dessas rotas (Q-D1) aparecem só em "Decisões da Duda" do design e na T3.1; nenhum FR/US do requirements os cobre (FR-006 cobre só o `sobre`).
- **G-07 (spec fix needed: `design.md`, Requirements Mapping).** A tabela V-12 e a T3.1 testam redirecionamentos 301 por `headers.test.ts`/`serveDist.test.ts`; confirmar que `serveDist` honra `netlify.toml` fica como "se não, estender" sem estimativa. Se for preciso estender, a T3.1 (4 h) estoura. O próprio texto já manda parar; falta só registrar o risco.
- **G-08 (spec fix needed: `tasks.md` cabeçalho, `requirements.md` Status).** `tasks.md` diz "Status: draft (aguarda aprovação)" e "emenda FR-015 pede aceite", enquanto o `.status` é `tasks:approved`. Os cabeçalhos devem refletir o `.status` (única fonte de verdade).
- **G-09 (spec fix needed: `tasks.md`, dependências entre specs).** Não está declarada a ordem 007 x 008 sobre os arquivos comuns: `netlify.toml` (007 acrescenta 301; 008 T5.1 remove `[functions]`), modo `prova` do `vite.config.ts` e `npm run prova` (007 T1.5 e T5.4; 008 T6.1), `checkDist.mjs`, e o `git diff` da T6.1 "sem nada da 008". Também a 002 não está `review:done` (D-B do design cita só "depois da 003").

## Pendências que não são gap da spec
- Três ações manuais da Duda (domínios no painel do EmailJS, template, variáveis no Netlify): estão listadas; nenhuma tarefa as presume feitas.
- `.status` **não** foi promovido nem alterado.
