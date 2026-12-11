# PROMPT MASTER — REDESIGN 016
# Immersive Cinematic Portfolio Experience

**Projeto:** Duda Brito — Portfolio de Engenharia de Software  
**Repositório:** `portfolio-react-vite`  
**Escopo:** redesign completo de UX/UI, direção de arte, interação, arquitetura de apresentação e refatoração estrutural necessária  
**Spec sugerida:** `016-immersive-cinematic-experience` (confirme o maior prefixo existente antes de criar)  
**Modo de trabalho:** execução autônoma, incremental, com SDD, inspeção visual e evidências  

---

# 0. INSTRUÇÃO PRINCIPAL E AUTORIZAÇÃO

Você recebeu autorização explícita da Duda para realizar um redesign profundo e refatorar tudo o que for necessário para alcançar o objetivo desta especificação. Não trate a implementação visual atual como algo que precisa ser preservado por inércia. Preserve as decisões de produto, os dados verdadeiros, as rotas, os comportamentos essenciais e as garantias de qualidade; refaça livremente a apresentação, a composição, os componentes, a organização dos estilos e a arquitetura de interface quando isso produzir uma solução substancialmente melhor.

A autorização abrange:

- Refatorar ou substituir componentes de apresentação existentes.
- Reorganizar a estrutura de páginas e layouts.
- Redesenhar integralmente a home e todas as páginas secundárias.
- Reorganizar os CSS e remover estilos legados realmente sem uso.
- Criar, dividir, fundir ou remover componentes de interface.
- Melhorar a arquitetura de navegação, feedback e estados interativos, mantendo contratos de rota e comportamento.
- Criar novos componentes de design system quando houver padrões reais.
- Reconsiderar a composição visual de cada seção, sem obrigação de manter o layout atual.
- Fazer as alterações de código necessárias para entregar a experiência especificada, em vez de parar após uma auditoria ou proposta.

Esta autorização **não** significa liberdade para inventar fatos, dados, projetos, notas, experiências, resultados, integrações, depoimentos, imagens reais de produtos ou funcionalidades. Também não autoriza publicar, fazer deploy, alterar a branch, executar `git commit`, fazer `git push`, expor segredos ou adicionar dependências sem justificativa.

A Duda quer que você tome decisões de design e engenharia com autonomia. Não interrompa o trabalho para pedir aprovação de escolhas ordinárias de composição, espaçamento, hierarquia, comportamento de hover ou organização de componentes. Quando houver uma lacuna factual, não invente: omita o dado, mantenha o comportamento existente ou registre uma pendência concreta.

**A autorização desta solicitação permite elaborar a nova spec e executar o plano de tarefas desta iniciativa por delegação da Duda.** Registre a origem da autorização na spec e no histórico de status conforme as convenções do projeto. Não altere silenciosamente specs antigas aprovadas.

---

# 1. RESULTADO QUE PRECISA SER ENTREGUE

Não quero uma simples atualização de cores. Não quero um site com os mesmos cartões, mas com mais sombra. Não quero uma aplicação que pareça um dashboard administrativo com pôsteres decorativos. Não quero animações adicionadas indiscriminadamente para dar a impressão de sofisticação.

Quero uma transformação perceptível e coerente de todo o produto.

O portfólio deve ser percebido como uma experiência digital autoral que combina:

1. **A atmosfera e o poder visual do cinema:** composição, escala, imagens, ritmo, contraste, expectativa e sensação de descoberta.
2. **A qualidade editorial de uma publicação de cultura:** tipografia, hierarquia, leitura, ritmo entre seções, imagens e conteúdo cuidadosamente organizado.
3. **A usabilidade de um produto digital maduro:** navegação previsível, feedback preciso, consistência, estados completos, acessibilidade e performance.
4. **A credibilidade de um portfólio de engenharia:** evidências técnicas fáceis de encontrar, projetos bem documentados, informações confiáveis e leitura rápida por recrutadores.

O resultado precisa ser ao mesmo tempo:

- Visualmente impressionante.
- Bonito e expressivo.
- Imersivo sem ser confuso.
- Interativo sem ser cansativo.
- Cinematográfico sem virar um site de streaming genérico.
- Profissional sem parecer frio ou corporativo.
- Divertido de explorar sem parecer um jogo.
- Sofisticado sem perder legibilidade.
- Rápido sem sacrificar a direção artística.
- Responsivo sem parecer uma versão comprimida do desktop.

## 1.1 Objetivo emocional

A experiência deve provocar três reações progressivas:

- **Primeiros segundos:** “Isso tem uma identidade visual muito própria.”
- **Primeira navegação:** “É prazeroso explorar; tudo parece bem pensado.”
- **Depois de ler um projeto:** “Além de bonito, este portfólio apresenta trabalho real com clareza e profundidade.”

O visual deve criar vontade de continuar explorando, mas nunca esconder a informação profissional que o visitante veio buscar.

## 1.2 Objetivo funcional

O portfólio continua sendo, antes de tudo, um portfólio de engenharia de software. O visitante deve conseguir entender quem é a autora, encontrar projetos, acessar estudos de caso, consultar o currículo e entrar em contato rapidamente.

O princípio de produto já aprovado continua valendo: **o conteúdo profissional deve poder ser escaneado em aproximadamente 60 segundos**. A camada cinematográfica amplifica a apresentação; ela não pode competir com a informação.

---

# 2. CONTEXTO REAL DO REPOSITÓRIO — LEIA ANTES DE MEXER

Este prompt foi preparado a partir do ZIP `portfolio-react-vite-main(1).zip`. Confirme tudo no checkout atual, pois o repositório pode ter evoluído depois da geração deste documento.

## 2.1 Stack identificada

- React 19.
- Vite 6.
- TypeScript 6 em modo estrito.
- CSS puro com design tokens.
- Roteador próprio baseado em History API.
- Conteúdo em arquivos TypeScript tipados e validados com Zod.
- Vitest + Testing Library.
- Playwright.
- Pré-renderização estática por rota.
- Netlify.
- EmailJS para o formulário de contato.

Não migre a stack por preferência pessoal. Não introduza Tailwind, shadcn/ui, Material UI, Chakra, Framer Motion, GSAP, Lenis ou outro pacote apenas porque seria conveniente. A stack atual é deliberadamente pequena e deve permanecer assim enquanto entregar o resultado.

## 2.2 Estrutura existente

A estrutura observada inclui:

- `src/pages/`: páginas e experiências de rota.
- `src/components/`: componentes de interface compartilhados e componentes de domínio.
- `src/components/shell/`: header, menu, footer, idioma, tema e casca do site.
- `src/components/catalog/`: capas, cartões, filtros, notas e rubrica dos projetos.
- `src/components/case/`: blocos, índice, cabeçalho e conteúdo dos estudos de caso.
- `src/components/personal/`: estantes, livros, filmes, música, teatro e peças editoriais.
- `src/components/ui/`: primitives visuais já existentes.
- `src/content/`: conteúdo profissional e pessoal tipado e validado.
- `src/data/`: rotas, seções, perfil, home, currículo e dados derivados.
- `src/i18n/`: PT/EN e textos de interface.
- `src/styles/`: tokens, shell, base, catálogo, home, currículo, contato, pessoal e demais estilos.
- `src/terminal/`: experiência de terminal separada.
- `scripts/`: validação, pré-render, bundle, Lighthouse, INP e segurança.
- `e2e/`: testes end-to-end.
- `.ai/steering/` e `.ai/sdd/`: regras e especificações do produto.

Esta estrutura pode mudar quando necessário. O importante é manter separação clara entre conteúdo, domínio, apresentação, navegação, internacionalização e estilos.

## 2.3 Rotas que precisam ser inventariadas e verificadas

Confirme as rotas no `src/data/routes.ts`; o inventário observado inclui:

- Home: `/` e `/en`.
- Projetos: `/projetos` e `/en/projects`.
- Detalhes dinâmicos: `/projetos/:slug` e `/en/projects/:slug`.
- Estudos de caso: `/estudos-de-caso/whatsapp-dispatcher` e equivalente em inglês.
- Currículo: `/curriculo` e `/en/resume`.
- Acadêmico: `/academico` e `/en/academics`.
- Contato: `/contato` e `/en/contact`.
- Serviços: `/servicos` e `/en/services`.
- GitHub: `/github` e `/en/github`.
- Agora: `/agora` e `/en/now`.
- Setup: `/setup` e `/en/uses`.
- Hub pessoal: `/pessoal` e `/en/personal`.
- Livros, filmes, música e teatro dentro do espaço pessoal.
- Terminal: `/terminal` e `/en/terminal`.
- Página 404 e páginas auxiliares.
- Rota de prova `/_prova`, somente para build/teste conforme a implementação existente.

