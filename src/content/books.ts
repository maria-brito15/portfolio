import type { Text } from '../lib/i18n';

export type Shelf = 'ai' | 'architecture' | 'craft';
/** Where each book stands. Duda keeps this up to date. */
export type State = 'reading' | 'read' | 'next' | 'queue';
export interface Book {
  id: string;
  title: Text;
  subtitle?: Text;
  author: string;
  shelf: Shelf;
  state: State;
  /** In our own words, never the publisher's text. */
  synopsis: Text;
  note?: Text;
}
const same = (text: string): Text => ({ pt: text, en: text });

export const reading = {
  label: { pt: 'Ato VII / Estudos', en: 'Act VII / Studies' },
  title: { pt: 'Sempre em *ensaio*.', en: 'Always in *rehearsal*.' },
  intro: {
    pt: 'O que já li, o que estou lendo e o que vem depois. Escolha um livro para ver a sinopse.',
    en: 'What I have read, what I am reading and what comes next. Pick a book to see what it is about.',
  },
  shelves: {
    ai: { name: { pt: 'IA', en: 'AI' }, color: '#B79CFF' },
    architecture: { name: { pt: 'Arquitetura', en: 'Architecture' }, color: '#35A7FF' },
    craft: { name: { pt: 'Ofício', en: 'Craft' }, color: '#FFC045' },
  } satisfies Record<Shelf, { name: Text; color: string }>,
  states: [
    { id: 'reading', name: { pt: 'Lendo agora', en: 'Reading now' } },
    { id: 'read', name: { pt: 'Já li', en: 'Read' } },
    { id: 'next', name: { pt: 'Próxima leitura', en: 'Up next' } },
    { id: 'queue', name: { pt: 'Na fila', en: 'In the queue' } },
  ] satisfies { id: State; name: Text }[],
  all: { pt: 'Minha estante no Hardcover', en: 'My shelf on Hardcover' },
  films: { pt: 'E os filmes, no Letterboxd', en: 'And the films, on Letterboxd' },
};

