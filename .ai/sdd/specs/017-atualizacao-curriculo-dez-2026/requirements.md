# 017 Atualização do currículo (dezembro de 2026) — Requirements
**Versão:** 1.0 · **Data:** 2026-12-11 · **Origem:** mensagem da Duda no chat em 2026-12-11, com a lista de mudanças tirada dos currículos atuais dela (texto em português).

## Autorização
A Duda autorizou no chat, em **2026-12-11**, por escrito: "você pode criar a spec, promover requirements, design e tasks para approved, implementar, atualizar testes e verificar, tudo nesta sessão, sem parar para me pedir aprovação. Esta autorização vale só para esta spec." O `.status` vai direto para `tasks:approved` com base nesta autorização. A autorização **não** cobre: commit, push, deploy ou qualquer outra spec. Onde faltar informação, a regra dela é: o que não foi informado fica **ausente**, nunca estimado; a decisão vai para o `design.md` e para o relatório.

## Precedência sobre specs anteriores (princípio 10)
- **Spec 011, FR-007** dizia "Ciência da Computação 2025/1 – 2025/2 (fim 2025)". A Duda corrigiu em 2026-12-11: Ciência da Computação vai de 2025/1 a **2026/1** (3 períodos) e Engenharia de Software começa em 2026/2 (1 período concluído); são **4 períodos concluídos** e ela cursa o 5º em 2027/1. Esta spec substitui a FR-007 da 011; a 011 recebe uma nota apontando para cá (a FR-007 original fica no texto, para a história não sumir).
- **Spec 011, "Fora do escopo"**, dizia que o LinkedIn ficaria ausente. Esse item já não valia (o site mostra o LinkedIn do contato da 003). Esta spec corrige o endereço.
- **Spec 003 (schema de projeto)**: `start` era obrigatório. Esta spec o torna opcional (FR-006), porque três projetos novos não têm data informada e a Duda proibiu estimar.
- **Spec 005 (catálogo)**: os projetos sem data entram num grupo próprio no fim da lista (FR-007).

## Requisitos funcionais
- **FR-001 (Must)** O LinkedIn do contato passa a ser `https://www.linkedin.com/in/maria-eduarda-p-brito-a18064358/` em todo lugar do site e do README. O arquivo do site antigo (`docs/site-original/`) é registro histórico e não muda.
- **FR-002 (Must)** Formação: o programa `cc` termina em 2026; a linha do tempo diz que Ciência da Computação vai até 2026/1 e Engenharia de Software começa em 2026/2; o semestre 02/2026 (`es`) deixa de estar em andamento; entra o semestre 01/2027 (`es`) em andamento, sem disciplinas. Disciplinas e notas de 02/2026 não foram informadas: ficam ausentes.
- **FR-003 (Must)** Um semestre concluído sem disciplinas informadas mostra um texto próprio (não "nenhuma disciplina concluída ainda"), em PT e EN.
- **FR-004 (Must)** Competências: C# em Linguagens; "C/C++" vira "C" e "C++" (o schema permite itens separados); grupo novo "Sistemas embarcados" (`embedded`) com Arduino, Programação em C/C++ para microcontroladores, MIT App Inventor e Bluetooth. Nenhum item novo tem `since`/`source`.
- **FR-005 (Must)** Um nome de competência que é texto (não nome próprio de tecnologia) pode ter versão PT e EN; nome próprio continua um texto só.
- **FR-006 (Must)** `start` do projeto passa a ser opcional. Sem `start`, `dateLabel` e `versions` são proibidos (não há ano a que se referir).
- **FR-007 (Must)** Projeto sem data: no catálogo, vai para o grupo "Sem data" / "Undated", depois do ano mais antigo, na ordem do conteúdo, com a nota de ordem indeterminada quando há mais de um; não aparece em filtro de ano (o filtro de ano só lista anos que existem); o cartão e a ficha do detalhe não mostram período; o terminal mostra "sem data" / "undated" no lugar do ano.
- **FR-008 (Must)** Projetos acadêmicos novos, em PT e EN, sem repositório: (a) Jogo da Memória com Arduino e App Inventor; (b) Sistema de Gerenciamento de Pessoas; (c) Simulador de Conta Bancária; (d) ChatApp. Texto só com os fatos da mensagem da Duda.
- **FR-009 (Must)** Planoriza: a descrição atual fica; Bootstrap entra na stack. A descrição alternativa da Duda fica registrada no `design.md` (D-006) para ela escolher depois.
- **FR-010 (Must)** Currículo: C# em "Linguagens de programação"; área nova "Sistemas embarcados" (Arduino, C/C++); o resumo cita a base em C, C++ e C#, sistemas embarcados com experiência prática em Arduino e a formação com 4 períodos concluídos. Sem telefone.
- **FR-011 (Must)** Todo texto novo em PT e EN. A Duda escreveu em português: o inglês desta spec é tradução do Claude e fica marcado "a revisar" no código e listado no `evidence.md`.

## Não funcionais
- **NFR-001** Nada de dado inventado: datas e links não informados ficam ausentes.
- **NFR-002** `content:check`, `typecheck`, `lint`, `test` e `verify` com exit 0.
- **NFR-003** Paridade PT/EN mantida (testes de paridade verdes).

## Fora do escopo
- Trocar o arquivo do currículo (não existe PDF no repositório: o currículo é a página `/curriculo`, salva em PDF pela impressão do navegador).
- Frase curta, papel, equipe e nota dos projetos novos (005): continuam da Duda.
- Ligar os projetos novos à lista "por ano" da página Acadêmico.
- Atualizar `src/data/*` antigos que só servem de referência de migração, além do LinkedIn de `src/data/profile.ts` (que ainda é usado pela página de Serviços, pelos links de contato e pela mensagem do console).

## Success Metrics
- [ ] Os 4 projetos novos aparecem no catálogo e no detalhe nos dois idiomas; os sem data, no grupo "Sem data".
- [ ] Nenhum `linkedin.com/in/maria-eduarda-brito-a18064358` fora de `docs/site-original/` e das specs antigas.
- [ ] As cinco verificações com exit 0.