Não remova rotas só porque não aparecem no menu. Não exponha automaticamente rotas ocultas ou em rascunho. O estado de publicação está em `src/data/routeStatus.ts`; respeite-o.

## 2.4 Dados e conteúdo

Conteúdo real é fonte única em `src/content/`, `src/data/` e arquivos relacionados. Componentes não devem conter textos factuais duplicados.

Preserve:

- Projetos e descrições existentes.
- Datas confirmadas e a regra de precisão temporal.
- Notas e critérios reais.
- Stack, papéis, equipe e status efetivamente registrados.
- Capturas de tela existentes.
- Experiências e formação.
- Links e informações de contato.
- Conteúdo PT/EN.
- Schemas de validação.

Não crie novas notas para preencher cartões. Não invente estatísticas do GitHub. Não transforme ausência de informação em números simulados.

## 2.5 Ativos visuais encontrados

No ZIP foram encontrados, entre outros:

- `public/assets/portfolio.jpeg`.
- `public/assets/og-image.png`.
- `public/cases/becas/`.
- `public/cases/ecoshop/`.
- `public/cases/agape/`.
- Fontes IBM Plex Sans e IBM Plex Mono locais, com licença incluída.

Faça inventário do conteúdo e da qualidade dos ativos antes de escolher imagens. Use fotografias próprias e capturas reais dos projetos. Não substitua capturas verdadeiras por imagens que simulem interfaces que o projeto não possui.

---

# 3. REGRAS DO PRODUTO E DECISÕES QUE NÃO PODEM SER QUEBRADAS

Leia integralmente, antes de codificar:

1. `AGENTS.md`.
2. `.ai/steering/product.md`.
3. `.ai/steering/principles.md`.
4. `.ai/steering/conventions.md`.
5. `.ai/steering/tech-stack.md`.
6. `.ai/sdd/INDEX.md`.
7. O `.status`, `requirements.md`, `design.md`, `tasks.md` e `evidence.md` das specs relevantes.

As specs aprovadas observadas incluem 002 a 009, 011, 012, 013, 014 e 015. Confirme os status no checkout atual.

## 3.1 Fonte de verdade

O `.status` de cada spec é a fonte de verdade. `INDEX.md` é apenas um painel. Não altere specs antigas aprovadas em silêncio. Quando uma decisão nova substituir uma decisão antiga, registre a relação de precedência na nova spec e documente a atualização necessária.

## 3.2 Identidade atualmente aprovada

A spec 015 determina o tema escuro padrão com a paleta:

- Fundo: `#14181c`.
- Superfície: `#1f262d`.
- Texto: `#e8eef4`.
- Texto secundário: `#9ab0c3`.
- Acento verde: `#00e054`.
- Acento laranja: `#ff8000`.
- Acento azul: `#40bcf4`.

A especificação também define:

- Header fino e escuro.
- Menu em caixa alta, com espaçamento de letras.
- Pôsteres com cantos discretos e contorno interno sutil.
- Contorno verde no hover e foco.
- Estrelas preenchidas verdes.
- Estatísticas em faixa horizontal com números destacados.
- Títulos de seção como cabeçalhos de catálogo.
- Ação primária verde e ação secundária contornada.
- Tema claro disponível.

**Não use a paleta coral/preta sugerida em rascunhos anteriores.** A spec 015 e os tokens atuais são a base vigente, salvo se uma mudança for proposta, fundamentada, documentada e aprovada pela delegação desta iniciativa.

Use `src/styles/tokens.css` como fonte única de cores e decisões visuais globais. Não espalhe valores hex literais pelos estilos.

## 3.3 Tipografia

As fontes atuais são IBM Plex Sans e IBM Plex Mono locais.

Direção vigente:

- IBM Plex Sans: leitura, títulos, conteúdo, navegação e interface.
- IBM Plex Mono: metadados curtos, datas, rótulos técnicos, código e terminal.

Não transforme o site inteiro em fonte mono. Não adicione uma família tipográfica externa sem demonstrar benefício, licença, impacto de carregamento e aprovação documentada.

## 3.4 Restrições de identidade

O produto pode usar convenções de sites de cinema, além da paleta e de padrões de layout aprovados na spec 015. Não deve parecer um clone ou uma página oficial do Letterboxd, IMDb, Rotten Tomatoes, A24, MUBI ou Criterion.

Não use:

- Logos, marcas, ícones exclusivos, selos ou nomes dessas plataformas como identidade própria.
- O trio de círculos do Letterboxd.
- O selo amarelo ou marca IMDb.
- Tomate, selo Fresh/Rotten ou Tomatometer.
- Pôsteres de filmes de terceiros como decoração.
- Cópias exatas de páginas ou layouts proprietários.

A inspiração é de linguagem visual e arquitetura de informação, não de imitação literal.

## 3.5 Princípios permanentes

- Conteúdo é dado, não texto hardcoded nos componentes.
- Conteúdo principal precisa existir no HTML pré-renderizado sem JavaScript.
- WCAG 2.1 AA é requisito.
- Navegação completa por teclado.
- Imagens com alt descritivo, dimensões explícitas e carregamento apropriado.
- Nunca fazer hotlink de imagem de terceiros.
- Ativos externos precisam de licença e atribuição registradas.
- Nenhum segredo no cliente ou repositório.
- Nada de fatos inventados.
- `/pessoal` não deve disputar a prioridade da home profissional.
- O terminal fica fora da navegação principal e não interfere no escaneio da home.

---

# 4. REFERÊNCIAS — ESTUDE, COMPARE E EXTRAIA PRINCÍPIOS

Abra as referências no navegador, observe desktop e mobile, explore pelo menos a home e uma página interna relevante. Não copie a interface. Faça uma análise curta de cada site: o que será aproveitado, o que não combina com o portfólio e como adaptar o princípio para uma identidade própria.

## 4.1 Letterboxd — catálogo, descoberta e linguagem de acervo

**Referência:** https://letterboxd.com/  
**Guia de recursos:** https://letterboxd.com/welcome/  

Estude:

- Como o catálogo cria uma sensação de acervo explorável.
- Relação entre pôster, título, avaliação e metadados.
- Hierarquia entre conteúdo principal e informações complementares.
- Organização de perfis e estatísticas.
- Densidade de informação sem transformar a página em tabela administrativa.
- Como os elementos de avaliação se mantêm reconhecíveis em tamanhos pequenos.

Adapte:

- Uma prateleira de projetos com pôsteres próprios.
- Metadados curtos, limpos e fáceis de escanear.
- Estatísticas com hierarquia.
- Estados de hover e foco consistentes.
- Sensação de catálogo vivo, mesmo sem funcionalidades sociais.

Não copie páginas, nomes de seção, símbolos, ícones, logo ou estrutura exata.

## 4.2 A24 — direção de arte cinematográfica

**Referência:** https://a24films.com/  
**Catálogo:** https://a24films.com/films  
**Referência de captura/design:** https://www.siteinspire.com/website/8655-a24-films  

Estude:

- Como uma imagem forte pode organizar a composição de uma página.
- Uso de escala, contraste, espaço negativo e tipografia.
- Ritmo de apresentação de conteúdo visual.
- Como a identidade editorial permanece presente sem encher a tela de cartões.
- Diferença entre uma página de campanha, um catálogo e uma página de detalhe.
- Como imagens e títulos podem criar atmosfera.

Adapte:

- Abertura com presença e personalidade.
- Uso intencional dos ativos reais do portfólio.
- Backdrops visuais discretos e relacionados ao projeto.
- Composição editorial em vez de uma sequência de caixas iguais.
- Variação de escala e ritmo entre seções.

Não adote a estética de campanha de cinema em detrimento da clareza do currículo ou dos dados técnicos.

## 4.3 MUBI Notebook — ritmo editorial e conteúdo aprofundado

