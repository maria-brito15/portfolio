# 013 Visual refactor — Requirements
**Versão:** 1.0 · **Data:** 2026-12-10 · **Origem:** Duda no chat (2026-12-10), depois da 012: "this looks NOTHING like the sites i told you", "everything currently looks so broken and weird, just refactor the whole thing", com a delegação de aprovação dada antes ("you have the permission to approve stuff").

## Contexto (o que estava quebrado, visto nas capturas de 2026-12-10)
- A home (`/`) não tem CSS: as classes `dash-*`, `quick-*` e `featured-*` perderam as regras numa limpeza anterior; os links saem colados, aparecem marcadores de lista e "##".
- O corpo inteiro usa a fonte mono (`body { font-family: var(--font-mono) }`), herdada do visual de terminal; o cabeçalho usa a sans. Resultado: duas identidades na mesma tela.
- `/pessoal` mostra só o título: filmes e livros estão vazios e o índice some sem estado vazio.
- O currículo é um bloco denso de texto mono pequeno.

## Requisitos funcionais
- **FR-001 (Must)** THE SYSTEM SHALL usar a sans (IBM Plex Sans) como fonte de leitura em todas as páginas, menos o terminal; a mono fica para metadados curtos (datas, stack, rótulos), código e o terminal.
- **FR-002 (Must)** THE SYSTEM SHALL mostrar a home como página de abertura de site de cinema: destaque (nome, papel, resumo, ações), prateleira de pôsteres dos projetos em destaque (capa 2:3, nome, nota em estrelas), acesso rápido e números do GitHub, só com dado existente.
- **FR-003 (Must)** IF o hub `/pessoal` não tiver nenhuma seção com itens, THE SYSTEM SHALL mostrar um estado vazio que explica que as estantes ainda serão preenchidas (008, P-008-f), em PT e EN.
- **FR-004 (Should)** THE SYSTEM SHALL dar ao currículo, ao acadêmico e ao contato a mesma hierarquia das outras páginas: largura de leitura, títulos de seção de catálogo (012, FR-006), cartões com respiro.
- **FR-005 (Must)** Nada de conteúdo, rota ou texto de interface muda, salvo o texto do estado vazio do FR-003.

## Não funcionais
- **NFR-001** As regras da 002 e da 012 continuam: tokens, sem degradê, sem fonte nova, contraste AA, foco visível, sem rolagem horizontal de 360 a 1920 px, `prefers-reduced-motion`.
- **NFR-002** `npm run verify` e `npx playwright test --project=shell` verdes.

## Fora do escopo
Pôster com imagem, busca, abas no detalhe do projeto, reescrever componentes do terminal.
