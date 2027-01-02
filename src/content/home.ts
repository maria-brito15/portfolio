import type { Show } from '../canvas/gpgpu/tableaux';
import type { Text } from '../lib/i18n';
import { PROJECT_COUNT } from './repertoire';

/** Small print under each act's tableau. Original wording; no lyrics are quoted. */
export const nods: Record<Show, { title: string; line: Text }> = {
  hamilton: {
    title: 'Hamilton',
    line: {
      pt: 'escrever tudo, como quem tem pressa',
      en: 'write it all down, there is a lot to do',
    },
  },
  wicked: {
    title: 'Wicked',
    line: { pt: 'a engrenagem por trás da mágica', en: 'the machinery behind the magic' },
  },
  showman: {
    title: 'The Greatest Showman',
    line: { pt: 'respeitável público', en: 'ladies and gentlemen' },
  },
  heathers: {
    title: 'Heathers',
    line: { pt: 'cada grupo com a sua cor', en: 'every clique gets a colour' },
  },
  blonde: {
    title: 'Legally Blonde',
    line: { pt: 'parece fácil porque foi bem feito', en: 'looks easy because it was done well' },
  },
  woods: {
    title: 'Into the Woods',
    line: { pt: 'todo caminho leva a outro', en: 'every path leads to another' },
  },
  epic: {
    title: 'EPIC: The Musical',
    line: { pt: 'uma viagem, ilha por ilha', en: 'a voyage, island by island' },
  },
  mamma: {
    title: 'Mamma Mia!',
    line: { pt: 'você está na lista de convidados', en: 'you are on the guest list' },
  },
  lalaland: {
    title: 'La La Land',
    line: { pt: 'para quem sonha e constrói', en: 'for those who dream, and then build' },
  },
};

/** Interests, each with the project that backs it. Not job titles. */
export const focus = {
  label: { pt: 'Ato I / O que me move', en: 'Act I / What moves me' },
  title: { pt: 'Onde quero ir mais *fundo*.', en: 'Where I want to go *deeper*.' },
  see: { pt: 'Veja em', en: 'See it in' },
  topics: [
    {
      title: { pt: 'Conduzir projetos e pessoas', en: 'Leading projects and people' },
      color: '#EBB44E',
      text: {
        pt: 'Entender o problema, combinar o que vai ser feito e cuidar para que cada pessoa saiba qual é o próximo passo.',
        en: 'Understanding the problem, agreeing on what gets built, and making sure everyone knows what comes next.',
      },
      proof: { id: 'reciclaki', name: 'Reciclaki' },
    },
    {
      title: { pt: 'Tecnologia para gente e planeta', en: 'Technology for people and planet' },
      color: '#74BE8F',
      text: {
        pt: 'Desperdício, clima, biodiversidade, bem-estar: problemas em que um bom sistema pode ajudar quem já está trabalhando neles.',
        en: 'Waste, climate, biodiversity, well-being: problems where a good system can help the people already working on them.',
      },
      proof: { id: 'recolhe', name: 'ReColhe' },
    },
    {
      title: { pt: 'IA com responsabilidade', en: 'AI with responsibility' },
      color: '#9289DB',
      text: {
        pt: 'Agentes que partem de uma especificação aprovada, passam por verificações e deixam a decisão com uma pessoa.',
        en: 'Agents that start from an approved spec, go through checks and leave the decision to a person.',
      },
      proof: { id: 'juno', name: 'Juno' },
    },
    {
      title: { pt: 'Software feito para durar', en: 'Software made to last' },
      color: '#62A9CF',
      text: {
        pt: 'Definir os limites antes do código, escrever o porquê de cada escolha e continuar cuidando depois do lançamento.',
        en: 'Setting the boundaries before the code, writing down the why of each choice, and looking after it once it is out.',
      },
      proof: { id: 'rabisco', name: 'Rabisco' },
    },
  ],
};

