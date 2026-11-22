// Textos de interface do acadêmico (spec 007, T2.3). Fora de `ui.ts` (mesma razão do `catalogText.ts` da
// 005: orçamento do chunk de entrada). Os rótulos são os que a página já mostrava (`Academics.tsx`
// antigo), salvo a frase da escala e os estados de formação, que vêm de decisões da Duda (abaixo).
// O texto de CONTEÚDO (disciplinas, notas, marcos, formação) vem de `src/content/academics.content.ts`.
// A paridade PT/EN é testada em `academicsText.test.ts`.
export const academicsText = {
  pt: {
    title: 'Trajetória acadêmica',
    intro:
      'Formação na PUC Minas, de Ciência da Computação a Engenharia de Software, com os projetos, monitorias e atividades de cada ano.',
    sections: {
      programs: 'Formação',
      path: 'Linha do tempo',
      years: 'O que fiz em cada ano',
      courses: 'Disciplinas e notas',
    },
    // Estado da formação em texto (mockup `Academico.dc.html`): "cursado até 2026", "em andamento · previsão 2029".
    studied: (end: number) => `cursado até ${end}`,
    ongoing: (end: number) => `em andamento · previsão ${end}`,
    kinds: { project: 'Projeto' },
    cols: { period: 'Período', activity: 'Atividade', type: 'Tipo' },
    courseCols: { name: 'Disciplina', hours: 'Horas', modality: 'Modalidade', grade: 'Nota' },
    modality: { presencial: 'Presencial', hibrida: 'Híbrida', virtual: 'Virtual' },
    inProgress: 'em andamento',
    // Q-D3 (decisão da Duda, 2026-11-19): escala de 0 a 100 e só disciplinas aprovadas. A frase não existe
    // no conteúdo da 003 (conferido na T1.1), então vive aqui, como texto de interface.
    scale: 'só disciplinas aprovadas · nota de 0 a 100',
    average: (value: string, count: number) =>
      `média ${value} · ${count} ${count === 1 ? 'disciplina' : 'disciplinas'}`,
    emptySemester: 'Disciplinas e notas a preencher.',
    inProgressNote: 'Nenhuma disciplina concluída ainda neste semestre.',
    captionOf: (semester: string, program: string) => `${semester} · ${program}`,
    resume: 'Ver o currículo →',
    decimal: ',',
  },
  en: {
    title: 'Academic record',
    intro:
      'Studies at PUC Minas, from Computer Science to Software Engineering, with the projects, TA work and activities of each year.',
    sections: {
      programs: 'Degrees',
      path: 'Timeline',
      years: 'What I did each year',
      courses: 'Courses and grades',
    },
    studied: (end: number) => `studied until ${end}`,
    ongoing: (end: number) => `in progress · expected ${end}`,
    kinds: { project: 'Project' },
    cols: { period: 'Period', activity: 'Activity', type: 'Type' },
    courseCols: { name: 'Course', hours: 'Hours', modality: 'Modality', grade: 'Grade' },
    modality: { presencial: 'In person', hibrida: 'Hybrid', virtual: 'Online' },
    inProgress: 'in progress',
    scale: 'approved courses only · grade from 0 to 100',
    average: (value: string, count: number) =>
      `average ${value} · ${count} ${count === 1 ? 'course' : 'courses'}`,
    emptySemester: 'Courses and grades to be added.',
    inProgressNote: 'No course completed yet this semester.',
    captionOf: (semester: string, program: string) => `${semester} · ${program}`,
    resume: 'See the resume →',
    decimal: '.',
  },
} as const;

export type AcademicsText = (typeof academicsText)['pt' | 'en'];
