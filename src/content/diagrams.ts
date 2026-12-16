import type { Text } from '../lib/i18n';

/**
 * Architecture of each headline project, on a 1600 × 1000 sheet. Used twice: the case study draws it
 * live, and scripts/renderWork.mjs prints it as the blueprint image. Type imports only, so that the
 * script can load this file directly.
 */
export interface Box {
  id: string;
  x: number;
  y: number;
  w: number;
  label: string;
  note: string;
  /** What this part is responsible for */
  role: Text;
  accent?: boolean;
}
export interface Diagram {
  boxes: Box[];
  edges: [from: string, to: string][];
}

export const BOX = 120;

const box = (
  id: string,
  [x, y, w]: [number, number, number],
  label: string,
  note: string,
  pt: string,
  en: string,
  accent = false,
): Box => ({ id, x, y, w, label, note, role: { pt, en }, accent });

/** Straight when the boxes share a row, otherwise down, across and down again. */
export function edgePath(boxes: Box[], [from, to]: [string, string]) {
  const a = boxes.find(({ id }) => id === from);
  const b = boxes.find(({ id }) => id === to);
  if (!a || !b) return '';
  const ay = a.y + BOX / 2;
  const by = b.y + BOX / 2;
  if (Math.abs(ay - by) < BOX) {
    const ahead = b.x > a.x;
    return `M${ahead ? a.x + a.w : a.x} ${ay}H${ahead ? b.x - 12 : b.x + b.w + 12}`;
  }
  const down = by > ay ? 1 : -1;
  const ax = a.x + a.w / 2;
  const bx = b.x + b.w / 2;
  const y1 = ay + (down * BOX) / 2;
  const y2 = by - (down * BOX) / 2 - down * 12;
  return `M${ax} ${y1}V${(y1 + y2) / 2}H${bx}V${y2}`;
}