export const services = {
  label: { pt: 'Depois do show / Serviços', en: 'After the show / Services' },
  title: { pt: 'Seu negócio no centro do *palco*.', en: 'Your business, centre *stage*.' },
  intro: {
    pt: 'Eu crio sites para negócios, de uma página simples a uma plataforma completa de e-commerce com painel de gestão. Começamos pelo que você precisa agora, e o resto pode crescer depois.',
    en: 'I build websites for businesses, from a simple one-page site to a complete e-commerce platform with its own dashboard. We start with what you need now, and it can grow from there.',
  },
  tiers: [
    {
      id: 'page',
      color: '#EBB44E',
      kind: { pt: 'SPA simples', en: 'Simple SPA' },
      title: { pt: 'Site de uma página', en: 'One-page site' },
      points: [
        {
          pt: 'Quem você é, o que faz e quanto custa',
          en: 'Who you are, what you do and what it costs',
        },
        { pt: 'WhatsApp e Instagram a um toque', en: 'WhatsApp and Instagram one tap away' },
        { pt: 'Pronto para o celular e para o Google', en: 'Ready for phones and for Google' },
      ],
    },
    {
      id: 'site',
      color: '#D97F9F',
      kind: { pt: 'Várias páginas', en: 'Multi-page' },
      title: { pt: 'Site completo', en: 'Full website' },
      points: [
        {
          pt: 'Cardápio, galeria, catálogo ou agendamento',
          en: 'Menu, gallery, catalog or booking',
        },
        { pt: 'Uma identidade visual só sua', en: 'A visual identity of your own' },
        { pt: 'Conteúdo fácil de atualizar', en: 'Content that is easy to update' },
      ],
    },
    {
      id: 'shop',
      color: '#74BE8F',
      kind: { pt: 'Plataforma full-stack', en: 'Full-stack platform' },
      title: { pt: 'E-commerce completo', en: 'Complete e-commerce' },
      points: [
        { pt: 'Loja com carrinho, pagamento e pedidos', en: 'Store with cart, payment and orders' },
        {
          pt: 'Painel para produtos, estoque e vendas',
          en: 'Dashboard for products, stock and sales',
        },
        {
          pt: 'Contas de clientes e integrações, se precisar',
          en: 'Customer accounts and integrations, if needed',
        },
      ],
    },
  ],
  live: { pt: 'Já em cartaz', en: 'Now showing' },
  cta: { pt: 'Conte sobre o seu negócio', en: 'Tell me about your business' },
};

/** Section copy. TODO(duda): read the manifesto out loud and make it yours. */
export const manifesto = {
  label: { pt: 'Ato I / Manifesto', en: 'Act I / Manifesto' },
  /** `*word*` is set in the italic accent. */
  statement: {
    pt: 'Tecnologia precisa de *propósito*. A IA deve trabalhar a favor das pessoas e do planeta.',
    en: 'Technology needs a *purpose*. AI should work in favour of people and the planet.',
  },
  body: {
    pt: 'Para mim, a IA é uma ferramenta, não um fim. Precisa de direção, de regras e de alguém que responda por ela, e deveria devolver tempo de vida às pessoas, não criar mais trabalho. Estudo Engenharia de Software na PUC Minas e gosto de construir, mas também de ajudar a decidir o que vale a pena ser construído. Ainda estou aprendendo, e os projetos abaixo mostram até onde cheguei.',
    en: 'To me, AI is a tool, not an end in itself. It needs direction, rules and someone who answers for it, and it should give people time to live, not more work to do. I study Software Engineering at PUC Minas and I like building, but also helping decide what is worth building. I am still learning, and the projects below show how far I have got.',
  },
  // TODO(duda): "years coding" was in the brief, but the old content has no start date for it.
  stats: [
    {
      value: PROJECT_COUNT,
      label: { pt: 'projetos no repertório', en: 'projects in the repertoire' },
    },
    {
      value: 7,
      label: { pt: 'pessoas no time que liderei', en: 'people on the team I led' },
    },
    {
      value: 3,
      label: { pt: 'negócios com site feito por mim', en: 'businesses with a site I made' },
    },
  ],
};

