import type { Text } from '../lib/i18n';

export interface Project {
  id: string;
  name: string;
  kind: Text;
  /** A shorter `kind` for the browser tab and search results, which cut long titles. */
  title?: Text;
  line: Text;
  /** What Duda did herself, apart from what the team did. */
  part: Text;
  stack: string[];
  year: string;
  /** Public repository; absent when the project is private. */
  repo?: string;
  private?: boolean;
  /** Shown on the home page */
  lead?: boolean;
  /** Being worked on right now */
  active?: boolean;
  /** Live sites */
  links?: { label: string; href: string }[];
  color: string;
  alt: Text;
  /** Describes the blueprint image. */
  plan: Text;
}

/** Act III, most relevant first: leadership, a product of her own, then purpose and method. Facts come from the previous portfolio's content files. `kind` and `line` are condensed from them. */
export const featured: Project[] = [
  {
    id: 'reciclaki',
    lead: true,
    name: 'Reciclaki',
    kind: { pt: 'Coleta seletiva com recompensas', en: 'Recycling with rewards' },
    line: {
      pt: 'Mostra onde entregar cada material em Belo Horizonte, transforma o descarte em pontos, recebe denúncias e abre os números para todo mundo. No ar com dados de demonstração.',
      en: 'Shows where to take each material in Belo Horizonte, turns recycling into points, takes citizen reports and opens the figures to everyone. Live with demo data.',
    },
    part: {
      pt: 'liderei a técnica e a gestão de um time de sete estudantes, e programei junto.',
      en: 'tech lead and project manager of a team of seven students, and I coded along.',
    },
    stack: ['Next.js', 'TypeScript', 'MongoDB', 'RESTHeart', 'Zod', 'Playwright'],
    year: '2026',
    repo: 'https://github.com/maria-brito15/reciclaki',
    links: [{ label: 'Reciclaki', href: 'https://plf-es-2026-2-ti2-7587100-reciclaki.vercel.app' }],
    color: '#E5924A',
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
    id: 'rabisco',
    lead: true,
    active: true,
    name: 'Rabisco',
    title: {
      pt: 'Pintura e formas no mesmo desenho',
      en: 'Painting and shapes in one drawing',
    },
    kind: {
      pt: 'Aplicativo de arte digital para computador',
      en: 'Digital art app for the desktop',
    },
    line: {
      pt: 'Pintura, vetor e texto no mesmo arquivo, sem conta e sem internet. Feito no Brasil, gratuito e já disponível para Windows, macOS e Linux.',
      en: 'Painting, vectors and text in one file, with no account and no internet. Made in Brazil, free, and out now for Windows, macOS and Linux.',
    },
    part: {
      pt: 'fundadora: produto, arquitetura e desenvolvimento, sozinha por enquanto.',
      en: 'founder: product, architecture and development, solo for now.',
    },
    stack: [
      'Rust',
      'wgpu',
      'Flutter',
      'SQLite',
      'Java',
      'Spring Boot',
      'PostgreSQL',
      'Python',
      'GitHub Actions',
    ],
    year: '2026',
    private: true,
    links: [{ label: 'Rabisco', href: 'https://rabiscostudio.netlify.app/' }],
    color: '#62A9CF',
    alt: {
      pt: 'Ilustração: uma tela de pintura no palco, metade em pixels e metade em curvas vetoriais',
      en: 'Illustration: a canvas on stage, half in pixels and half in vector curves',
    },
    plan: {
      pt: 'Arquitetura: o aplicativo em Flutter leva um núcleo em Rust, que desenha na GPU e grava no formato .rbsc. Um servidor em Java cuida de conta e sincronização. A versão web ainda é plano. Contratos e portões de aprovação governam tudo.',
      en: 'Architecture: the Flutter app carries a Rust core, which draws on the GPU and saves to the .rbsc format. A Java server handles accounts and sync. The web version is still a plan. Contracts and approval gates govern all of it.',
    },
  },
  {
    id: 'recolhe',
    lead: true,
    name: 'ReColhe',
    kind: { pt: 'Excedentes de comida viram refeição', en: 'Surplus food becomes a meal' },
    line: {
      pt: 'Liga quem tem comida sobrando a instituições próximas. A fila dá mais chance a quem está perto sem esquecer os outros, e a doação continua mesmo se a IA falhar.',
      en: 'Connects people with surplus food to nearby institutions. The queue favours whoever is close without forgetting the rest, and the donation goes on even if the AI fails.',
    },
    part: {
      pt: 'projeto acadêmico que fiz sozinha, da interface ao banco de dados.',
      en: 'a university project I built on my own, from interface to database.',
    },
    stack: ['Next.js', 'TypeScript', 'PostgreSQL', 'Prisma', 'Gemini API', 'Leaflet'],
    year: '2026',
    repo: 'https://github.com/maria-brito15/recolhe',
    links: [{ label: 'Demo', href: 'https://maria-brito15.github.io/recolhe/' }],
    color: '#74BE8F',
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
    id: 'ecoshop',
    lead: true,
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
      pt: 'Reúne produtos sustentáveis e explica os selos. Com uma foto, o scanner tenta reconhecer um material e diz como descartar ou reaproveitar.',
      en: 'Gathers sustainable products and explains their seals. From a photo, the scanner tries to recognise a material and says how to dispose of it or reuse it.',
    },
    part: {
      pt: 'na v1, em equipe, liderança técnica, back-end e IA. A v2 refiz sozinha.',
      en: 'on v1, in a team, tech lead, back end and AI. I rebuilt v2 on my own.',
    },
    stack: [
      'Next.js',
      'React',
      'TypeScript',
      'PostgreSQL',
      'Prisma',
      'Redis',
      'Azure Custom Vision',
      'Gemini API',
    ],
    year: '2025–2026',
    repo: 'https://github.com/maria-brito15/ecoshop-nextjs',
    links: [{ label: 'Demo', href: 'https://maria-brito15.github.io/ecoshop-nextjs/' }],
    color: '#74BE8F',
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
    id: 'juno',
    lead: true,
    active: true,
    name: 'Juno',
    kind: {
      pt: 'Prototipação de interfaces com agentes',
      en: 'Agentic UI prototyping',
    },
    line: {
      pt: 'Transforma requisitos aprovados em telas clicáveis, confere o resultado contra o que foi combinado e deixa a decisão com uma pessoa.',
      en: 'Turns approved requirements into clickable screens, checks the result against what was agreed and leaves the decision to a person.',
    },
    part: {
      pt: 'arquitetura, especificações e desenvolvimento, sozinha, dentro da WebTech Network.',
      en: 'architecture, specs and development, on my own, within WebTech Network.',
    },
    stack: ['Node.js', 'TypeScript', 'Fastify', 'React', 'PostgreSQL', 'Docker', 'SSE'],
    year: '2026',
    private: true,
    color: '#D97F9F',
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
    id: 'sammy',
    lead: true,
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
      pt: 'Você conversa com um agente só, e ele chama os especialistas certos. As decisões importantes esperam pela sua aprovação.',
      en: 'You talk to a single agent, and it brings in the right specialists. The important decisions wait for your approval.',
    },
    part: {
      pt: 'arquitetura, método e desenvolvimento, na WebTech Network.',
      en: 'architecture, method and development, at WebTech Network.',
    },
    stack: ['Claude Code', 'Python', 'Spec-Driven Development', 'GitHub Issues'],
    year: '2026',
    private: true,
    color: '#EBB44E',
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
    id: 'sites',
    name: 'Local Business Sites',
    title: {
      pt: 'Três sites para BH',
      en: 'Three sites in Brazil',
    },
    kind: {
      pt: 'Três negócios de Belo Horizonte, dois no ar',
      en: 'Three Belo Horizonte businesses, two live',
    },
    line: {
      pt: 'Uma instrutora de direção, um salão e um restaurante. Rápidos, acessíveis e prontos para o contato pelo WhatsApp.',
      en: 'A driving instructor, a beauty studio and a restaurant. Fast, accessible and one tap away from WhatsApp.',
    },
    part: {
      pt: 'design, desenvolvimento e publicação.',
      en: 'design, development and publishing.',
    },
    stack: ['Astro', 'TypeScript', 'Tailwind CSS', 'Playwright'],
    year: '2026',
    links: [
      { label: 'Paula Gabriela', href: 'https://paulagabrielainstrutora.netlify.app/' },
      { label: 'Studio Portilho', href: 'https://studioportilho.netlify.app/' },
    ],
    color: '#EBB44E',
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