export const diagrams: Record<string, Diagram> = {
  juno: {
    boxes: [
      box(
        'req',
        [90, 420, 270],
        'Requirements',
        'approved',
        'O que o produto precisa, já aprovado por uma pessoa.',
        'What the product needs, already approved by a person.',
      ),
      box(
        'core',
        [520, 420, 300],
        'Core',
        'pure',
        'As regras do framework, sem depender de onde ele roda.',
        'The rules of the framework, independent of where it runs.',
        true,
      ),
      box(
        'local',
        [410, 150, 250],
        'Local runner',
        'adapter',
        'Executa o Core na máquina de quem desenvolve.',
        'Runs the Core on a developer’s machine.',
      ),
      box(
        'hosted',
        [700, 150, 270],
        'Hosted runner',
        'adapter',
        'Executa o mesmo Core para o Workspace compartilhado.',
        'Runs the same Core for the shared Workspace.',
      ),
      box(
        'ws',
        [510, 700, 320],
        'Workspace',
        'PostgreSQL + SSE',
        'Espaço colaborativo, com atualizações em tempo real.',
        'Collaborative space, with real-time updates.',
      ),
      box(
        'verify',
        [980, 420, 270],
        'Visual checks',
        'L3 / L4, fail-closed',
        'Inspeciona a interface renderizada. Sem evidência, bloqueia.',
        'Inspects the rendered interface. Without evidence, it blocks.',
      ),
      box(
        'sign',
        [1290, 700, 250],
        'Human decision',
        'Ed25519 signed',
        'A aprovação de uma pessoa, assinada para cada geração.',
        'A person’s approval, signed for each generation.',
        true,
      ),
      box(
        'lock',
        [90, 150, 270],
        'References',
        'SHA-256 locked',
        'O sistema existente que o protótipo tem de respeitar, travado por hash.',
        'The existing system the prototype must respect, locked by hash.',
      ),
    ],
    edges: [
      ['req', 'core'],
      ['local', 'core'],
      ['hosted', 'core'],
      ['core', 'ws'],
      ['lock', 'core'],
      ['core', 'verify'],
      ['verify', 'sign'],
    ],
  },
  sammy: {
    boxes: [
      box(
        'sammy',
        [620, 150, 360],
        'Sammy',
        'orchestrator',
        'Conversa com a pessoa, escolhe a estratégia e delega.',
        'Talks to the person, picks the strategy and delegates.',
        true,
      ),
      box(
        'sub',
        [130, 420, 310],
        'Specialist agents',
        'analysis',
        'Requisitos, arquitetura, implementação e revisão, cada um com um limite claro.',
        'Requirements, architecture, implementation and review, each with a clear limit.',
      ),
      box(
        'skills',
        [640, 420, 320],
        'Reusable skills',
        'Claude Code',
        'Os comandos do fluxo, carregados só quando são necessários.',
        'The commands of the workflow, loaded only when needed.',
      ),
      box(
        'scripts',
        [1160, 420, 310],
        'Scripts',
        'deterministic',
        'Validam modelos, planejamento e repositório sem depender de IA.',
        'Validate templates, planning and the repository without relying on AI.',
      ),
      box(
        'r',
        [90, 720, 260],
        'Requirement',
        'source',
        'De onde cada tarefa vem.',
        'Where every task comes from.',
      ),
      box(
        's',
        [470, 720, 260],
        'Specification',
        'approval gate',
        'O que será feito, aprovado por uma pessoa.',
        'What will be built, approved by a person.',
      ),
      box(
        't',
        [860, 720, 260],
        'Tasks',
        'approval gate',
        'O trabalho dividido, cada parte ligada a um requisito.',
        'The work split up, each part tied to a requirement.',
      ),
      box(
        'v',
        [1250, 720, 260],
        'Verification',
        'evidence',
        'A prova de que a especificação foi cumprida.',
        'The proof that the specification was met.',
        true,
      ),
    ],
    edges: [
      ['sammy', 'sub'],
      ['sammy', 'skills'],
      ['sammy', 'scripts'],
      ['r', 's'],
      ['s', 't'],
      ['t', 'v'],
    ],
  },
  ecoshop: {
    boxes: [
      box(
        'client',
        [90, 420, 280],
        'Client',
        'stale-while-revalidate',
        'Mostra o dado em memória na hora e atualiza por trás, com validade de 30 segundos.',
        'Shows data from memory at once and refreshes behind it, with a 30-second lifetime.',
      ),
      box(
        'next',
        [510, 420, 300],
        'Next.js 15',
        'JWT + Zod',
        'Páginas e API no mesmo deploy, com sessão e entrada validadas.',
        'Pages and API in one deployment, with sessions and input validated.',
        true,
      ),
      box(
        'redis',
        [960, 150, 260],
        'Redis',
        'server cache',
        'Cache compartilhado do servidor. Se cair, a aplicação continua.',
        'Shared server cache. If it goes down, the app carries on.',
      ),
      box(
        'prisma',
        [960, 420, 260],
        'Prisma',
        'typed schema',
        'Acesso tipado aos dados e migrações.',
        'Typed data access and migrations.',
      ),
      box(
        'pg',
        [1300, 420, 240],
        'PostgreSQL',
        'data',
        'Produtos, marcas, certificados e usuários.',
        'Products, brands, certificates and users.',
      ),
      box(
        'vision',
        [360, 720, 340],
        'Azure Custom Vision',
        'identifies the material',
        'Classifica o material da foto em categorias controladas.',
        'Classifies the material in the photo into controlled categories.',
      ),
      box(
        'gemini',
        [800, 720, 320],
        'Gemini',
        'sustainability analysis',
        'Explica a sustentabilidade do material já identificado.',
        'Explains the sustainability of the material once identified.',
      ),
    ],
    edges: [
      ['client', 'next'],
      ['next', 'redis'],
      ['next', 'prisma'],
      ['prisma', 'pg'],
      ['next', 'vision'],
      ['next', 'gemini'],
    ],
  },
  reciclaki: {
    boxes: [
      box(
        'people',
        [90, 420, 280],
        'Citizens',
        'and waste pickers',
        'Registram descartes e entregas, denunciam e sugerem pontos.',
        'Log drop-offs and deliveries, report issues and suggest new points.',
      ),
      box(
        'city',
        [90, 150, 280],
        'City managers',
        'reports, drop-offs',
        'Acompanham denúncias, moderam sugestões e validam resgates.',
        'Follow reports, moderate suggestions and validate rewards.',
      ),
      box(
        'next',
        [500, 420, 300],
        'Next.js',
        'pages + API routes',
        'A aplicação inteira: telas, mapa e rotas de API.',
        'The whole application: screens, map and API routes.',
        true,
      ),
      box(
        'zod',
        [500, 150, 300],
        'Zod',
        'input validation',
        'Confere toda entrada antes que ela chegue às regras.',
        'Checks every input before it reaches the rules.',
      ),
      box(
        'svc',
        [920, 420, 260],
        'Services',
        'business rules',
        'Cálculo de pontos, resgates e ocupação dos pontos de coleta.',
        'Points, rewards and how full each drop-off point is.',
      ),
      box(
        'rest',
        [1290, 420, 250],
        'RESTHeart',
        'REST to MongoDB',
        'Expõe o banco como uma API REST.',
        'Exposes the database as a REST API.',
      ),
      box(
        'db',
        [1290, 720, 250],
        'MongoDB',
        'data',
        'Pontos, descartes, recompensas e denúncias.',
        'Points, drop-offs, rewards and reports.',
      ),
      box(
        'test',
        [500, 720, 300],
        'Playwright',
        'end-to-end tests',
        'Percorre a aplicação em desktop e celular.',
        'Walks through the app on desktop and mobile.',
      ),
    ],
    edges: [
      ['people', 'next'],
      ['city', 'next'],
      ['zod', 'next'],
      ['next', 'svc'],
      ['svc', 'rest'],
      ['rest', 'db'],
      ['test', 'next'],
    ],
  },
  recolhe: {
    boxes: [
      box(
        'in',
        [90, 420, 260],
        'Surplus',
        'type and deadline',
        'O lote de alimento, com quantidade e prazo de retirada.',
        'The batch of food, with its amount and pickup deadline.',
      ),
      box(
        'radius',
        [450, 420, 270],
        'Radius search',
        'Haversine, then route',
        'Filtra por linha reta e refina os mais próximos com a rota real.',
        'Filters by straight line, then refines the nearest with the real route.',
      ),
      box(
        'queue',
        [830, 420, 290],
        'Weighted queue',
        '3 invites, 2 hours',
        'Sorteio em que quem está perto tem mais chance, sem ganhar sempre.',
        'A draw where the closest have better odds, but never always win.',
        true,
      ),
      box(
        'pick',
        [1240, 420, 270],
        'Pickup',
        'accepted invite',
        'A instituição confirma e retira o alimento.',
        'The institution confirms and collects the food.',
      ),
      box(
        'report',
        [1240, 720, 270],
        'Impact report',
        'PDF or CSV',
        'CO₂, água, área agrícola e refeições de cada doação.',
        'CO₂, water, farmland and meals for each donation.',
      ),
      box(
        'db',
        [450, 720, 270],
        'PostgreSQL',
        'Prisma',
        'Excedentes, instituições e o estado de cada convite.',
        'Surplus, institutions and the state of every invite.',
      ),
      box(
        'ai',
        [90, 150, 260],
        'Gemini',
        'surplus forecast',
        'Prevê excedentes. Sem a chave, um cálculo próprio assume.',
        'Forecasts surplus. Without a key, a built-in calculation takes over.',
      ),
      box(
        'map',
        [450, 150, 310],
        'OpenRouteService',
        'real routes',
        'Distância e tempo reais. Se falhar, vale a linha reta.',
        'Real distance and time. If it fails, the straight line is used.',
      ),
    ],
    edges: [
      ['in', 'radius'],
      ['radius', 'queue'],
      ['queue', 'pick'],
      ['pick', 'report'],
      ['radius', 'db'],
      ['ai', 'in'],
      ['map', 'radius'],
    ],
  },
  sites: {
    boxes: [
      box(
        'content',
        [90, 420, 290],
        'Typed content',
        'empty stays out',
        'Preços, horários e contatos em um só lugar.',
        'Prices, hours and contacts in a single place.',
      ),
      box(
        'astro',
        [500, 420, 290],
        'Astro',
        'static build',
        'Gera a página inteira no build.',
        'Renders the whole page at build time.',
        true,
      ),
      box(
        'html',
        [910, 420, 260],
        'HTML',
        'works without JS',
        'O que o visitante recebe. As animações são um extra.',
        'What the visitor receives. Animations are an extra.',
      ),
      box(
        'net',
        [1290, 420, 250],
        'Netlify',
        'deploy',
        'Publica com cabeçalhos de segurança e de cache.',
        'Serves it with security and cache headers.',
      ),
      box(
        'tokens',
        [500, 150, 290],
        'Design tokens',
        'one brand per site',
        'Cores e tipografia de cada marca.',
        'Each brand’s colours and type.',
      ),
      box(
        'tests',
        [910, 720, 260],
        'Playwright',
        'a11y, links, SEO',
        'Confere acessibilidade, links, celular e metadados.',
        'Checks accessibility, links, mobile and metadata.',
      ),
    ],
    edges: [
      ['content', 'astro'],
      ['tokens', 'astro'],
      ['astro', 'html'],
      ['html', 'net'],
      ['tests', 'html'],
    ],
  },
};

