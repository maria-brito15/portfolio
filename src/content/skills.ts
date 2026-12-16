import type { Text } from '../lib/i18n';

export interface SkillGroup {
  id: string;
  title: Text;
  color: string;
  skills: string[];
}

export const skillGroups: SkillGroup[] = [
  {
    id: 'languages',
    title: { pt: 'Linguagens', en: 'Languages' },
    color: '#FFC045',
    skills: ['Java', 'JavaScript', 'TypeScript', 'Python', 'C', 'C++', 'C#', 'PHP'],
  },
  {
    id: 'frontend',
    title: { pt: 'Front-end', en: 'Frontend' },
    color: '#FF4F9E',
    skills: [
      'HTML & CSS',
      'React',
      'Next.js',
      'Tailwind CSS',
      'Astro',
      'Vite',
      'Bootstrap',
      'Figma',
    ],
  },
  {
    id: 'backend',
    title: { pt: 'Back-end e dados', en: 'Backend & data' },
    color: '#1FE08A',
    skills: [
      'Node.js',
      'Express',
      'Spring Boot',
      'Spark Framework',
      'PostgreSQL',
      'MongoDB',
      'Redis',
      'Prisma',
      'BullMQ',
      'JWT & BCrypt',
      'JDBC',
      'Supabase',
      'Flyway',
    ],
  },
  {
    id: 'quality',
    title: { pt: 'DevOps e qualidade', en: 'DevOps & quality' },
    color: '#35A7FF',
    skills: [
      'Docker',
      'GitHub Actions',
      'Git',
      'JUnit & Mockito',
      'Zod',
      'Playwright',
      'Jest',
      'Testcontainers',
    ],
  },
  {
    id: 'ai',
    title: { pt: 'Inteligência artificial', en: 'AI' },
    color: '#8A5CFF',
    skills: ['Claude Code', 'Gemini API', 'Azure Custom Vision'],
  },
  {
    id: 'embedded',
    title: { pt: 'Sistemas embarcados', en: 'Embedded' },
    color: '#FF4B1F',
    skills: ['Arduino', 'Bluetooth', 'App Inventor'],
  },
];

/** Proof for each skill: only what the project's own stack lists. */
export const skillProjects: Record<string, string[]> = {
  Juno: ['Node.js', 'JavaScript', 'TypeScript', 'PostgreSQL', 'Docker'],
  Sammy: ['Claude Code', 'Python', 'Git'],
  EcoShop: [
    'Java',
    'Spark Framework',
    'JDBC',
    'JUnit & Mockito',
    'Next.js',
    'React',
    'TypeScript',
    'PostgreSQL',
    'Prisma',
    'Redis',
    'JWT & BCrypt',
    'Zod',
    'Azure Custom Vision',
    'Gemini API',
    'Docker',
    'GitHub Actions',
  ],
  Reciclaki: ['Next.js', 'React', 'TypeScript', 'MongoDB', 'Zod', 'Playwright'],
  ReColhe: [
    'Next.js',
    'React',
    'TypeScript',
    'Tailwind CSS',
    'PostgreSQL',
    'Prisma',
    'Zod',
    'Gemini API',
  ],
  'Business Sites': ['Astro', 'TypeScript', 'Tailwind CSS', 'Playwright'],
  'Car Rental': [
    'React',
    'Vite',
    'Express',
    'Node.js',
    'TypeScript',
    'MongoDB',
    'Docker',
    'Playwright',
  ],
  TutorIA: ['Java', 'Spark Framework', 'PostgreSQL', 'Gemini API', 'JWT & BCrypt'],
  FinanceApp: ['Java', 'Spring Boot', 'React', 'PostgreSQL', 'JWT & BCrypt'],
  ShortURL: [
    'Node.js',
    'Express',
    'TypeScript',
    'MongoDB',
    'Redis',
    'Zod',
    'Docker',
    'GitHub Actions',
  ],
  'Health Management': [
    'Java',
    'Spring Boot',
    'React',
    'PostgreSQL',
    'JUnit & Mockito',
    'Jest',
    'Docker',
  ],
  Planoriza: ['HTML & CSS', 'Bootstrap', 'JavaScript'],
  XAVi: ['Java', 'JUnit & Mockito'],
  SafeDoor: ['Arduino', 'C++', 'App Inventor', 'Bluetooth'],
  Algorithms: ['C', 'Java', 'TypeScript'],
  'Water Reminder': ['PHP', 'Bootstrap'],
  'This site': ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'Playwright'],
};

export const projectsUsing = (skill: string) =>
  Object.entries(skillProjects)
    .filter(([, skills]) => skills.includes(skill))
    .map(([project]) => project);
