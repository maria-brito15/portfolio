import type { Text } from '../lib/i18n';

/** Everything this site is made with. Only what is really in package.json and in use. */
export const stack: { title: Text; tools: string[] }[] = [
  {
    title: { pt: 'Base', en: 'Foundation' },
    tools: ['React 19', 'TypeScript', 'Vite', 'React Router', 'Tailwind CSS', 'Zod'],
  },
  {
    title: { pt: 'Palco e movimento', en: 'Stage & motion' },
    tools: ['Three.js', 'React Three Fiber', 'GLSL', 'GSAP', 'Lenis', 'D3 Force'],
  },
  {
    title: { pt: 'Qualidade', en: 'Quality' },
    tools: ['Playwright', 'axe', 'Vitest', 'Testing Library', 'ESLint', 'Prettier'],
  },
  {
    title: { pt: 'Nos bastidores', en: 'Behind the scenes' },
    tools: ['Claude Code', 'Spec-Driven Development', 'Node.js', 'GitHub API', 'Shiki', 'EmailJS'],
  },
];