**Referência:** https://mubi.com/en/notebook  
**Revista:** https://mubi.com/en/notebook/magazine  

Estude:

- Hierarquia de artigos e matérias.
- Relação entre títulos, imagens, subtítulos e corpo do texto.
- Ritmo de leitura em páginas longas.
- Como criar seções editoriais distintas sem perder unidade.
- Como equilibrar imagens, legendas, citações e texto.

Adapte especialmente aos estudos de caso, à página pessoal e às narrativas técnicas.

Não transforme todas as páginas em artigos longos; o visitante profissional precisa escanear os pontos principais.

## 4.4 The Criterion Collection — catálogo e metadados

**Referência:** https://www.criterion.com/  
**Catálogo:** https://www.criterion.com/shop/browse/list  

Estude:

- Como um catálogo grande organiza informação.
- Relação entre filtros, resultados e metadados.
- Legibilidade de listas e grades.
- Hierarquia entre título e dados secundários.
- Como as páginas de detalhe apresentam informações sem confusão.

Adapte ao catálogo de projetos, aos filtros já existentes e à ficha técnica dos projetos.

## 4.5 IMDb — hierarquia factual e detalhe

**Referência:** https://www.imdb.com/  

Estude apenas princípios gerais:

- Como localizar rapidamente os fatos centrais de uma obra.
- Hierarquia de título, resumo, data, equipe e informações complementares.
- Como organizar dados densos em blocos escaneáveis.

Adapte à ficha de engenharia: período, stack, papel, equipe, status, repositório, demonstração, decisões e evidências.

Não copie a escala de nota, o selo, as cores ou os elementos de marca do IMDb. As notas deste portfólio seguem a rubrica de engenharia já definida no próprio projeto.

## 4.6 Rotten Tomatoes — leitura resumida de avaliação

**Referência:** https://www.rottentomatoes.com/  

Estude apenas a ideia de síntese visual de avaliação:

- Como um sinal resumido pode ser percebido rapidamente.
- Como uma avaliação resumida pode ser acompanhada de explicação.
- Como distinguir síntese e evidência detalhada.

Adapte à nota de engenharia existente, com critérios explicados e dados reais.

Não use tomate, cores, ícones, palavras ou selos característicos da marca.

## 4.7 Linear — disciplina de interface e acabamento

**Referência:** https://linear.app/  

Estude:

- Consistência entre superfícies e componentes.
- Densidade visual controlada.
- Hierarquia tipográfica.
- Estados de interação discretos.
- Precisão de alinhamentos, divisores e espaçamentos.
- Como uma interface pode parecer premium sem ornamentação excessiva.

Adapte o rigor de produto ao portfólio, sem transformar o site em uma ferramenta SaaS.

## 4.8 Apple Human Interface Guidelines — movimento

**Referência:** https://developer.apple.com/design/human-interface-guidelines/motion  

Use como princípio de interação:

- Movimento precisa explicar mudança, fornecer feedback ou orientar atenção.
- Animações devem ser breves e precisas.
- O movimento não pode ser a única forma de comunicar informação.
- Respeite preferências de movimento reduzido.

## 4.9 Core Web Vitals — desempenho percebido

**Referência:** https://web.dev/articles/defining-core-web-vitals-thresholds  

Preserve os limites já aprovados pelo projeto:

- LCP ≤ 2,5 s.
- INP ≤ 200 ms.
- CLS ≤ 0,1.

Use percentis e condições de medição coerentes; não declare que métricas de laboratório representam dados reais de campo.

## 4.10 Referências visuais complementares

Pesquise, se necessário, galerias como:

- https://www.siteinspire.com/
- https://www.awwwards.com/
- https://godly.website/
- https://www.behance.net/

Use-as para descobrir composição e direção de arte. Não as trate como garantia automática de boa UX, acessibilidade ou performance.

## 4.11 Entregável da pesquisa

Antes de implementar, inclua em `design.md` uma matriz com:

| Referência | Princípio observado | Aplicação no portfólio | O que NÃO copiar |
|---|---|---|---|
| Letterboxd | Catálogo e descoberta | Pôsteres, notas e metadados | Marca, ícones e telas literais |
| A24 | Direção de arte cinematográfica | Hero, imagens e ritmo | Campanha promocional genérica |
| MUBI Notebook | Editorial | Estudos de caso e conteúdo pessoal | Artigo longo em toda página |
| Criterion | Catálogo e ficha técnica | Projetos e filtros | Densidade desnecessária |
| IMDb | Hierarquia factual | Detalhe e créditos | Identidade visual e selos |
| Rotten Tomatoes | Síntese de avaliação | Nota explicada | Tomate, Fresh/Rotten e identidade |
| Linear | Precisão de interface | Componentes e estados | Aparência de SaaS |
| Apple HIG | Movimento intencional | Transições e feedback | Movimento ornamental |

A pesquisa precisa resultar em decisões concretas. Não basta escrever que “o site será inspirado em A24 e Letterboxd”.

---

# 5. DIREÇÃO CRIATIVA PROPOSTA

## 5.1 Conceito

Crie uma identidade própria com a seguinte tese visual:

**“A private screening room meets a beautifully curated engineering archive.”**

Em português: uma sala de exibição particular que também funciona como arquivo cuidadosamente curado de trabalho de engenharia.

O site deve unir:

- A sensação de entrar em uma sessão de cinema.
- A organização de um catálogo editorial.
- A clareza de uma publicação técnica.
- A precisão de um produto digital.

Não represente literalmente uma sala física com cadeiras, cortinas, claquete ou rolos de filme em todos os lugares. A referência deve estar na linguagem visual, no contraste, no ritmo, na composição e na experiência.

## 5.2 Personalidade

Palavras-chave:

- Autoral.
- Cinematográfica.
- Precisa.
- Editorial.
- Expressiva.
- Curiosa.
- Elegante.
- Moderna.
- Confiante.
- Humana.

Evitar:

- Neon cyberpunk gratuito.
- Gradientes em todas as superfícies.
- Glassmorphism sem função.
- Glow excessivo.
- Bordas arredondadas em tudo.
- Cards repetidos sem hierarquia.
- Animações constantes.
- Texto em caixa alta em todos os lugares.
- Tipografia minúscula por estética.
- Layout de dashboard administrativo.
- Visual genérico de template de portfólio.
- Uma home que parece um streaming de filmes real.

## 5.3 Hierarquia cromática

Use os tokens existentes como sistema central.

O verde pode ser o acento mais reconhecível, mas não deve preencher indiscriminadamente todos os elementos. O laranja e o azul devem ter papéis secundários bem definidos, não funcionar como decoração aleatória.

Defina semanticamente:

- Ação primária.
- Link e foco.
- Avaliação e estrela.
- Informação técnica.
- Aviso/estado.
- Superfície elevada.
- Divisor.
- Estado desabilitado.

Cada cor precisa de um papel consistente. Todos os pares de contraste devem ser cobertos pelos testes existentes.

## 5.4 Composição

Explore uma composição de 12 colunas no desktop, com limites de leitura e margens consistentes. Não obrigue todos os conteúdos a ocupar a mesma largura.

Crie uma escala de largura:

- Conteúdo editorial estreito para leitura longa.
- Conteúdo padrão para páginas institucionais.
- Conteúdo largo para catálogo, galeria e estatísticas.
- Conteúdo de destaque para hero e detalhe de projeto.

Use CSS Grid e Flexbox com layouts explícitos. Evite posicionamento absoluto para estruturar conteúdo essencial.

## 5.5 Ritmo visual

Alterne intencionalmente:

- Seções densas e seções abertas.
- Blocos editoriais e grades.
- Informação rápida e conteúdo aprofundado.
- Títulos grandes e metadados discretos.
- Imagens em destaque e texto de leitura.

Não use a mesma estrutura de “título + parágrafo + três cards” em todas as páginas.

---

# 6. SISTEMA DE DESIGN — ESPECIFICAÇÃO

Refatore o design system para que a interface seja visualmente consistente, fácil de evoluir e capaz de sustentar páginas com composições diferentes.

## 6.1 Tokens

Revisar e documentar tokens para:

- Cores semânticas.
- Tipografia.
- Escalas de espaçamento.
- Larguras de conteúdo.
- Grid e gutters.
- Breakpoints.
- Raios.
- Bordas.
- Elevação/sombras.
- Transições.
- Camadas e z-index.
- Dimensões de controles.
- Proporções de mídia.

