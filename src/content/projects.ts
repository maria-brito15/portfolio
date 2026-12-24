import type { Text } from '../lib/i18n';

export interface Project {
  id: string;
  name: string;
  kind: Text;
  /** A shorter `kind` for the browser tab and search results, which cut long titles. */
  title?: Text;
  line: Text;
  stack: string[];
  year: string;
  /** Public repository; absent when the project is private. */
  repo?: string;
  private?: boolean;
  /** Being worked on right now */
  active?: boolean;
  /** Live sites */
  links?: { label: string; href: string }[];
  color: string;
  alt: Text;
  /** Describes the blueprint image. */
  plan: Text;
}

/** Act III, most relevant first. Facts come from the previous portfolio's content files. `kind` and `line` are condensed from them. */
export const featured: Project[] = [
  {
    id: 'juno',
    active: true,
    name: 'Juno',
    kind: {
      pt: 'Prototipação de interfaces com agentes',
      en: 'Agentic UI prototyping',
    },
    line: {
      pt: 'Transforma requisitos aprovados em protótipos rastreáveis, com referências travadas por SHA-256 e decisões humanas assinadas com Ed25519.',
      en: 'Turns approved requirements into traceable prototypes, with SHA-256 locked references and Ed25519-signed human decisions.',
    },
    stack: ['Node.js', 'TypeScript', 'PostgreSQL', 'Docker', 'SSE'],
    year: '2026',
    private: true,
    color: '#FF4F9E',
    alt: {
      pt: 'Ilustração: três gerações de um protótipo empilhadas, a última travada e aprovada',
      en: 'Illustration: three generations of a prototype stacked up, the last one locked and approved',
    },
    plan: {
      pt: 'Arquitetura: requisitos aprovados e referências travadas entram em um núcleo puro, usado por uma conversa no terminal ou no navegador, com executores local e hospedado, Workspace em PostgreSQL, verificação visual e decisão humana assinada.',
      en: 'Architecture: approved requirements and locked references feed a pure core, used through a conversation in the terminal or the browser, with local and hosted runners, a PostgreSQL workspace, visual checks and a signed human decision.',
    },
  },
  {
    id: 'rabisco',
    active: true,
    name: 'Rabisco',
    title: {
      pt: 'Arte digital com specs antes do código',
      en: 'Digital art, specified before code',
    },
    kind: {
      pt: 'Plataforma de arte digital, especificada antes do código',
      en: 'Digital art platform, specified before code',
    },
    line: {
      pt: 'Pixels e vetores no mesmo quadro, com núcleo em Rust e desenho na GPU. Uma organização no GitHub com portões de aprovação, contratos e um formato de arquivo já testado contra 2.000 interrupções.',
      en: 'Pixels and vectors on one canvas, with a Rust core drawing on the GPU. A GitHub organization with approval gates, contracts and a file format already tested against 2,000 forced crashes.',
    },
    stack: ['Spec-Driven Development', 'Rust', 'SQLite', 'Python', 'GitHub Actions'],
    year: '2026',
    repo: 'https://github.com/rabisco-studio/platform',
    color: '#35A7FF',
    alt: {
      pt: 'Ilustração: uma tela de pintura no palco, metade em pixels e metade em curvas vetoriais',
      en: 'Illustration: a canvas on stage, half in pixels and half in vector curves',
    },
    plan: {
      pt: 'Arquitetura planejada: clientes Flutter e web e um backend Java falam com um núcleo em Rust, que desenha na GPU e grava no formato .rbsc. Contratos e portões de aprovação governam tudo.',
      en: 'Planned architecture: Flutter and web clients and a Java backend talk to a Rust core, which draws on the GPU and saves to the .rbsc format. Contracts and approval gates govern all of it.',
    },
  },
  {
    id: 'ecoshop',
    active: true,
    name: 'EcoShop',
    title: {
      pt: 'Catálogo sustentável com scanner de IA',
      en: 'Sustainable catalog with an AI scanner',
    },
    kind: {
      pt: 'Catálogo sustentável e scanner de materiais com IA',
      en: 'Sustainable catalog and AI material scanner',
    },
    line: {
      pt: 'Nasceu em Java na faculdade e foi reescrito em Next.js, com cache em duas camadas e degradação graciosa quando a IA falha.',
      en: 'Born in Java at university, rewritten in Next.js, with a two-layer cache and graceful degradation when the AI services fail.',
    },
    stack: ['Next.js 15', 'React 19', 'PostgreSQL', 'Prisma', 'Redis', 'Gemini'],
    year: '2025–2026',
    repo: 'https://github.com/maria-brito15/ecoshop-nextjs',
    color: '#1FE08A',
    alt: {
      pt: 'Tela do EcoShop em um palco com luz verde',
      en: 'EcoShop screenshot on a stage in green light',
    },
    plan: {
      pt: 'Arquitetura: o cliente fala com o Next.js, que usa Redis, Prisma com PostgreSQL, Azure Custom Vision e Gemini.',
      en: 'Architecture: the client talks to Next.js, which uses Redis, Prisma with PostgreSQL, Azure Custom Vision and Gemini.',
    },
  },
  {
    id: 'sammy',
    active: true,
    name: 'Sammy',
    title: {
      pt: 'Engenharia com specs para o Claude Code',
      en: 'Spec-driven engineering for Claude Code',
    },
    kind: {
      pt: 'Engenharia orientada a especificação para o Claude Code',
      en: 'Spec-driven engineering for Claude Code',
    },
    line: {
      pt: 'Um agente orquestrador coordena especialistas, do requisito à implementação, com portões de aprovação no caminho.',
      en: 'An orchestrator coordinates specialist agents from requirement to implementation, with approval gates along the way.',
    },
    stack: ['Claude Code', 'Spec-Driven Development', 'GitHub Issues'],
    year: '2026',
    private: true,
    color: '#FFC045',
    alt: {
      pt: 'Ilustração: um regente no centro ligado a um arco de agentes especialistas',
      en: 'Illustration: a conductor at the centre, connected to an arc of specialist agents',
    },
    plan: {
      pt: 'Arquitetura: o Sammy coordena agentes especialistas, skills e scripts. O trabalho vai do requisito à especificação, às tarefas e à verificação.',
      en: 'Architecture: Sammy coordinates specialist agents, skills and scripts. Work flows from requirement to specification, tasks and verification.',
    },
  },
  {
    id: 'reciclaki',
    name: 'Reciclaki',
    kind: { pt: 'Coleta seletiva com recompensas', en: 'Recycling with rewards' },
    line: {
      pt: 'Mapa de pontos de coleta, descarte que vira pontos, denúncias e painel de transparência para Belo Horizonte. Projeto em equipe.',
      en: 'A map of drop-off points, recycling that earns rewards, citizen reports and a transparency panel for Belo Horizonte. Team project.',
    },
    stack: ['Next.js', 'TypeScript', 'MongoDB', 'RESTHeart', 'Zod', 'Playwright'],
    year: '2026',
    links: [{ label: 'Reciclaki', href: 'https://plf-es-2026-2-ti2-7587100-reciclaki.vercel.app' }],
    color: '#FF8A1F',
    alt: {
      pt: 'Tela do Reciclaki em um palco com luz laranja',
      en: 'Reciclaki screenshot on a stage in orange light',
    },
    plan: {
      pt: 'Arquitetura: páginas e rotas de API em Next.js, com validação Zod, passam pelos serviços e chegam ao MongoDB por meio do RESTHeart.',
      en: 'Architecture: Next.js pages and API routes with Zod validation go through services to MongoDB via RESTHeart.',
    },
  },
  {
    id: 'recolhe',
    name: 'ReColhe',
    kind: { pt: 'Excedentes de comida viram refeição', en: 'Surplus food becomes a meal' },
    line: {
      pt: 'Convida até três ONGs próximas por vez, em uma fila com sorteio ponderado pela distância, e mede o impacto de cada doação.',
      en: 'Invites up to three nearby NGOs at a time from a distance-weighted queue, and measures the impact of every donation.',
    },
    stack: ['Next.js', 'PostgreSQL', 'Prisma', 'Gemini', 'Leaflet'],
    year: '2026',
    repo: 'https://github.com/maria-brito15/recolhe',
    color: '#1FE08A',
    alt: {
      pt: 'Ilustração: um mapa com rotas que saem de um mercado e chegam a três cozinhas',
      en: 'Illustration: a map with routes leaving a market and reaching three kitchens',
    },
    plan: {
      pt: 'Arquitetura: o excedente entra, a busca por raio encontra instituições, a fila ponderada envia até três convites de duas horas e a coleta gera o relatório de impacto.',
      en: 'Architecture: surplus comes in, a radius search finds institutions, a weighted queue sends up to three two-hour invites, and the pickup produces the impact report.',
    },
  },
  {
    id: 'sites',
    name: 'Local Business Sites',
    title: {
      pt: 'Três no ar em BH',
      en: 'Three live in Brazil',
    },
    kind: {
      pt: 'Três negócios de Belo Horizonte, no ar',
      en: 'Three Belo Horizonte businesses, live',
    },
    line: {
      pt: 'Uma instrutora de direção, um salão e um restaurante. Rápidos, acessíveis e prontos para o contato pelo WhatsApp.',
      en: 'A driving instructor, a beauty studio and a restaurant. Fast, accessible and one tap away from WhatsApp.',
    },
    stack: ['Astro', 'TypeScript', 'Tailwind CSS', 'Playwright'],
    year: '2026',
    links: [
      { label: 'Paula Gabriela', href: 'https://paulagabrielainstrutora.netlify.app/' },
      { label: 'Studio Portilho', href: 'https://studioportilho.netlify.app/' },
      { label: 'Prosa Lourdes', href: 'https://prosalourdesrestaurante.netlify.app/' },
    ],
    color: '#FFC045',
    alt: {
      pt: 'Telas dos sites da Paula Gabriela e do Studio Portilho em um palco com luz dourada',
      en: 'Screenshots of the Paula Gabriela and Studio Portilho sites on a stage in golden light',
    },
    plan: {
      pt: 'Arquitetura: conteúdo em arquivos tipados, gerado pelo Astro como HTML estático, testado com Playwright e publicado no Netlify.',
      en: 'Architecture: content in typed files, built by Astro into static HTML, tested with Playwright and deployed to Netlify.',
    },
  },
];