export const pipeline = {
  label: { pt: 'Ato II / Como eu construo', en: 'Act II / How I build' },
  title: {
    pt: 'Da *spec* ao sistema, e de novo.',
    en: 'From *spec* to system, and again.',
  },
  swipe: {
    pt: 'Deslize para o lado, etapa por etapa →',
    en: 'Swipe sideways, one stage at a time →',
  },
  stages: [
    {
      id: 'spec',
      name: { pt: 'Spec', en: 'Spec' },
      color: '#EBB44E',
      text: {
        pt: 'Primeiro, a pergunta: que problema é esse, de quem ele é e vale a pena resolver? A resposta vira uma especificação versionada, antes do código.',
        en: 'First, the question: what is the problem, whose is it, and is it worth solving? The answer becomes a versioned spec, before any code.',
      },
      tools: ['Spec-Driven Development', 'Sammy'],
    },
    {
      id: 'architecture',
      name: { pt: 'Arquitetura de sistemas', en: 'Systems Architecture' },
      short: { pt: 'Arquitetura', en: 'Architecture' },
      color: '#D97F9F',
      text: {
        pt: 'A estrutura fundamental: quais são os componentes, como se relacionam e que princípios os guiam. Cada decisão fica por escrito, com suas trocas.',
        en: 'The fundamental structure: which components exist, how they relate and which principles guide them. Every decision is written down, with its trade-offs.',
      },
      tools: ['Clean Architecture', 'Domain-Driven Design', 'ADRs'],
    },
    {
      id: 'design',
      name: { pt: 'System Design', en: 'System Design' },
      color: '#E58452',
      text: {
        pt: 'Como o sistema funciona por dentro: por onde os dados passam, como os componentes conversam e o que acontece quando um deles falha.',
        en: 'How the system works inside: where data travels, how components interact, and what happens when one of them fails.',
      },
      tools: ['PostgreSQL', 'Redis', 'Server-Sent Events', 'Docker'],
    },
    {
      id: 'code',
      name: { pt: 'Código', en: 'Code' },
      color: '#9289DB',
      text: {
        pt: 'Agentes implementam o que a spec aprovada diz. As decisões continuam humanas.',
        en: 'Agents implement what the approved spec says. The decisions stay human.',
      },
      tools: ['Claude Code', 'TypeScript', 'Java'],
    },
    {
      id: 'tests',
      name: { pt: 'Testes', en: 'Tests' },
      color: '#62A9CF',
      text: {
        pt: 'As verificações falham de forma segura: sem evidência, não passa.',
        en: 'Checks fail closed: no evidence, no pass.',
      },
      tools: ['JUnit 5', 'Playwright', 'Zod'],
    },
    {
      id: 'ship',
      name: { pt: 'Entrega', en: 'Ship' },
      color: '#74BE8F',
      text: {
        pt: 'Contêiner, pipeline, produção. O mesmo caminho todas as vezes.',
        en: 'Container, pipeline, production. The same path every time.',
      },
      tools: ['Docker', 'GitHub Actions'],
    },
    {
      id: 'improve',
      name: { pt: 'Melhorar', en: 'Improve' },
      color: '#E27464',
      text: {
        pt: 'Melhoria contínua: o que o uso, os testes e o feedback ensinam vira a próxima spec. E o ciclo recomeça.',
        en: 'Continuous improvement: what usage, tests and feedback teach becomes the next spec. And the cycle starts again.',
      },
      tools: ['Feedback', 'Refactoring', 'Scrum'],
    },
  ],
};

export const work = {
  label: { pt: 'Ato III / Trabalhos', en: 'Act III / Selected work' },
  title: {
    pt: 'O *elenco* principal.',
    en: 'The leading *roles*.',
  },
  note: {
    pt: 'Cada projeto começou em um problema concreto: lixo sem destino, comida que sobra, um aplicativo que atrapalha quem desenha. Em todos eu digo qual foi a minha parte e até onde o projeto chegou.',
    en: 'Every project started from a concrete problem: waste with nowhere to go, food left over, an app that gets in the way of drawing. In each one I say what my part was and how far the project got.',
  },
  others: { pt: 'Ver os outros {n}', en: 'See the other {n}' },
  blueprint: { pt: 'Ver planta', en: 'See blueprint' },
  set: { pt: 'Ver cenário', en: 'See the set' },
  open: { pt: 'Ler o estudo de caso', en: 'Read the case study' },
  active: { pt: 'Em desenvolvimento ativo', en: 'In active development' },
  code: { pt: 'Código no GitHub', en: 'Code on GitHub' },
  private: { pt: 'Repositório privado', en: 'Private repository' },
  problem: { pt: 'O problema:', en: 'The problem:' },
  part: { pt: 'Minha parte:', en: 'My part:' },
};