Não crie dezenas de tokens que ninguém usa. Cada token deve representar uma decisão reutilizável.

Centralize as cores em `tokens.css` ou no local que o refactor definir como fonte única. Atualize os testes que verificam tokens e cores, sem enfraquecê-los.

## 6.2 Tipografia

Defina uma escala tipográfica responsiva e documentada:

- Display/hero.
- H1.
- H2.
- H3.
- Título de card.
- Corpo principal.
- Corpo secundário.
- Legenda.
- Metadado mono.
- Label de interface.

Utilize `clamp()` quando apropriado, sem produzir saltos excessivos entre breakpoints.

Regras:

- Títulos devem ter presença, sem prejudicar leitura.
- Corpo deve ter tamanho confortável.
- Linhas longas devem respeitar largura de leitura.
- Metadados devem ser discretos, mas legíveis.
- Não usar mono para parágrafos extensos.
- Não reduzir fonte só para caber tudo na mesma linha.

## 6.3 Espaçamento

Use uma escala coerente, preferencialmente baseada em múltiplos de 4 ou 8 px, respeitando os tokens existentes.

Documente padrões de:

- Espaço entre label e título.
- Espaço entre título e conteúdo.
- Espaço entre seções.
- Padding de cartão.
- Gap de grade.
- Gutter lateral.
- Distância entre controles.

O espaçamento deve produzir hierarquia; não pode ser apenas “mais padding”.

## 6.4 Superfícies e profundidade

Crie níveis claros de superfície:

- Canvas principal.
- Superfície de seção.
- Superfície interativa.
- Superfície elevada/overlay.
- Superfície de conteúdo selecionado.

Use bordas e sombras com parcimônia. A profundidade precisa ajudar a entender hierarquia, não decorar todos os elementos.

## 6.5 Primitives e componentes

Avalie e refatore, quando necessário, os primitives existentes em `src/components/ui/`.

O sistema deve cobrir, de forma acessível:

- Button / link-action.
- Icon button.
- Section heading.
- Badge / chip.
- Metadata row.
- Card/surface.
- Divider.
- Data table.
- Empty state.
- Loading state.
- Error state.
- Tooltip, somente quando necessário e acessível.
- Modal/lightbox/overlay.
- Form field e feedback.

Evite criar um “design system” gigantesco com API excessivamente genérica. Prefira componentes pequenos, com semântica e uso real.

## 6.6 CSS e arquitetura de estilos

O refactor pode reorganizar integralmente a estrutura CSS.

Objetivos:

- Remover regras duplicadas e estilos mortos.
- Evitar conflitos por cascata acidental.
- Tornar explícita a ordem de estilos.
- Separar tokens, reset/base, layout, componentes e páginas.
- Reduzir seletores profundos e frágeis.
- Remover classes legadas após verificar que não possuem consumidores.
- Evitar `!important`, exceto em regras de acessibilidade/print realmente justificadas.

Avalie `@layer` para controlar a cascata se isso simplificar a estrutura. Não adote apenas por tendência.

A migração precisa manter os testes de estilo úteis. Atualize testes para verificar o novo contrato, não para aceitar ausência de regras.

---

# 7. CASCA GLOBAL E NAVEGAÇÃO

## 7.1 Header

Redesenhe o header como uma peça de identidade, sem transformá-lo em uma faixa alta que roube espaço da página.

Requisitos:

- Marca textual legível e proprietária.
- Navegação com hierarquia clara.
- Indicação da rota atual.
- Controle de idioma.
- Controle de tema.
- Foco evidente.
- Estado mobile bem resolvido.
- Área de toque confortável.
- Menu que não cubra conteúdo sem controle.

Avalie sticky header, mas implemente apenas se ajudar a navegação e não consumir espaço excessivo. Teste o comportamento em páginas longas.

O menu mobile deve abrir, fechar, manter foco de forma coerente, permitir Escape e devolver o foco ao controle que o abriu quando aplicável.

## 7.2 Navegação e transições entre páginas

O roteador próprio precisa ser respeitado. Antes de adicionar transições, entenda:

- Como o History API é usado.
- Como os links internos são interceptados.
- Como o idioma altera a rota.
- Como o estado de scroll é mantido.
- Como páginas lazy são carregadas.
- Como a pré-renderização gera o HTML por rota.

Implemente transições entre páginas apenas se forem compatíveis com isso.

Não bloqueie navegação para terminar uma animação. Não deixe o usuário sem conteúdo durante carregamento. Não quebre Back/Forward, deep links, âncoras ou histórico.

A API View Transitions pode ser avaliada como progressive enhancement, com fallback imediato. Não a torne requisito de funcionamento.

## 7.3 Rodapé

Redesenhe o rodapé com hierarquia e informação útil:

- Identidade.
- Navegação secundária, se já prevista.
- Contatos ou links existentes.
- Informação de autoria/ano, quando já disponível.

Não transforme o rodapé em um segundo menu gigantesco.

## 7.4 Idioma e tema

Preserve PT/EN e claro/escuro.

- Todos os elementos novos precisam de tradução.
- Não construir strings de interface diretamente em componentes.
- Não deixar labels, tooltips, aria-labels ou mensagens só em português.
- Troca de idioma deve preservar, sempre que possível, a página equivalente.
- Troca de tema não deve provocar flash perceptível.
- `prefers-color-scheme` e escolha gravada devem continuar coerentes.

---

# 8. REDESIGN COMPLETO — PÁGINA POR PÁGINA

Cada rota deve ser aberta, avaliada e redesenhada. Não declare conclusão com base apenas na home.

## 8.1 Home `/` e `/en`

**Objetivo:** ser uma abertura cinematográfica com personalidade, mas continuar comunicando o perfil profissional imediatamente.

### Primeira dobra

Crie uma hero section com composição de alto impacto.

Ela precisa apresentar, sem ambiguidade:

- Nome.
- Posicionamento profissional real.
- Resumo curto.
- Fotografia própria existente, quando o ativo for adequado.
- CTA primário para projetos.
- CTA secundário para currículo ou contato.

Não invente uma tagline grandiosa ou um cargo que a autora não possui. Use o conteúdo existente em `src/data/` e `src/content/`.

Explore:

- Tipografia display responsiva.
- Uma composição com alinhamento e contraste intencionais.
- Foto própria integrada ao layout, sem moldura genérica de avatar.
- Elementos de apoio com linguagem de catálogo/editorial.
- Um pequeno indicador de contexto ou foco atual, se existir dado real.
- Profundidade por camadas, bordas, textura ou recorte tipográfico apenas quando isso não prejudicar legibilidade.

Não use vídeo de fundo pesado, autoplay ou carrossel automático.

### Seção de projetos em destaque

- Criar uma prateleira de pôsteres visualmente forte.
- Garantir que o título e a identidade de cada projeto continuem legíveis.
- Mostrar avaliação apenas quando existir avaliação completa.
- Exibir stack ou metadados de maneira complementar.
- Criar hover e focus states refinados.
- Tornar toda a área clicável quando semanticamente apropriado.
- Não esconder informações apenas em hover.

A prateleira deve parecer curada, e não um grid genérico de cards.

### Seção de números e atividade

Aproveite os dados reais já existentes. Avalie uma faixa de estatísticas com números em escala maior e rótulos menores.

- Não fabricar números para preencher lacunas.
- Não exibir estatísticas vazias.
- Não usar animações de contagem que atrasem a leitura ou alterem o valor percebido.

### Acessos rápidos

Criar uma área de navegação visualmente distinta, com acesso claro a:

- Projetos.
- Currículo.
- Estudos de caso.
- Acadêmico.
- Contato.

Filmes, livros, música e teatro permanecem em segundo plano e não devem dominar a home.

### Final da home

Criar fechamento visual coerente, com continuidade narrativa e direcionamento para a próxima ação. Não adicionar uma chamada publicitária vazia.

## 8.2 Catálogo `/projetos` e `/en/projects`

**Objetivo:** tornar os projetos um acervo prazeroso de explorar, com excelente escaneabilidade.

### Cabeçalho

- Título com presença.
- Descrição curta, se já existir conteúdo.
- Contagem real de projetos.
- Contexto de filtros/resultados.
- Divisor editorial ou tratamento de seção.

