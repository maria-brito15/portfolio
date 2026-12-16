import type { Text } from '../lib/i18n';

export interface Experience {
  id: string;
  period: Text;
  /** What I did. */
  title: Text;
  /** Where. */
  place: Text;
  points: Text[];
}

const same = (text: string): Text => ({ pt: text, en: text });

/** WebTech Network has a section of its own: see webtech.ts. */
export const experience: Experience[] = [
  {
    id: 'ciberconsciente',
    period: same('2026'),
    title: { pt: 'Conscientização em cibersegurança', en: 'Cybersecurity awareness' },
    place: same('Ciberconsciente, PUC Minas'),
    points: [
      {
        pt: 'Organizei em conjunto e ministrei uma palestra de 1h30 sobre segurança no dia a dia para 15 mulheres atendidas pelo Instituto Por Elas, com validação formal do Instituto.',
        en: 'Co-organised and gave a 90-minute talk on everyday security for 15 women served by Instituto Por Elas, formally validated by the Institute.',
      },
    ],
  },
  {
    id: 'monitoria',
    period: same('02/2026'),
    title: { pt: 'Monitoria', en: 'Teaching assistant' },
    place: {
      pt: 'Desenvolvimento de Interfaces Web, PUC Minas',
      en: 'Web Interface Development, PUC Minas',
    },
    points: [
      {
        pt: 'Acompanho os estudantes nas atividades práticas.',
        en: 'Supporting students through their practical work.',
      },
    ],
  },
  {
    id: 'finalista',
    period: same('2025–2026'),
    title: { pt: 'Duas vezes finalista', en: 'Two-time finalist' },
    place: { pt: 'Melhores Trabalhos, PUC Minas', en: 'Best Projects, PUC Minas' },
    points: [{ pt: 'Com o EcoShop e o Planoriza.', en: 'With EcoShop and Planoriza.' }],
  },
  {
    id: 'icpc',
    period: same('02/2025'),
    title: { pt: 'Maratona de Programação', en: 'Programming Marathon' },
    place: same('SBC / ICPC Brasil'),
    points: [
      {
        pt: 'Participei da maratona nacional de programação competitiva.',
        en: 'Competed in the national programming marathon.',
      },
    ],
  },
  {
    id: 'palestra',
    period: same('01/2025'),
    title: { pt: 'Palestrante de computação', en: 'Computer science speaker' },
    place: same('PUC Minas'),
    points: [
      {
        pt: 'Palestra em um projeto de extensão de programação.',
        en: 'Gave a talk in a programming outreach project.',
      },
    ],
  },
];