export const ensemble = {
  label: { pt: 'Ato III / Repertório', en: 'Act III / Repertoire' },
  title: { pt: 'E a *companhia* inteira.', en: 'And the full *company*.' },
  note: {
    pt: 'Este repertório nunca fecha de vez. De tempos em tempos volto a um projeto antigo para refatorar ou melhorar alguma coisa. Juno, Rabisco, EcoShop e Sammy estão em desenvolvimento ativo agora.',
    en: 'This repertoire never really closes. From time to time I go back to an old project to refactor or improve it. Juno, Rabisco, EcoShop and Sammy are in active development right now.',
  },
  season: { pt: 'Passe da temporada', en: 'Season pass' },
  all: { pt: 'Ver todos os projetos', en: 'See every project' },
  admit: { pt: 'Entrada livre', en: 'Admit one' },
  pieces: { pt: 'em cartaz', en: 'on the bill' },
  live: { pt: 'Ver no ar', en: 'Live' },
  code: { pt: 'Código', en: 'Code' },
  private: { pt: 'Privado', en: 'Private' },
};

const lab = (path: string) =>
  `https://github.com/maria-brito15/algorithms-and-data-structures/blob/main/${path}`;

export const skills = {
  label: { pt: 'Ato IV / Competências', en: 'Act IV / Capabilities' },
  title: { pt: 'Cada habilidade, com *prova*.', en: 'Every skill, with *proof*.' },
  body: {
    pt: 'Nada aqui é nota de domínio: cada habilidade aponta para os projetos em que eu a usei. Primeiro, tudo em órbita. Depois, dentro de estruturas de dados que funcionam de verdade: pode mexer.',
    en: 'None of this is a mastery score: each skill points to the projects where I used it. First, everything in orbit. Then, inside data structures that really work: go ahead and play.',
  },
  views: { pt: 'Como ver', en: 'View as' },
  list: { pt: 'Lista', en: 'List' },
  skill: { pt: 'Habilidade', en: 'Skill' },
  usedIn: { pt: 'Usada em', en: 'Used in' },
  none: { pt: 'Estudos e cursos', en: 'Studies and coursework' },
  solar: {
    name: { pt: 'Sistema solar', en: 'Solar system' },
    ask: { pt: 'O que está em órbita por aqui?', en: 'What is in orbit here?' },
    how: {
      pt: 'Perto do sol estão os projetos em que trabalho agora. Quanto maior o planeta, mais tecnologias ele usa, e as linhas ligam os que foram feitos com as mesmas coisas. Planeta com anel tem página própria.',
      en: 'Closest to the sun are the projects I am working on now. The bigger the planet, the more technologies it uses, and the lines join the ones made with the same things. A planet with a ring has its own page.',
    },
    pick: { pt: 'Escolher um projeto', en: 'Choose a project' },
    all: { pt: 'Todos os projetos', en: 'Every project' },
    rest: {
      pt: 'Toque em um planeta para ver do que ele é feito e quem são os parentes dele.',
      en: 'Touch a planet to see what it is made of and who its relatives are.',
    },
    made: { pt: 'Feito com', en: 'Made with' },
    kin: { pt: 'Parentes mais próximos', en: 'Closest relatives' },
    also: { pt: 'Também está em:', en: 'Also found in:' },
    only: { pt: 'Só este projeto usa isso.', en: 'Only this project uses it.' },
    stop: { pt: 'Parar as órbitas', en: 'Stop the orbits' },
    go: { pt: 'Girar de novo', en: 'Set them moving' },
    sites: {
      pt: 'Os sites de três negócios de Belo Horizonte: uma instrutora de direção, um salão e um restaurante.',
      en: 'The websites of three Belo Horizonte businesses: a driving instructor, a beauty studio and a restaurant.',
    },
    site: { pt: 'O teatro em que você está agora.', en: 'The theatre you are in right now.' },
  },
  /** `mine`: Duda's own implementation, written for her studies. */
  heap: {
    name: { pt: 'Heap', en: 'Heap' },
    ask: { pt: 'O que eu mais uso?', en: 'What do I use the most?' },
    how: {
      pt: 'O topo é sempre a habilidade presente em mais projetos. Tire o topo, e a árvore se arruma sozinha para mostrar a próxima.',
      en: 'The top is always the skill found in the most projects. Take it out, and the tree rearranges itself to show the next one.',
    },
    cost: {
      pt: 'Ver o topo: O(1). Tirar: O(log n)',
      en: 'See the top: O(1). Take it out: O(log n)',
    },
    take: { pt: 'Tirar o topo', en: 'Take the top' },
    reset: { pt: 'Recomeçar', en: 'Start over' },
    out: { pt: 'Já saíram, em ordem', en: 'Taken out, in order' },
    below: { pt: 'mais abaixo', en: 'more below' },
    empty: { pt: 'A heap está vazia.', en: 'The heap is empty.' },
    mine: { path: lab('sorting/heap_sort.c'), name: 'heap_sort.c' },
  },
  trie: {
    name: { pt: 'Trie', en: 'Trie' },
    ask: { pt: 'Você conhece…?', en: 'Do you know…?' },
    how: {
      pt: 'Palavras que começam igual dividem o mesmo caminho. Digite uma tecnologia, ou siga as letras.',
      en: 'Words that start the same share the same path. Type a technology, or follow the letters.',
    },
    cost: { pt: 'Buscar: O(tamanho da palavra)', en: 'Search: O(length of the word)' },
    type: { pt: 'Digite uma tecnologia', en: 'Type a technology' },
    root: { pt: 'Início', en: 'Root' },
    miss: {
      pt: 'O caminho termina aqui: nenhum projeto meu usa isso ainda.',
      en: 'The path ends here: no project of mine uses that yet.',
    },
    mine: { path: lab('trees/ArvoreTrie.java'), name: 'ArvoreTrie.java' },
  },
  hash: {
    name: { pt: 'Hash', en: 'Hash table' },
    ask: { pt: 'Onde você usou isso?', en: 'Where did you use it?' },
    how: {
      pt: 'O nome vira um número, e o número diz em qual gaveta procurar. Quem cai na mesma gaveta forma uma fila.',
      en: 'The name becomes a number, and the number says which bucket to look in. Names in the same bucket form a chain.',
    },
    cost: { pt: 'Buscar: O(1), em média', en: 'Look up: O(1), on average' },
    found: { pt: 'comparações até achar', en: 'comparisons to find it' },
    foundOne: { pt: 'comparação até achar', en: 'comparison to find it' },
    mine: { path: lab('hash/HashMap.java'), name: 'HashMap.java' },
  },
  mine: { pt: 'Minha implementação de estudo:', en: 'My study implementation:' },
  more: {
    pt: 'Listas, filas, pilhas, AVL, rubro-negra, B+ e outras que estudei em C e Java',
    en: 'Lists, queues, stacks, AVL, red-black, B+ and others I studied in C and Java',
    url: 'https://github.com/maria-brito15/algorithms-and-data-structures',
  },
};