### Filtros

Preserve a lógica de filtros existente, incluindo URL/query string e comportamento sem JavaScript.

Redesenhe a apresentação:

- Agrupamento claro.
- Estados selecionados perceptíveis.
- Botão limpar fácil de localizar.
- Contagem e resultado atualizados.
- Controles de teclado funcionais.
- Mobile com controles compactos, sem ocupar a tela inteira.
- Sem filtro escondido de forma inacessível.

### Grade de pôsteres

Preserve as proporções e regras aprovadas na spec 012, salvo decisão explícita em contrário:

- 6 colunas a partir de 1280 px.
- 4 colunas a partir de 1024 px.
- 3 colunas a partir de 640 px.
- 2 colunas abaixo de 640 px.
- Sem rolagem horizontal entre 360 e 1920 px.

Revise tamanho mínimo de pôster e espaçamento. Não force seis colunas quando isso tornar textos ilegíveis.

Cada pôster deve ter:

- Proporção consistente.
- Tratamento tipográfico próprio.
- Nome legível.
- Ano ou período apenas quando confirmado.
- Nota/estrelas apenas com dados existentes.
- Sinais visuais que indiquem ser clicável.
- Hover e foco equivalentes em informação.

Não use imagens externas sem licença. Se as capas existentes forem blocos tipográficos, refine sua direção gráfica em vez de substituí-las por pôsteres aleatórios.

### Ordenação e estados

- Preservar a ordenação existente.
- Preservar aviso de ordem indeterminada onde necessário.
- Criar empty state com personalidade, PT/EN.
- Criar feedback visual para filtros.
- Não esconder a lista principal do HTML para depender de JavaScript.

## 8.3 Detalhe de projeto `/projetos/:slug`

**Objetivo:** cada projeto deve parecer uma página de destaque de um catálogo de cinema, sem esconder que se trata de engenharia de software.

### Hero de projeto

- Backdrop derivado do tom visual do projeto, sem texto sobre fundo ilegível.
- Pôster/cover em primeiro plano.
- Título em escala forte.
- Período/ano conforme os dados.
- Resumo.
- Nota consolidada, se completa.
- Stack.
- Ações para repositório, demo e estudo de caso apenas quando os links existirem.

A hero precisa ser forte, mas não pode gastar uma tela inteira para apresentar três informações.

### Ficha técnica

Organizar os campos existentes:

- Período.
- Stack.
- Papel.
- Equipe.
- Status.
- Outros campos confirmados.

Use uma composição de metadados clara, talvez colunas ou uma grade editorial, não uma lista interminável de labels pequenas.

### Descrição e decisões

- Organizar descrição e highlights.
- Preservar rich text atual.
- Diferenciar contexto, problema, solução e resultado quando esses dados já existirem.
- Não reescrever resultados técnicos sem confirmação.

### Versões

Quando existirem:

- Criar timeline ou comparação visual.
- Facilitar a leitura da evolução.
- Evidenciar stack e diferenças.
- Não sugerir datas ou sequências que os dados não sustentam.

### Capturas/cenas

Usar apenas imagens existentes e aprovadas:

- Grid editorial.
- Aspect ratio apropriado.
- Legendas quando houver dados.
- Lightbox acessível.
- Teclado e Escape.
- `loading="lazy"` abaixo da dobra.
- Dimensões explícitas.

Não criar telas falsas do produto.

### Avaliação

Preservar o modelo da spec 014:

- Número sobre 5.
- Estrelas.
- Porcentagem de aprovação dos critérios com nota 3 ou mais.
- Explicação de cálculo.
- Critérios detalhados.
- Estado “sem nota” e critérios faltantes.

Não inventar nem inferir uma avaliação.

## 8.4 Estudo de caso

**Objetivo:** parecer um artigo editorial de alta qualidade e, simultaneamente, um documento técnico confiável.

Estrutura recomendada quando os dados sustentarem:

1. Hero editorial.
2. Título.
3. Resumo executivo.
4. Contexto e problema.
5. Objetivos/requisitos.
6. Restrições.
7. Arquitetura/solução.
8. Decisões técnicas.
9. Implementação.
10. Evidências e resultados.
11. Aprendizados.
12. Links e próximos passos.

Não adicione blocos que não existam no schema ou no conteúdo só para completar uma estrutura padrão.

Direção visual:

- Largura de leitura controlada.
- Índice lateral/sticky apenas quando ajudar e funcionar no mobile.
- Títulos com escala editorial.
- Destaques e citações com contraste.
- Diagramas e tabelas com boa legibilidade.
- Capturas em tamanho suficiente.
- Navegação por seções.
- Ritmo variado de texto e imagem.

Não transformar a leitura em uma sequência infinita de cartões.

## 8.5 Currículo

**Objetivo:** currículo bonito, profissional, escaneável e imprimível.

- Hierarquia muito clara no topo.
- Nome e posicionamento.
- Canais de contato.
- Resumo profissional real.
- Experiências e projetos.
- Formação.
- Competências.
- Idiomas e demais dados existentes.

A metáfora cinematográfica pode aparecer discretamente como filmografia/timeline, mas os termos reais de engenharia precisam permanecer evidentes.

A impressão não pode perder informação, cores essenciais, links ou hierarquia. Testar `@media print` e PDF gerado pelo browser.

Não fazer do currículo uma peça artística que dificulte recrutamento.

## 8.6 Acadêmico

**Objetivo:** tornar a trajetória acadêmica visual e compreensível.

- Semestres bem separados.
- Disciplinas em agrupamentos claros.
- Notas em barras/medidores acessíveis quando houver dado.
- Média destacada apenas quando calculada conforme a regra existente.
- Status das disciplinas.
- Legendas e escalas claras.
- Estado sem nota ou sem dado.

Não criar gráficos complexos para poucos valores. Não usar cor como única forma de distinguir notas. Evite animações automáticas das barras que atrasem a leitura.

## 8.7 Contato

**Objetivo:** facilitar o contato e tornar a experiência acolhedora.

- Hierarquia simples.
- Canais existentes destacados.
- Formulário organizado em campos claros.
- Labels persistentes.
- Validação inline acessível.
- Erro, loading, sucesso e indisponibilidade.
- Mensagem de fallback para e-mail direto.
- Feedback após envio real.

Não simular sucesso se o serviço não estiver configurado ou se o envio falhar.

Preserve EmailJS e seus contratos, sem expor segredos.

## 8.8 Espaço pessoal `/pessoal`

O espaço pessoal é importante para a personalidade da autora, mas permanece secundário ao portfólio profissional.

Crie uma experiência editorial própria:

- Abertura mais íntima e menos corporativa.
- Navegação clara para livros, filmes, música e teatro, conforme rotas e dados ativos.
- Estantes e coleções com boa composição.
- Cards e linhas editoriais apropriados a cada tipo de conteúdo.
- Estados vazios com personalidade.

Não faça o espaço pessoal disputar o primeiro plano da home. Não invente itens de estante para preencher grades.

### Livros

- Capa ou bloco tipográfico.
- Título/autor.
- Status de leitura quando existir.
- Nota quando existir.
- Organização por estante/ano se o dado permitir.

### Filmes

- Linguagem cinematográfica.
- Título/ano quando existentes.
- Nota e resenha quando existentes.
- Lista/diário apenas se já implementados e aprovados.

### Música

- Apresentação editorial de artistas/álbuns.
- Sem player embutido, conforme decisões atuais.
- Não adicionar streaming ou API.

### Teatro

- Linha do tempo/arquivo editorial.
- Companhia, local, data e título apenas conforme os dados disponíveis.

## 8.9 GitHub

Use os dados reais já disponíveis.

- Estatísticas em layout escaneável.
- Histórico ou atividade apenas se realmente retornado pela integração.
- Estados de indisponibilidade claros.
- Links externos seguros.

Pode usar a ideia de “bilheteria” já registrada na spec 014 como linguagem visual, mas não inventar números nem transformar metáfora em informação enganosa.

## 8.10 Serviços, Agora e Setup

Verifique conteúdo e status real das rotas. Dê a cada uma composição compatível com seu propósito.

- Serviços: oferta e escopo, se houver conteúdo publicado.
- Agora: foco atual e atividade, se houver dados.
- Setup: ferramentas e ambiente, se houver conteúdo.

