# 004 Profile home — Evidence
**Data:** 2026-12-10

### T1.1 Dados da home
- **Claim:** `src/data/homeData.ts` calcula os números e a atividade recente do conteúdo. Os quatro destaques são os quatro primeiros "Projetos em destaque" do currículo (Juno, Sammy, EcoShop, FinanceApp).
- **Command:** `npx vitest run src/data/homeData.test.ts`
- **Exit code:** 0
- **Summary:**
  - **Destaques:** iguais aos do currículo, e cada um existe no catálogo.
  - **Números:** 12 projetos e 1 estudo de caso; zero é omitido, então filmes e livros não aparecem com as prateleiras vazias.
  - **Atividade:** no máximo 5 itens, em ordem de ano decrescente.
- **Verdict:** passa.

### T1.2 Blocos e cabeçalho
- **Claim:**
  - **Cabeçalho:** foto própria (com `alt`, `width` e `height`) e chamadas "Ver projetos", "Currículo" e "Contato"; o terminal saiu da home.
  - **Ordem dos blocos:** destaques, números, atividade, acesso rápido (com `/pessoal` quando no ar) e GitHub.
  - **Carregamento:** números e atividade estão no mesmo chunk sob demanda da prateleira, que a home pré-carrega.
  - `importers.test.ts` passa a permitir `src/pages/Home.tsx` como leitor de `contact.content` (só a foto).
- **Command:** `npx vitest run src/pages/Workspace.test.tsx src/content/importers.test.ts`
- **Exit code:** 0
- **Summary:** 9 + 7 testes; captura 1440×900 conferida: foto, chamadas, 4 pôsteres, "Em números" e "Atividade recente".
- **Verdict:** passa.

### T1.3 Fechamento
- **Command:** `npx eslint . --max-warnings 0`; `npx tsc --noEmit`; `npx vitest run`; `npm run build:prova && node scripts/measureBundle.mjs dist-prova`; `node scripts/checkDist.mjs dist-prova`; `npx playwright test --project=shell --project=site`
- **Exit code:** 0 em todos
- **Summary:** 2114 testes; 1º acesso com 99,2 KB de JS gzip (meta de 100 KB, folga de 0,8 KB); 60 páginas conferidas; e2e: 340 passaram, inclusive os 2 cliques até currículo, projetos e contato.
- **Verdict:** passa. **Atenção:** a folga do orçamento ficou pequena; a próxima coisa que entrar no chunk de entrada vai estourar a meta.