const portuguese: Record<string, string> = {
  Requirements: 'Requisitos',
  Requirement: 'Requisito',
  approved: 'aprovados',
  pure: 'puro',
  'Local runner': 'Runner local',
  'Hosted runner': 'Runner remoto',
  adapter: 'adaptador',
  'Visual checks': 'Testes visuais',
  'L3 / L4, fail-closed': 'L3 / L4, sem brecha',
  'Human decision': 'Decisão humana',
  'Ed25519 signed': 'assinada, Ed25519',
  References: 'Referências',
  'SHA-256 locked': 'travadas, SHA-256',
  orchestrator: 'orquestrador',
  'Specialist agents': 'Especialistas',
  analysis: 'agentes de análise',
  'Reusable skills': 'Skills reutilizáveis',
  deterministic: 'determinísticos',
  source: 'origem',
  Specification: 'Especificação',
  'approval gate': 'com aprovação',
  Tasks: 'Tarefas',
  Verification: 'Verificação',
  evidence: 'evidência',
  Client: 'Cliente',
  'server cache': 'cache do servidor',
  'typed schema': 'schema tipado',
  data: 'dados',
  'identifies the material': 'identifica o material',
  'sustainability analysis': 'análise ambiental',
  Citizens: 'Cidadãos',
  'and waste pickers': 'e catadores',
  'City managers': 'Gestão pública',
  'reports, drop-offs': 'denúncias, pontos',
  'pages + API routes': 'páginas + rotas de API',
  'input validation': 'validação de entrada',
  Services: 'Serviços',
  'business rules': 'regras de negócio',
  'REST to MongoDB': 'REST para MongoDB',
  'end-to-end tests': 'testes ponta a ponta',
  Surplus: 'Excedente',
  'type and deadline': 'tipo e prazo',
  'Radius search': 'Busca por raio',
  'Haversine, then route': 'Haversine e rota',
  'Weighted queue': 'Fila ponderada',
  '3 invites, 2 hours': '3 convites, 2 horas',
  Pickup: 'Retirada',
  'accepted invite': 'convite aceito',
  'Impact report': 'Impacto',
  'PDF or CSV': 'PDF ou CSV',
  'surplus forecast': 'prevê excedentes',
  'real routes': 'rotas reais',
  'Typed content': 'Conteúdo tipado',
  'empty stays out': 'vazio não aparece',
  'static build': 'build estático',
  'works without JS': 'funciona sem JS',
  'one brand per site': 'uma marca por site',
  'a11y, links, SEO': 'a11y, links, SEO',
};
/** The words on a box, in either language. Terms with no entry are the same in both. */
export const word = (text: string, lang: keyof Text) =>
  lang === 'pt' ? (portuguese[text] ?? text) : text;