Não crie conteúdo falso para evitar páginas vazias. Uma página em construção precisa dizer isso de forma intencional.

## 8.11 Terminal

O terminal possui uma identidade própria e não deve ser convertido em uma página comum.

Preserve:

- Comandos.
- Navegação.
- Histórico.
- Ajuda.
- Acessibilidade.
- Equivalência PT/EN.
- Funcionamento por teclado.

Pode refinar visualmente a apresentação, estados e responsividade, mas não reescreva o interpretador sem necessidade.

## 8.12 404 e estados auxiliares

A 404 deve ser uma página de “cena cortada” com personalidade, mas precisa tornar óbvio que houve erro e oferecer um caminho de volta.

Revisar também:

- Empty states.
- Loading states.
- Erros de API.
- Falha de imagem.
- Link inválido.
- Página oculta/em rascunho.
- Rota não encontrada.

Cada estado precisa ser intencional e traduzido.

---

# 9. SISTEMA DE INTERAÇÃO E MOTION DESIGN

Quero uma experiência mais viva, não uma página estática. Mas cada animação precisa ter uma finalidade.

## 9.1 Linguagem de movimento

Defina um motion system com:

- Durações pequenas para feedback.
- Durações médias para transições entre estados.
- Curvas de easing coerentes.
- Distâncias de movimento pequenas.
- Regras para entrada de conteúdo.
- Regras para overlays.
- Regras para navegação entre páginas.

Os valores precisam ficar em tokens ou em um módulo central, não dispersos.

Use os tokens atuais `--dur-fast` e `--dur-base` como ponto de partida, revisando apenas se houver justificativa.

## 9.2 Interações a projetar

Considere, quando fizer sentido:

- Pôster que eleva discretamente no hover.
- Contorno e metadados que aparecem com transição curta.
- Botões com feedback de pressionamento.
- Filtros com seleção visual inequívoca.
- Mudança de tema sem flash.
- Menu mobile com entrada/saída curta.
- Lightbox com abertura e fechamento previsíveis.
- Indicador de seção atual.
- Animações de entrada de seção discretas.
- Transições entre detalhe e catálogo.
- Feedback de formulário.
- Loading states que preservam espaço e evitam CLS.

Não implemente tudo mecanicamente. Use apenas interações que ajudem a entender o sistema ou tornem a ação mais satisfatória.

## 9.3 Regras

- Hover nunca pode ser a única forma de revelar informação.
- Focus precisa ter tratamento equivalente ao hover.
- Nenhuma animação pode atrasar a ação principal.
- Nenhum conteúdo essencial pode ficar invisível esperando uma animação.
- Nada de autoplay de vídeo/áudio.
- Nada de animação em loop que distraia.
- Nada de cursor customizado que substitua o cursor nativo.
- Nada de scroll hijacking.
- Nada de parallax intenso.
- Nada de movimento que cause desconforto.

## 9.4 Reduced motion

Respeite `prefers-reduced-motion: reduce`.

Quando ativo:

- Remova parallax, zoom, movimento de profundidade e animações não essenciais.
- Use fade mínimo ou transição instantânea quando apropriado.
- Mantenha conteúdo disponível.
- Não dependa do movimento para comunicar estados.

Teste explicitamente com emulação de reduced motion no Playwright.

---

# 10. RESPONSIVIDADE — DESENHAR EXPERIÊNCIAS, NÃO ENCOLHER DESKTOP

A responsividade deve ser tratada como direção de arte e arquitetura de informação.

Teste no mínimo:

- 1920 × 1080.
- 1440 × 900.
- 1280 × 800.
- 1024 × 768.
- 768 × 1024.
- 430 × 932.
- 390 × 844.
- 360 × 800.

### Desktop

- Composição em colunas.
- Uso intencional de espaço negativo.
- Limites de largura.
- Navegação visível.
- Catálogo com densidade suficiente.
- Hero com escala e contraste.

### Tablet

- Revisar grids e menus.
- Evitar colunas apertadas.
- Reorganizar layouts de detalhe.
- Preservar leitura editorial.

### Mobile

- Hero reorganizada, não apenas reduzida.
- Títulos com quebras intencionais.
- Navegação com alvos adequados.
- Catálogo com grade legível.
- Filtros compactos e acessíveis.
- Ficha técnica em ordem clara.
- Capturas com largura adequada.
- Sem cards com conteúdo cortado.
- Sem overflow horizontal.
- Sem hover como requisito.
- CTA fácil de alcançar.

O site deve parecer projetado para mobile, não uma versão comprimida do desktop.

---

# 11. ACESSIBILIDADE E USABILIDADE

Acessibilidade faz parte da qualidade visual e do produto.

## 11.1 Requisitos

- WCAG 2.1 AA.
- Contraste textual mínimo conforme critério aplicável.
- Contraste de controles e estados perceptíveis.
- Foco visível e não encoberto.
- Navegação por teclado completa.
- Ordem de foco lógica.
- Landmarks semânticos.
- Um H1 coerente por página.
- Hierarquia de headings sem saltos semânticos.
- Labels vinculados a inputs.
- Erros anunciados por tecnologia assistiva.
- Estados de loading/status anunciados quando necessário.
- Alt text útil; imagens decorativas com alt vazio e `aria-hidden` quando apropriado.
- Dialogs e lightbox com foco administrado.
- Escape para fechar overlays quando apropriado.
- Alvos de toque confortáveis.
- Sem depender apenas de cor.
- Sem animação compulsória.

## 11.2 Leitores de tela

Verifique nomes acessíveis de:

- Botões de ícone.
- Controles de tema/idioma.
- Cards de projeto.
- Estrelas e avaliação.
- Barra de progresso acadêmica.
- Filtros.
- Menu mobile.
- Lightbox.
- Estatísticas.

Evite anunciar cada elemento decorativo. A experiência deve ser compreensível, não verbosa.

## 11.3 Teste

Use axe/Playwright e testes manuais por teclado. Uma suíte sem violações automáticas não substitui a revisão de fluxo.

---

# 12. PERFORMANCE, SEO E FUNCIONAMENTO SEM JAVASCRIPT

O redesign não pode destruir a arquitetura de entrega existente.

## 12.1 Limites a preservar

- LCP ≤ 2,5 s.
- INP ≤ 200 ms.
- CLS ≤ 0,1.
- Lighthouse ≥ 95 em acessibilidade, SEO e boas práticas, conforme os critérios já aprovados.
- Orçamento aproximado de 100 KB gzip para JavaScript no primeiro acesso, conforme as verificações existentes.

Use os scripts do repositório como fonte de verdade para orçamento e medições. Não invente novos valores-alvo sem registrar mudança de decisão.

## 12.2 Imagens

- Priorize imagens locais.
- Use `width` e `height` explícitos.
- Use `loading="lazy"` abaixo da dobra.
- Considere `fetchpriority="high"` apenas no recurso principal.
- Não carregar todas as imagens do catálogo na home.
- Não fazer hotlink.
- Não importar imagens gigantes para cartões pequenos.
- Evitar layout shift.
- Avaliar formatos modernos somente quando isso simplificar o pipeline e não quebrar compatibilidade.

## 12.3 JavaScript

- Preservar lazy loading de páginas.
- Não importar bibliotecas de animação pesadas para efeitos simples.
- Não mover conteúdo estático para client state.
- Não transformar componentes simples em componentes altamente dinâmicos sem motivo.
- Não retirar pré-renderização.

## 12.4 Sem JavaScript

O conteúdo principal de cada página deve continuar disponível no HTML pré-renderizado.

Filtros podem ser aprimoramento progressivo, mas a lista principal deve existir. O terminal pode ter limitações inerentes, mas isso deve continuar conforme a spec própria.

Teste a versão sem JavaScript nos fluxos já existentes.

## 12.5 SEO

Preserve:

- Títulos e descrições localizados.
- Canonical/hreflang quando aplicáveis.
- Open Graph.
- Sitemap.
- Dados estruturados já aprovados.
- HTML por rota.
- Status de páginas em rascunho.

Não adicione marcação estruturada com informações inventadas.

---

# 13. REFATORAÇÃO TÉCNICA — LIBERDADE COM RESPONSABILIDADE

Você pode refatorar profundamente o frontend. O objetivo não é preservar a organização atual se ela estiver atrapalhando o resultado.

