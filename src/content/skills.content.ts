// Competências (spec 003, T4.4). Copiadas de `src/data/skillTimeline.ts` sem alteração. `since: null` do antigo
// vira ausente (nunca ano estimado); `since` e `source` aparecem juntos ou nenhum. Spec 011 (2026-12-10):
// itens e o grupo de IA do currículo atual da Duda entram sem `since`/`source` (o currículo não diz).
// Spec 017: `name` pode ser `{ pt, en }` quando é descrição, não nome próprio (TD-002).
import type { ContentSkillGroup } from './schema/skills';

export const skillGroups: ContentSkillGroup[] = [
  {
    id: 'languages',
    title: {
      pt: 'Linguagens',
      en: 'Languages',
    },
    items: [
      {
        name: 'Java',
        since: 2025,
        source: {
          pt: 'EcoShop v1',
          en: 'EcoShop v1',
        },
      },
      {
        name: 'JavaScript',
        since: 2025,
        source: {
          pt: 'Planoriza',
          en: 'Planoriza',
        },
      },
      {
        name: 'TypeScript',
        since: 2026,
        source: {
          pt: 'EcoShop v2',
          en: 'EcoShop v2',
        },
      },
      {
        name: 'Python',
        since: 2026,
        source: {
          pt: 'Imersão Alura',
          en: 'Alura immersion',
        },
      },
      // Spec 017 (2026-12-11): "C/C++" separado em C e C++ (o schema permite) e C# novo, sem `since`/`source`.
      { name: 'C' },
      { name: 'C++' },
      { name: 'C#' },
      {
        name: 'PHP',
      },
    ],
  },
  {
    id: 'frontend',
    title: {
      pt: 'Front-end',
      en: 'Front-end',
    },
    items: [
      {
        name: 'HTML5 · CSS3',
        since: 2025,
        source: {
          pt: 'Planoriza',
          en: 'Planoriza',
        },
      },
      {
        name: 'Next.js',
        since: 2026,
        source: {
          pt: 'EcoShop v2',
          en: 'EcoShop v2',
        },
      },
      {
        name: 'Figma',
        since: 2026,
        source: {
          pt: 'DevArt',
          en: 'DevArt',
        },
      },
      {
        name: 'React',
      },
      {
        name: 'Tailwind CSS',
      },
      { name: 'Vite' },
      { name: 'Bootstrap' },
    ],
  },
  {
    id: 'data',
    title: {
      pt: 'Back-end e dados',
      en: 'Back-end and data',
    },
    items: [
      {
        name: 'PostgreSQL',
        since: 2025,
        source: {
          pt: 'EcoShop v1',
          en: 'EcoShop v1',
        },
      },
      {
        name: 'Node.js · Express',
        since: 2026,
        source: {
          pt: 'ShortURL',
          en: 'ShortURL',
        },
      },
      {
        name: 'MongoDB',
        since: 2026,
        source: {
          pt: 'ShortURL',
          en: 'ShortURL',
        },
      },
      {
        name: 'Redis',
        since: 2026,
        source: {
          pt: 'EcoShop v2',
          en: 'EcoShop v2',
        },
      },
      {
        name: 'Prisma ORM',
        since: 2026,
        source: {
          pt: 'EcoShop v2',
          en: 'EcoShop v2',
        },
      },
      {
        name: 'BullMQ',
        since: 2026,
        source: {
          pt: 'WhatsApp Dispatcher',
          en: 'WhatsApp Dispatcher',
        },
      },
      {
        name: 'Spring Boot',
      },
      { name: 'Spark Framework' },
      { name: 'JWT · BCrypt' },
      { name: 'Supabase' },
      { name: 'JDBC' },
      { name: 'Flyway' },
    ],
  },
  {
    id: 'quality',
    title: {
      pt: 'Testes e DevOps',
      en: 'Testing and DevOps',
    },
    items: [
      {
        name: 'JUnit 5 · Mockito',
        since: 2025,
        source: {
          pt: 'EcoShop v1',
          en: 'EcoShop v1',
        },
      },
      {
        name: 'Docker',
        since: 2025,
        source: {
          pt: 'EcoShop v1',
          en: 'EcoShop v1',
        },
      },
      {
        name: 'GitHub Actions',
        since: 2026,
        source: {
          pt: 'EcoShop v2',
          en: 'EcoShop v2',
        },
      },
      {
        name: 'Zod',
        since: 2026,
        source: {
          pt: 'EcoShop v2',
          en: 'EcoShop v2',
        },
      },
      {
        name: 'Jest',
      },
      {
        name: 'Git',
      },
      { name: 'Docker Compose' },
      { name: 'GitHub Container Registry' },
      { name: 'Testcontainers' },
      { name: 'Playwright' },
    ],
  },
  {
    id: 'ai',
    title: { pt: 'Inteligência artificial', en: 'Artificial intelligence' },
    items: [
      { name: 'Google Gemini API' },
      { name: 'Azure Custom Vision' },
      { name: 'Claude Code' },
    ],
  },
  // Spec 017 (2026-12-11): itens da Duda, sem `since`/`source`. EN do título e do item descritivo é
  // tradução do Claude, a revisar.
  {
    id: 'embedded',
    title: { pt: 'Sistemas embarcados', en: 'Embedded systems' },
    items: [
      { name: 'Arduino' },
      {
        name: {
          pt: 'Programação em C/C++ para microcontroladores',
          en: 'C/C++ programming for microcontrollers',
        },
      },
      { name: 'MIT App Inventor' },
      { name: 'Bluetooth' },
    ],
  },
];