export const timeline = {
  label: { pt: 'Ato VI / Trajetória', en: 'Act VI / Experience' },
  title: { pt: 'Em *cena* até aqui.', en: 'On *stage* so far.' },
};

export const contact = {
  label: { pt: 'Final / Contato', en: 'Finale / Contact' },
  title: { pt: 'Vamos criar', en: 'Let’s build' },
  egg: 'Spec OK',
  invite: {
    pt: 'Procuro estágio, e também gosto de conversar sobre colaborações e projetos. Se envolver software bem feito, IA usada com cuidado ou sustentabilidade, melhor ainda.',
    en: 'I am looking for an internship, and I am also happy to talk about collaborations and projects. If it involves well-made software, AI used with care or sustainability, even better.',
  },
  copy: { pt: 'Copiar e-mail', en: 'Copy email' },
  copied: { pt: 'Copiado ✓', en: 'Copied ✓' },
  toast: { pt: 'E-mail copiado', en: 'Email copied' },
  resume: { pt: 'Currículo', en: 'Résumé' },
  support: { pt: 'Me paga um café', en: 'Buy me a coffee' },
  formTitle: {
    pt: 'Ou deixe um *bilhete* no camarim.',
    en: 'Or leave a *note* at the stage door.',
  },
  name: { pt: 'Nome', en: 'Name' },
  email: { pt: 'E-mail', en: 'Email' },
  message: { pt: 'Mensagem', en: 'Message' },
  send: { pt: 'Enviar', en: 'Send' },
  sending: { pt: 'Enviando…', en: 'Sending…' },
  sent: { pt: 'Enviado ✓', en: 'Sent ✓' },
  opened: { pt: 'Abrindo seu e-mail…', en: 'Opening your email app…' },
  failed: {
    pt: 'Não foi possível enviar. Use o e-mail acima.',
    en: 'That did not go through. Please use the email above.',
  },
  errors: {
    name: { pt: 'Escreva seu nome.', en: 'Please add your name.' },
    email: { pt: 'Confira o endereço de e-mail.', en: 'Please check the email address.' },
    message: {
      pt: 'Escreva pelo menos 10 caracteres.',
      en: 'Please write at least 10 characters.',
    },
    long: {
      pt: 'A mensagem passou de 5.000 caracteres.',
      en: 'The message is over 5,000 characters.',
    },
  },
  /** Shown with the mail app fallback, in case no mail app opens. */
  noApp: { pt: 'Se nada abrir, escreva para', en: 'If nothing opens, write to' },
  built: { pt: 'Este site é feito com', en: 'This site is built with' },
  updated: { pt: 'Última atualização:', en: 'Last updated:' },
};