## 13.1 Pode refatorar

- Páginas React.
- Componentes compartilhados.
- Composição de layouts.
- CSS e imports de estilo.
- Design tokens.
- Organização do shell.
- Primitives de UI.
- Componentes de catálogo.
- Componentes editoriais.
- Componentes de formulário.
- Componentes de overlay.
- Estrutura de diretórios de apresentação.
- Testes de UI, quando o contrato visual/comportamental mudar.

## 13.2 Deve preservar

- Stack principal.
- Conteúdo e schemas tipados.
- Regras de negócio.
- Rotas e URLs públicas.
- Internacionalização.
- Funcionalidade do terminal.
- Pré-renderização.
- Metadados e SEO.
- Dados acadêmicos e avaliações.
- Envio de contato.
- Filtros e query string.
- Histórico e navegação.
- Regras de segurança.

## 13.3 Refatoração de componentes

Não mantenha componentes apenas porque já existem. Avalie cada um.

Para cada componente relevante, decida:

- Manter.
- Redesenhar.
- Extrair subcomponentes.
- Fundir componentes redundantes.
- Excluir se estiver comprovadamente sem uso.

Não crie componentes de uma única utilização só para reduzir algumas linhas, a menos que haja ganho claro de semântica ou isolamento.

Não crie componentes gigantes que concentrem toda a página.

## 13.4 Refatoração de CSS

Faça inventário de:

- Classes existentes.
- Seletores órfãos.
- Duplicações.
- Media queries sobrepostas.
- Tokens não usados.
- Estilos com especificidade excessiva.
- Estilos globais que vazam entre páginas.

Depois:

1. Defina a arquitetura final.
2. Migre os estilos.
3. Atualize imports.
4. Remova regras mortas comprovadas.
5. Atualize testes estruturais.
6. Valide todas as páginas e breakpoints.

Não apague um CSS só porque o grep não encontrou uma classe sem considerar seletores dinâmicos, estados e testes.

## 13.5 Dependências

Não adicione dependência por conveniência. Caso uma dependência seja realmente necessária:

- Explique o problema que resolve.
- Avalie alternativa nativa.
- Avalie tamanho gzip.
- Avalie acessibilidade e manutenção.
- Registre na spec.
- Atualize lockfile apenas para essa necessidade.

A preferência é resolver com React, CSS e APIs nativas.

---

# 14. FLUXO SDD E PLANEJAMENTO

A iniciativa deve ser registrada como uma nova spec, provavelmente `016-immersive-cinematic-experience/`.

Antes de criar, confira o maior prefixo no sistema de arquivos. Não confie apenas no `INDEX.md`.

A spec deve conter:

- `.status`.
- `requirements.md`.
- `design.md`.
- `tasks.md`.
- `evidence.md`.
- Anexos ou capturas de baseline, caso sejam úteis.

## 14.1 Requirements

Descreva requisitos verificáveis para:

- Direção de arte.
- Home.
- Catálogo.
- Detalhe de projeto.
- Estudo de caso.
- Currículo.
- Acadêmico.
- Contato.
- Espaço pessoal.
- GitHub.
- Serviços/Agora/Setup.
- Terminal.
- 404.
- Sistema de design.
- Navegação.
- Responsividade.
- Acessibilidade.
- Performance.
- PT/EN.
- Sem JavaScript.

Use IDs estáveis, como `FR-001`, `NFR-001`, `D-001`, `TD-001`, `T1`.

## 14.2 Design

Inclua:

- Auditoria do estado atual.
- Referências pesquisadas e princípios extraídos.
- Direção de arte proposta.
- Moodboard ou capturas de referência licenciadas apenas para documentação interna.
- Paleta vigente e decisões tipográficas.
- Grid e escala de espaçamento.
- Arquitetura de componentes.
- Arquitetura CSS.
- Estrutura de cada página.
- Motion system.
- Responsividade.
- Acessibilidade.
- Performance.
- Decisões e trade-offs.

## 14.3 Tasks

Divida em tarefas pequenas e verificáveis, preferencialmente entre 1 e 4 horas de execução estimada cada, sem criar fragmentação artificial.

Cada tarefa deve citar requisitos e definir evidência verificável.

Ordem recomendada:

1. Baseline e auditoria.
2. Fundação de design tokens.
3. Tipografia, grid e primitives.
4. Shell e navegação.
5. Home.
6. Catálogo.
7. Detalhe de projeto.
8. Estudos de caso.
9. Currículo.
10. Acadêmico.
11. Contato.
12. Espaço pessoal.
13. GitHub, serviços, Agora, Setup e páginas auxiliares.
14. Terminal e 404.
15. Motion e microinterações.
16. Responsividade integrada.
17. Acessibilidade e performance.
18. QA visual e refinamentos.
19. Fechamento e documentação.

A autorização da Duda registrada neste prompt permite aprovar por delegação o plano desta iniciativa dentro do escopo descrito. Registre essa autorização com clareza. Se descobrir uma mudança que ultrapasse o escopo — por exemplo, alterar dados pessoais, adicionar uma integração externa, reescrever o backend ou mudar a identidade de produto — não assuma autorização automática.

## 14.4 Execução

Depois de documentar e aprovar o plano por delegação:

- Implemente em incrementos coerentes.
- Rode verificações por etapa.
- Faça capturas frequentes.
- Compare com o baseline.
- Corrija problemas antes de avançar.
- Atualize `evidence.md` continuamente.

Não faça um commit gigantesco. Não faça commits neste trabalho sem pedido explícito da Duda.

---

# 15. AUDITORIA E BASELINE OBRIGATÓRIOS

Antes da primeira alteração:

1. Instale/valide dependências usando o lockfile existente.
2. Execute os comandos de baseline relevantes.
3. Rode o site localmente.
4. Capture todas as rotas relevantes em desktop e mobile.
5. Capture tema claro e escuro.
6. Registre console errors, warnings, requests falhos e erros de hidratação.
7. Identifique problemas de layout, comportamento e conteúdo.
8. Registre resultados em um documento de auditoria da spec 016.

A baseline precisa permitir comparação antes/depois.

Não use a captura antiga da conversa como única evidência. Capture o checkout atual.

---

# 16. VISUAL QA — CRITÉRIOS OBRIGATÓRIOS

Uma implementação não está pronta porque o TypeScript compila.

## 16.1 Matriz de capturas

Capture todas as páginas relevantes em:

- 1440 × 900.
- 1280 × 800.
- 1024 × 768.
- 768 × 1024.
- 390 × 844.
- 360 × 800.

Capture, no mínimo, home, catálogo, detalhe de projeto, estudo de caso, currículo, acadêmico, contato, pessoal, livros, filmes, GitHub, terminal e 404. Inclua outras rotas com conteúdo publicado no checkout.

Teste nos dois temas e nos dois idiomas em uma amostra representativa; faça cobertura total de strings e estrutura por testes de paridade.

## 16.2 Estados

Capture/teste:

- Default.
- Hover.
- Focus.
- Active.
- Disabled.
- Loading.
- Error.
- Empty.
- Sucesso.
- Filtros selecionados.
- Menu aberto.
- Lightbox aberto.
- Reduced motion.

## 16.3 Revisão visual

Inspecione as capturas e procure:

- Hero sem impacto.
- Hierarquia confusa.
- Conteúdo desalinhado.
- Largura de leitura inadequada.
- Cartões genéricos.
- Tipografia sem contraste hierárquico.
- Espaçamentos inconsistentes.
- Densidade excessiva.
- Áreas vazias sem propósito.
- Conteúdo cortado.
- Contraste insuficiente.
- Imagens deformadas.
- Composição mobile improvisada.
- Elementos que parecem clicáveis mas não são.
- Controles difíceis de encontrar.
- Overlays que não fecham corretamente.
- Scroll horizontal.
- Estados de foco invisíveis.

Corrija e gere novas capturas. Não deixe problemas conhecidos documentados como se fossem aceitáveis quando estão dentro do escopo.

## 16.4 Scorecard

Avalie cada rota de 1 a 5:

1. Identidade e personalidade visual.
2. Composição e hierarquia.
3. Clareza e escaneabilidade.
4. Qualidade de interação.
5. Consistência com o produto.
6. Responsividade.
7. Acessibilidade.
8. Performance percebida.

