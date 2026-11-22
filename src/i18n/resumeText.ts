// Textos de interface do currículo (spec 007, T2.1, T2.2). Ficam fora de `ui.ts` (mesma razão do
// `catalogText.ts` da 005: orçamento do chunk de entrada). O texto de CONTEÚDO vem de `src/content/`.
// Os rótulos abaixo são os que o currículo já mostrava (`src/data/resume.ts`), sem alteração.
// A paridade PT/EN é testada em `resumeText.test.ts`.
import type { Lang } from '../types';

export const expandableText = {
  pt: { more: 'Mostrar mais', less: 'Mostrar menos' },
  en: { more: 'Show more', less: 'Show less' },
} as const satisfies Record<Lang, { more: string; less: string }>;

export const resumeText = {
  pt: {
    print: 'Imprimir / salvar em PDF',
    printHint: 'Use “Salvar como PDF” na janela de impressão.',
    email: 'E-mail',
    sections: {
      about: 'Sobre mim',
      projects: 'Projetos em destaque',
      experience: 'Experiências',
      skills: 'Competências técnicas',
      education: 'Formação e idiomas',
      awards: 'Reconhecimentos',
    },
    skillsSummary: 'Tempo contado a partir do primeiro projeto ou curso com cada tecnologia.',
    skillAreas: 'Por área',
    experienceSummary: (n: number, since: number) => `${n} atividades desde ${since}`,
    awardsSummary: (n: number) => `${n} ${n === 1 ? 'reconhecimento' : 'reconhecimentos'}`,
    since: (year: number, source?: string) => `desde ${year}${source ? ` (${source})` : ''}`,
    expected: 'previsão',
    languagesLabel: 'Idiomas',
    academicsLink: 'Ver a trajetória acadêmica completa →',
    projectLink: 'Ver o projeto',
    repoLink: 'GitHub',
    caseLink: 'Ler o estudo de caso',
  },
  en: {
    print: 'Print / save as PDF',
    printHint: 'Choose “Save as PDF” in the print dialog.',
    email: 'Email',
    sections: {
      about: 'About me',
      projects: 'Featured projects',
      experience: 'Experience',
      skills: 'Technical skills',
      education: 'Education and languages',
      awards: 'Recognitions',
    },
    skillsSummary: 'Time counted from the first project or course using each technology.',
    skillAreas: 'By area',
    experienceSummary: (n: number, since: number) => `${n} activities since ${since}`,
    awardsSummary: (n: number) => `${n} ${n === 1 ? 'recognition' : 'recognitions'}`,
    since: (year: number, source?: string) => `since ${year}${source ? ` (${source})` : ''}`,
    expected: 'expected',
    languagesLabel: 'Languages',
    academicsLink: 'See the full academic record →',
    projectLink: 'View the project',
    repoLink: 'GitHub',
    caseLink: 'Read the case study',
  },
} as const;

export type ResumeText = (typeof resumeText)[Lang];