/** How the site was made, told out loud right before the contact. */
export const encore = {
  label: { pt: 'Bastidores', en: 'Backstage' },
  slug: { pt: 'Int. bastidores. Noite', en: 'Int. backstage. Night' },
  action: {
    pt: 'O palco fica vazio. Duda caminha até a beira, com o roteiro na mão.',
    en: 'The stage empties. Duda walks to the edge, script in hand.',
  },
  cue: { pt: 'Duda', en: 'Duda' },
  aside: { pt: '(para a plateia)', en: '(to the audience)' },
  cut: { pt: 'digita o código', en: 'types the code' },
  kept: { pt: 'escreve a especificação', en: 'writes the specification' },
  exit: { pt: 'Corta para:', en: 'Cut to:' },
  ask: { pt: 'Quer saber de uma coisa?', en: 'Wanna know something?' },
  title: {
    pt: 'Eu não toquei em *uma linha* de código deste site.',
    en: 'I didn’t touch *one line* of code in this website.',
  },
  body: {
    pt: 'Ele foi feito inteiramente por IA, a partir de especificação. Produzir código ficou mais barato. Responder por ele, não: alguém ainda precisa saber o que pedir, entender o que volta e decidir quando está certo.',
    en: 'It was made entirely by AI, from specification. Producing code got cheaper. Answering for it did not: someone still has to know what to ask for, understand what comes back and decide when it is right.',
  },
  credits: [
    { what: { pt: 'Especificação', en: 'Specification' }, who: { pt: 'Duda', en: 'Duda' } },
    { what: { pt: 'Código', en: 'Code' }, who: { pt: 'IA', en: 'AI' } },
    {
      what: { pt: 'Entendimento e aprovação', en: 'Understanding and approval' },
      who: { pt: 'Duda', en: 'Duda' },
    },
  ],
};
