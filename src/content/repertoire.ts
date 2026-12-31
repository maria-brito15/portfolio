import type { Text } from '../lib/i18n';

export interface Piece {
  name: string;
  line: Text;
  stack: string[];
  year: string;
  repo?: string;
  live?: string;
  /** Being worked on right now */
  active?: boolean;
  /** Case study it belongs to (`featured` id) */
  caseId?: string;
  /** Its own picture, when it differs from the case study's */
  cover?: string;
}
export interface Group {
  id: string;
  title: Text;
  color: string;
  pieces: Piece[];
}

const gh = (name: string) => `https://github.com/maria-brito15/${name}`;

/**
 * Every project, grouped, most relevant first (groups and pieces alike). Reviewed against the
 * repositories on 2026-12-23: years are first commits, and unfinished or shared work says so.
 */
export const repertoire: Group[] = [
  {
    id: 'platforms',
    title: { pt: 'Plataformas full-stack', en: 'Full-stack platforms' },
    color: '#1FE08A',
    pieces: [
      {
        name: 'Reciclaki',
        caseId: 'reciclaki',
        line: {
          pt: 'Coleta seletiva em Belo Horizonte, com mapa, pontos e recompensas. Projeto em equipe.',
          en: 'Recycling in Belo Horizonte, with a map, points and rewards. Team project.',
        },
        stack: ['Next.js', 'TypeScript', 'MongoDB', 'RESTHeart', 'Leaflet'],
        year: '2026',
        live: 'https://plf-es-2026-2-ti2-7587100-reciclaki.vercel.app',
      },
      {
        name: 'ReColhe',
        caseId: 'recolhe',
        line: {
          pt: 'Liga excedentes de alimentos a ONGs próximas e mede o impacto.',
          en: 'Connects surplus food to nearby NGOs and measures the impact.',
        },
        stack: ['Next.js', 'TypeScript', 'PostgreSQL', 'Prisma', 'Gemini API'],
        year: '2026',
        repo: gh('recolhe'),
      },
      {
        name: 'EcoShop',
        caseId: 'ecoshop',
        active: true,
        line: {
          pt: 'Catálogo sustentável com identificação de materiais por IA. Finalista na PUC Minas.',
          en: 'Sustainable catalog with AI material identification. PUC Minas finalist.',
        },
        stack: ['Next.js', 'TypeScript', 'PostgreSQL', 'Prisma', 'Redis'],
        year: '2025',
        repo: gh('ecoshop-nextjs'),
      },
      {
        name: 'CS Atlas',
        line: {
          pt: 'Partidas, times e rankings do Counter-Strike competitivo. Roda só localmente, até a licença dos dados ser resolvida.',
          en: 'Matches, teams and rankings of competitive Counter-Strike. Local only, until the data licence is settled.',
        },
        stack: ['Next.js', 'TypeScript', 'PostgreSQL'],
        year: '2026',
        repo: gh('cs-atlas'),
      },
      {
        name: 'Car Rental',
        line: {
          pt: 'Aluguel de automóveis com análise financeira e contratos de crédito.',
          en: 'Car rental with financial review and credit contracts.',
        },
        stack: ['React', 'TypeScript', 'Express', 'MongoDB'],
        year: '2026',
        repo: gh('locadora-tp2-diaw'),
      },
      {
        name: 'TutorIA',
        line: {
          pt: 'Resumos, quizzes e flashcards a partir de textos e PDFs.',
          en: 'Summaries, quizzes and flashcards from texts and PDFs.',
        },
        stack: ['Java', 'Spark Framework', 'PostgreSQL', 'Gemini API'],
        year: '2025',
        repo: gh('TutorIA'),
      },
      {
        name: 'FinanceApp',
        line: {
          pt: 'Finanças pessoais com painel, gráficos e histórico.',
          en: 'Personal finance with a dashboard, charts and history.',
        },
        stack: ['Java', 'Spring Boot', 'React', 'PostgreSQL'],
        year: '2025',
        repo: gh('FinanceApp'),
      },
      {
        name: 'Planoriza',
        line: {
          pt: 'Tarefas para estudantes, com limite diário contra o burnout. Em equipe, finalista na PUC Minas.',
          en: 'Student planner with a daily cap against burnout. Team project, PUC Minas finalist.',
        },
        stack: ['JavaScript', 'Bootstrap'],
        year: '2025',
      },
      {
        name: 'Health Management',
        line: {
          pt: 'Atendimentos, receitas e exames. Baseado em um exemplo de aula.',
          en: 'Appointments, prescriptions and exams. Based on a class example.',
        },
        stack: ['Java', 'Spring Boot', 'React', 'PostgreSQL', 'Docker'],
        year: '2026',
        repo: gh('full-flow-assessment'),
      },
      {
        name: 'Inventory Manager',
        line: {
          pt: 'Controle de estoque com API REST e busca em tempo real.',
          en: 'Stock control with a REST API and live search.',
        },
        stack: ['Java', 'Spring Boot', 'React', 'PostgreSQL'],
        year: '2025',
      },
    ],
  },
  {
    id: 'ai',
    title: { pt: 'IA e método de engenharia', en: 'AI & engineering method' },
    color: '#FF4F9E',
    pieces: [
      {
        name: 'Juno',
        caseId: 'juno',
        active: true,
        line: {
          pt: 'Framework de prototipação com agentes e fidelidade ao sistema.',
          en: 'Agentic prototyping framework with system fidelity.',
        },
        stack: ['TypeScript', 'Node.js', 'React', 'PostgreSQL', 'Docker'],
        year: '2026',
      },
      {
        name: 'Sammy',
        caseId: 'sammy',
        active: true,
        line: {
          pt: 'Framework orientado a especificação para o Claude Code.',
          en: 'Spec-driven engineering framework for Claude Code.',
        },
        stack: ['Claude Code', 'Python'],
        year: '2026',
      },
      {
        name: 'Rabisco',
        caseId: 'rabisco',
        active: true,
        line: {
          pt: 'Pintura, formas e texto no mesmo desenho. Gratuito, para Windows, macOS e Linux.',
          en: 'Painting, shapes and text in the same drawing. Free, for Windows, macOS and Linux.',
        },
        stack: ['Rust', 'Flutter', 'Java', 'Spring Boot', 'PostgreSQL', 'SQLite'],
        year: '2026',
        live: 'https://rabiscostudio.netlify.app/',
      },
    ],
  },
  {
    id: 'sites',
    title: { pt: 'Sites para negócios', en: 'Websites for businesses' },
    color: '#FFC045',
    pieces: [
      {
        name: 'Paula Gabriela',
        caseId: 'sites',
        cover: 'paula',
        line: {
          pt: 'Instrutora de direção, com pacotes e preços.',
          en: 'Driving instructor, with packages and prices.',
        },
        stack: ['Astro', 'TypeScript', 'Tailwind CSS'],
        year: '2026',
        repo: gh('paula-gabriela-instrutora'),
        live: 'https://paulagabrielainstrutora.netlify.app/',
      },
      {
        name: 'Studio Portilho',
        caseId: 'sites',
        cover: 'portilho',
        line: {
          pt: 'Salão de beleza, com agendamento pelo WhatsApp.',
          en: 'Beauty studio, with booking over WhatsApp.',
        },
        stack: ['Astro', 'TypeScript', 'Tailwind CSS'],
        year: '2026',
        repo: gh('studio-portilho'),
        live: 'https://studioportilho.netlify.app/',
      },
      {
        name: 'Prosa Lourdes',
        caseId: 'sites',
        cover: 'prosa',
        line: {
          pt: 'Restaurante, com cardápio, iFood e reservas.',
          en: 'Restaurant, with menu, delivery and bookings.',
        },
        stack: ['Astro', 'TypeScript', 'Tailwind CSS'],
        year: '2026',
        repo: gh('prosa-lourdes-restaurante'),
        live: 'https://prosalourdesrestaurante.netlify.app/',
      },
    ],
  },
  {
    id: 'systems',
    title: { pt: 'APIs e sistemas', en: 'APIs & systems' },
    color: '#35A7FF',
    pieces: [
      {
        name: 'ShortURL',
        line: {
          pt: 'Encurtador com contagem atômica de cliques e cache.',
          en: 'URL shortener with atomic click counts and a cache.',
        },
        stack: ['TypeScript', 'Express', 'MongoDB', 'Redis'],
        year: '2026',
        repo: gh('shorturl-express'),
      },
      {
        name: 'Genshin Orchestra Watcher',
        line: {
          pt: 'Procura todo dia, em fontes oficiais, concertos orquestrais de Genshin Impact, e monta avisos por e-mail.',
          en: 'Searches official sources every day for Genshin Impact orchestral concerts, and builds email alerts.',
        },
        stack: ['Python', 'Beautiful Soup', 'pytest', 'GitHub Actions'],
        year: '2026',
        repo: gh('genshin-orchestra-watcher'),
      },
      {
        name: 'XAVi',
        line: {
          pt: 'Venda de bilhetes aéreos no terminal, com 120 testes. Projeto em equipe.',
          en: 'Airline ticket sales in the terminal, with 120 tests. Team project.',
        },
        stack: ['Java', 'JUnit'],
        year: '2026',
      },
      {
        name: 'WhatsApp Dispatcher',
        line: {
          pt: 'Campanhas e fluxos de mensagens. A camada de domínio está pronta; o envio ainda não.',
          en: 'Message campaigns and flows. The domain layer is built; sending is not yet.',
        },
        stack: ['TypeScript', 'DDD'],
        year: '2026',
      },
      {
        name: 'Products API',
        line: {
          pt: 'API REST com login por JWT em cookie httpOnly.',
          en: 'REST API with JWT login in an httpOnly cookie.',
        },
        stack: ['TypeScript', 'Express', 'JWT'],
        year: '2026',
        repo: gh('DIAW-RESTfulAPI-NodeJS'),
      },
      {
        name: 'Binary To-Do',
        line: {
          pt: 'Servidor HTTP em Java puro, com dados em arquivos binários próprios.',
          en: 'HTTP server in plain Java, with data in its own binary files.',
        },
        stack: ['Java', 'JavaScript'],
        year: '2026',
        repo: gh('todolist-bin'),
      },
      {
        name: 'ChatApp',
        line: {
          pt: 'Chat multiusuário com sockets TCP e threads.',
          en: 'Multi-user chat with TCP sockets and threads.',
        },
        stack: ['Java'],
        year: '2025',
        repo: gh('chatApp_java'),
      },
    ],
  },
  {
    id: 'tools',
    title: { pt: 'Ferramentas pequenas', en: 'Small tools' },
    color: '#8A5CFF',
    pieces: [
      {
        name: 'Ouvido',
        line: {
          pt: 'Descobre a música que está tocando no computador, sem usar o microfone.',
          en: 'Names the song playing on your computer, without using the microphone.',
        },
        stack: ['Python', 'Qt', 'Gemini API'],
        year: '2026',
        repo: gh('ouvido'),
        live: 'https://maria-brito15.github.io/ouvido/',
      },
      {
        name: 'Expense Receipt',
        line: {
          pt: 'Controle de gastos com cara de recibo, offline.',
          en: 'Expense tracking that looks like a receipt, offline.',
        },
        stack: ['JavaScript'],
        year: '2026',
        repo: gh('expense-receipt.local'),
        live: 'https://maria-brito15.github.io/expense-receipt.local/',
      },
      {
        name: 'File Name Standardizer',
        line: {
          pt: 'Títulos bagunçados viram nomes de arquivo limpos.',
          en: 'Messy titles become clean file names.',
        },
        stack: ['JavaScript'],
        year: '2026',
        repo: gh('file-name-standardizer'),
        live: 'https://maria-brito15.github.io/file-name-standardizer/',
      },
      {
        name: 'Workout Tracker',
        line: {
          pt: 'Treinos, rotinas e descanso, sem conta.',
          en: 'Workouts, routines and rest timers, no account.',
        },
        stack: ['JavaScript'],
        year: '2026',
        repo: gh('workout-tracker'),
      },
      {
        name: 'Water Reminder',
        line: {
          pt: 'Registra a água e calcula o próximo lembrete.',
          en: 'Logs water and works out the next reminder.',
        },
        stack: ['PHP', 'Bootstrap'],
        year: '2025',
        repo: gh('water-reminder-php'),
      },
      {
        name: 'Weather Report',
        line: {
          pt: 'Tabela, CSV e gráfico da temperatura da semana.',
          en: 'Table, CSV and chart of the week’s temperature.',
        },
        stack: ['Python', 'Matplotlib'],
        year: '2025',
        repo: gh('weather-python'),
      },
    ],
  },
  {
    id: 'hardware',
    title: { pt: 'Hardware', en: 'Hardware' },
    color: '#FF4B1F',
    pieces: [
      {
        name: 'SafeDoor',
        line: {
          pt: 'Porta automática com sensor de luz, alarme e app Bluetooth.',
          en: 'Automatic door with a light sensor, alarm and Bluetooth app.',
        },
        stack: ['Arduino', 'C++', 'App Inventor'],
        year: '2025',
        repo: gh('safedoor-arduino'),
      },
      {
        name: 'Memory Game',
        line: {
          pt: 'LEDs, buzzer e um app que repete a sequência. Projeto em equipe.',
          en: 'LEDs, a buzzer and an app that repeats the sequence. Team project.',
        },
        stack: ['Arduino', 'C++', 'App Inventor'],
        year: '2025',
        repo: gh('jogo-da-memoria-arduino-appinventor'),
      },
    ],
  },
  {
    id: 'foundations',
    title: { pt: 'Fundamentos', en: 'Foundations' },
    color: '#B9B4AB',
    pieces: [
      {
        name: 'Algorithms & Data Structures',
        line: {
          pt: 'Listas, árvores, hash, ordenação e compressão.',
          en: 'Lists, trees, hashing, sorting and compression.',
        },
        stack: ['C', 'Java', 'TypeScript'],
        year: '2025',
        repo: gh('algorithms-and-data-structures'),
      },
      {
        name: 'Competitive Programming',
        line: {
          pt: 'Problemas resolvidos, organizados por tema.',
          en: 'Solved problems, organised by topic.',
        },
        stack: ['Java', 'C'],
        year: '2025',
        repo: gh('competitive-programming'),
      },
      {
        name: 'Movie Catalog',
        line: {
          pt: 'Busca, favoritos e painel de administração.',
          en: 'Search, favourites and an admin panel.',
        },
        stack: ['JavaScript', 'Bootstrap', 'Chart.js', 'JSON Server'],
        year: '2025',
        repo: gh('catalogo-filmes'),
      },
      {
        name: 'People Management',
        line: {
          pt: 'Cadastro de alunos e professores no terminal.',
          en: 'Student and teacher records in the terminal.',
        },
        stack: ['C++'],
        year: '2025',
        repo: gh('sistema-gerenciamento-pessoas-cpp'),
      },
      {
        name: 'Bank Account Simulator',
        line: {
          pt: 'Depósitos, saques, transferências e histórico.',
          en: 'Deposits, withdrawals, transfers and history.',
        },
        stack: ['C++'],
        year: '2025',
        repo: gh('simulador-conta-bancaria'),
      },
    ],
  },
];

/** The picture of a piece in public/images/work, drawn by scripts/renderWork.mjs. */
export const coverOf = ({ name, caseId, cover }: Piece) =>
  cover ??
  caseId ??
  name
    .toLowerCase()
    .replace('&', 'and')
    .replace(/[^a-z0-9]+/g, '-');

export const PROJECT_COUNT = repertoire.reduce((total, { pieces }) => total + pieces.length, 0);