export const books: Book[] = [
  {
    id: 'scrum',
    title: same('Scrum'),
    subtitle: {
      pt: 'A arte de fazer o dobro do trabalho na metade do tempo',
      en: 'The Art of Doing Twice the Work in Half the Time',
    },
    author: 'Jeff Sutherland, J.J. Sutherland',
    shelf: 'craft',
    state: 'reading',
    synopsis: {
      pt: 'Um dos criadores do Scrum conta de onde veio o método e por que ele funciona: equipes pequenas, ciclos curtos, trabalho à vista de todos e uma pausa para melhorar ao fim de cada volta.',
      en: 'One of the creators of Scrum tells where the method came from and why it works: small teams, short cycles, work everyone can see, and a pause to improve at the end of each lap.',
    },
  },
  {
    id: 'sdd',
    title: same('Spec-Driven Development'),
    subtitle: {
      pt: 'O guia definitivo para construir software com agentes de IA',
      en: 'The Definitive Guide to Building Software with AI Agents',
    },
    author: 'Felipe Fontoura',
    shelf: 'ai',
    state: 'read',
    synopsis: {
      pt: 'Escrever e aprovar a especificação antes de o agente gerar código. O livro vai do requisito à produção em um projeto real, com uma aprovação humana entre as fases.',
      en: 'Write and approve the specification before the agent generates code. The book goes from requirement to production on a real project, with human approval between phases.',
    },
    note: {
      pt: 'Foi uma das fontes do workshop que ministrei na WebTech Network.',
      en: 'It was one of the sources for the workshop I taught at WebTech Network.',
    },
  },
  {
    id: 'agents',
    title: same('Building Applications with AI Agents'),
    subtitle: same('Designing and Implementing Multiagent Systems'),
    author: 'Michael Albada',
    shelf: 'ai',
    state: 'next',
    synopsis: {
      pt: 'Como projetar sistemas em que vários agentes dividem o trabalho: ferramentas, memória, orquestração, avaliação e o que muda quando isso vai para produção.',
      en: 'How to design systems where several agents share the work: tools, memory, orchestration, evaluation, and what changes when it all goes to production.',
    },
  },
  {
    id: 'ai-engineering',
    title: same('AI Engineering'),
    author: 'Chip Huyen',
    shelf: 'ai',
    state: 'queue',
    synopsis: {
      pt: 'Construir produtos sobre modelos que já existem: avaliar respostas, escrever prompts, buscar contexto, ajustar modelos e equilibrar custo e velocidade.',
      en: 'Building products on top of existing models: evaluating answers, prompting, retrieving context, fine-tuning, and balancing cost and speed.',
    },
  },
  {
    id: 'ml-systems',
    title: same('Designing Machine Learning Systems'),
    author: 'Chip Huyen',
    shelf: 'ai',
    state: 'queue',
    synopsis: {
      pt: 'O modelo é só uma parte. O livro trata do sistema inteiro: dados, treino, implantação, monitoramento e o que fazer quando o mundo muda e o modelo não.',
      en: 'The model is only one part. This is about the whole system: data, training, deployment, monitoring, and what to do when the world changes and the model does not.',
    },
  },
  {
    id: 'genai-dev',
    title: same('Generative AI for Software Development'),
    author: 'Sérgio Pereira',
    shelf: 'ai',
    state: 'queue',
    synopsis: {
      pt: 'Um olhar prático sobre as ferramentas de IA no dia a dia de quem programa: onde elas ajudam, onde atrapalham e como escolher entre elas.',
      en: 'A practical look at AI tools in a developer’s daily work: where they help, where they get in the way, and how to choose between them.',
    },
  },
  {
    id: 'ddia',
    title: same('Designing Data-Intensive Applications'),
    author: 'Martin Kleppmann',
    shelf: 'architecture',
    state: 'queue',
    synopsis: {
      pt: 'O que acontece por baixo dos bancos de dados e sistemas distribuídos: replicação, partições, transações, consistência e as trocas por trás de cada escolha.',
      en: 'What goes on underneath databases and distributed systems: replication, partitions, transactions, consistency, and the trade-offs behind each choice.',
    },
  },
  {
    id: 'fundamentals',
    title: same('Fundamentals of Software Architecture'),
    author: 'Mark Richards, Neal Ford',
    shelf: 'architecture',
    state: 'queue',
    synopsis: {
      pt: 'O papel de quem faz arquitetura, os principais estilos e como comparar um com o outro. Tudo em arquitetura é uma troca, e o livro ensina a enxergá-la.',
      en: 'The architect’s role, the main styles, and how to compare them. Everything in architecture is a trade-off, and the book teaches you to see it.',
    },
  },
  {
    id: 'hard-parts',
    title: same('Software Architecture: The Hard Parts'),
    author: 'Neal Ford, Mark Richards et al.',
    shelf: 'architecture',
    state: 'queue',
    synopsis: {
      pt: 'Para as decisões sem resposta certa: quando separar um serviço, quem é dono de cada dado e como coordenar o que foi separado.',
      en: 'For the decisions with no right answer: when to split a service, who owns each piece of data, and how to coordinate what was split.',
    },
  },
  {
    id: 'system-design',
    title: same('System Design Interview'),
    author: 'Alex Xu',
    shelf: 'architecture',
    state: 'queue',
    synopsis: {
      pt: 'Problemas clássicos de system design resolvidos passo a passo, do encurtador de links ao chat, partindo sempre de requisitos e estimativas.',
      en: 'Classic system design problems solved step by step, from a URL shortener to a chat, always starting from requirements and estimates.',
    },
  },
  {
    id: 'clean-architecture',
    title: same('Clean Architecture'),
    author: 'Robert C. Martin',
    shelf: 'craft',
    state: 'queue',
    synopsis: {
      pt: 'Regras de negócio no centro, detalhes nas bordas. Banco de dados, interface e framework viram decisões que podem esperar ou mudar.',
      en: 'Business rules in the centre, details at the edges. Database, interface and framework become decisions that can wait, or change.',
    },
  },
  {
    id: 'philosophy',
    title: same('A Philosophy of Software Design'),
    author: 'John Ousterhout',
    shelf: 'craft',
    state: 'queue',
    synopsis: {
      pt: 'Complexidade é o inimigo. O livro defende módulos profundos, com interfaces simples que escondem muito, e um design pensado com calma.',
      en: 'Complexity is the enemy. The book argues for deep modules, simple interfaces that hide a lot, and design that takes its time.',
    },
  },
];