Nenhuma página pode ficar abaixo de 4 em identidade, composição, clareza e responsividade. Se um critério não puder ser medido diretamente, explique a avaliação e registre evidência.

---

# 17. TESTES E COMANDOS DE VERIFICAÇÃO

Consulte o `package.json` atual e execute os scripts existentes; não presuma que o ZIP corresponde ao checkout atual.

Comandos relevantes observados:

```bash
npm run typecheck
npm run lint
npm run format:check
npm run content:check
npm test
npm run build
npm run verify
npm run e2e
npm run prova
```

O `npm run prova` observado executa build de prova, medições de bundle, testes Playwright de shell, Lighthouse e medição de INP. Use-o se as ferramentas e o ambiente estiverem disponíveis.

## 17.1 Requisitos de verificação

- Lint sem warnings.
- TypeScript sem erros.
- Prettier consistente.
- Testes unitários e de componentes verdes.
- E2E relevantes verdes.
- Build normal e build de prova verdes.
- Contraste verificado.
- axe sem violações relevantes.
- Rotas pré-renderizadas.
- Conteúdo visível sem JavaScript nos casos previstos.
- Bundle dentro do orçamento.
- Core Web Vitals dentro dos limites quando medidos.
- Sem erros de console.
- Sem requests quebrados.
- Sem conteúdo inventado.
- PT/EN com paridade.

## 17.2 Testes visuais adicionais

Adicione testes de regressão visual somente se o projeto já tiver infraestrutura adequada ou se houver uma justificativa clara. Não adicione um sistema caro e frágil apenas para obter screenshots.

Playwright deve validar pelo menos os principais fluxos:

- Navegar a partir da home.
- Abrir projetos.
- Aplicar e remover filtros.
- Abrir detalhe.
- Abrir estudo de caso.
- Alternar idioma.
- Alternar tema.
- Usar menu mobile.
- Usar formulário.
- Abrir e fechar galeria.
- Imprimir currículo.
- Navegar no terminal.
- Acessar 404.

---

# 18. SEGURANÇA E INTEGRIDADE

- Não abra nem copie segredos de `.env` para documentação.
- Não comite `.env`, credenciais ou dados privados.
- Preserve `.env.example`.
- Não adicione rastreadores/analytics sem autorização.
- Não faça requests para APIs não existentes.
- Não adicione conteúdo pessoal sensível.
- Não exponha dados internos em logs.
- Preserve links externos seguros.
- Não introduza HTML inseguro.
- Não altere o formulário para fingir envio.
- Não remova validações ou guards existentes.

---

# 19. DOCUMENTAÇÃO E ENTREGÁVEIS

Ao concluir, atualize:

- Spec 016 completa.
- Evidências reais de verificação.
- `README.md`, se a arquitetura, a execução, os comandos ou as convenções realmente mudarem.
- Documentação do design system.
- Referências visuais e rationale.
- Índice de specs, se o projeto exigir atualização manual.

Gere um relatório final com:

1. Visão geral do redesign.
2. Conceito visual escolhido.
3. Referências e princípios usados.
4. Mudanças globais de design system.
5. Mudanças de navegação e shell.
6. Mudanças por página.
7. Refatorações estruturais relevantes.
8. Componentes removidos, criados ou substituídos.
9. Mudanças de CSS e tokens.
10. Animações e interações adicionadas.
11. Acessibilidade.
12. Responsividade.
13. Performance e bundle.
14. Testes executados e respectivos resultados.
15. Capturas antes/depois.
16. Problemas encontrados e corrigidos.
17. Pendências reais.

Não declare “100% concluído” se houver testes que não puderam ser executados. Informe bloqueios de ambiente separadamente dos defeitos do código.

---

# 20. REGRAS DE EXECUÇÃO AUTÔNOMA

- Não pare depois da auditoria: implemente.
- Não entregue apenas um plano: execute o plano autorizado.
- Não pergunte sobre decisões visuais ordinárias: escolha a melhor solução fundamentada.
- Não invente conteúdo quando faltar informação.
- Não preserve CSS/componente ruim por apego à implementação atual.
- Não transforme a aplicação em outro produto.
- Não mude a stack sem justificativa forte.
- Não adicione funcionalidades fora do escopo.
- Não faça commits.
- Não faça push.
- Não altere a branch.
- Não faça deploy.
- Não remova testes para obter build verde.
- Não relaxe critérios de acessibilidade ou performance para acomodar efeitos.
- Não feche a tarefa sem revisão visual real.

Se o trabalho for grande, organize-o em fases e continue de forma incremental na mesma sessão, registrando exatamente o que foi concluído e o que falta. Não alegue que uma tarefa foi concluída sem evidência.

---

# 21. DEFINIÇÃO FINAL DE PRONTO

O redesign só será considerado pronto quando todos os itens abaixo forem verdadeiros:

## Produto e identidade

- [ ] A identidade visual é própria e reconhecível.
- [ ] A referência cinematográfica aparece de forma consistente, não caricata.
- [ ] A home causa impacto imediato sem sacrificar clareza.
- [ ] O portfólio continua profissional e escaneável.
- [ ] A experiência não parece um template genérico.

## Páginas

- [ ] Todas as rotas publicadas foram revisadas.
- [ ] Catálogo e detalhe de projeto têm qualidade de produto premium.
- [ ] Estudos de caso têm leitura editorial excelente.
- [ ] Currículo continua claro e imprimível.
- [ ] Acadêmico comunica dados sem confusão.
- [ ] Contato funciona e informa estados corretamente.
- [ ] Espaço pessoal tem personalidade, mas permanece secundário.
- [ ] Terminal mantém sua funcionalidade.
- [ ] 404 e estados vazios são intencionais.

## Interação

- [ ] Elementos interativos têm estados completos.
- [ ] Hover e focus são equivalentes em conteúdo.
- [ ] Animações têm função e são rápidas.
- [ ] Reduced motion é respeitado.
- [ ] Navegação e histórico continuam corretos.

## Engenharia

- [ ] PT/EN têm paridade.
- [ ] Tema claro e escuro funcionam.
- [ ] HTML pré-renderizado contém o conteúdo principal.
- [ ] Conteúdo continua tipado e validado.
- [ ] Rotas e links públicos continuam válidos.
- [ ] Sem regressão de segurança.
- [ ] Testes e build passam.
- [ ] Orçamento de bundle é respeitado.
- [ ] Sem overflow horizontal de 360 a 1920 px.

## Evidência

- [ ] Capturas desktop e mobile foram revisadas.
- [ ] Capturas dos dois temas foram revisadas.
- [ ] Principais estados interativos foram testados.
- [ ] Evidências estão registradas na spec.
- [ ] Pendências estão descritas honestamente.

---

# 22. DIREÇÃO CRIATIVA FINAL

Quero que você tenha coragem de design.

Se a home estiver fraca, refaça a home.

Se os cartões estiverem genéricos, redesenhe o sistema de cartões.

Se a navegação estiver visualmente pobre, reconstrua a experiência de navegação.

Se os estilos estiverem fragmentados, reorganize a arquitetura CSS.

Se os componentes estiverem acoplados, refatore-os.

Se uma página parecer apenas uma lista de blocos, encontre uma composição mais interessante.

Se uma animação não tiver propósito, não a use.

Se um efeito for bonito mas piorar a leitura, descarte-o.

Se um layout impressionar no desktop e falhar no celular, ele não está pronto.

Não quero que você tente fazer tudo parecer cinematográfico adicionando claquetes, rolos de filme, ícones de câmera ou barras pretas por toda parte. Isso é literal demais e visualmente raso. A linguagem cinematográfica deve aparecer na composição, no contraste, no ritmo, na imagem, na escala tipográfica, na forma como o conteúdo é revelado e na sensação de navegar por um arquivo cuidadosamente curado.

**Pense como uma diretora criativa. Estruture como uma product designer sênior. Implemente como uma engenheira frontend sênior. Questione o próprio trabalho como uma QA extremamente exigente.**

O objetivo não é fazer o portfólio ter mais efeitos.

O objetivo é fazer o portfólio ter mais presença, mais personalidade, mais clareza, mais profundidade e uma experiência tão bem resolvida que cada página pareça pertencer ao mesmo universo visual — sem que nenhuma precise parecer igual à outra.

**Make it unforgettable. Make it usable. Make it real.**
