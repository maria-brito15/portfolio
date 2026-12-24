import type { Text } from '../lib/i18n';

/** Written from Duda's own description of the role, December 2026. */
export const webtech = {
  label: { pt: 'Ato V / WebTech Network', en: 'Act V / WebTech Network' },
  title: { pt: 'WebTech *Network*.', en: 'WebTech *Network*.' },
  place: {
    pt: 'Projeto de extensão da PUC Minas, desde julho de 2026',
    en: 'PUC Minas extension project, since July 2026',
  },
  lead: {
    pt: 'Um laboratório de inovação social em que estudantes, professores e mercado criam soluções digitais para desafios reais. Trabalho em equipe, com prazos, entregas e feedback de verdade.',
    en: 'A social innovation lab where students, teachers and companies build digital solutions for real challenges. I work in a team, with real deadlines, deliverables and feedback.',
  },
  roles: [
    {
      name: { pt: 'Scrum Master', en: 'Scrum Master' },
      text: {
        // TODO(duda): nome do projeto, se puder aparecer aqui
        pt: 'Em dupla, cuido do ritmo de um dos projetos da rede: equipe alinhada, prazos à vista e obstáculos fora do caminho.',
        en: 'Sharing the role with a colleague, I look after the rhythm of one of the network’s projects: team aligned, deadlines in sight, obstacles out of the way.',
      },
      color: '#FFC045',
    },
    {
      name: { pt: 'Metodologia', en: 'Methodology' },
      text: {
        pt: 'Desenvolvo uma metodologia de Spec-Driven Development para uma equipe usar, com práticas e diretrizes que levam a especificação para dentro do processo.',
        en: 'I am developing a Spec-Driven Development methodology for a team to use, with practices and guidelines that bring specifications into the process.',
      },
      color: '#1FE08A',
    },
    {
      name: { pt: 'Frameworks de agentes', en: 'Agent frameworks' },
      text: {
        pt: 'Trabalho na Juno e no Sammy, separando as responsabilidades de requisitos, prototipação interativa e engenharia.',
        en: 'I work on Juno and Sammy, separating the responsibilities of product requirements, interactive prototyping and engineering.',
      },
      color: '#FF4F9E',
      projects: [
        { id: 'juno', name: 'Juno' },
        { id: 'sammy', name: 'Sammy' },
      ],
    },
    {
      name: { pt: 'Trabalho em equipe', en: 'Teamwork' },
      text: {
        pt: 'Aplico SDD e desenvolvimento agêntico ao lado de colegas e lideranças técnicas.',
        en: 'I apply SDD and agentic development alongside peers and technical leads.',
      },
      color: '#35A7FF',
    },
  ] as { name: Text; text: Text; color: string; projects?: { id: string; name: string }[] }[],
  workshop: {
    top: { pt: 'Workshop que ministrei', en: 'Workshop I taught' },
    name: {
      pt: 'Spec-Driven Development e Programação Agêntica',
      en: 'Spec-Driven Development & Agentic Programming',
    },
    stub: '2026',
  },
  around: {
    title: { pt: 'O que acontece por lá', en: 'What goes on there' },
    items: [
      { pt: 'Projetos com empresas', en: 'Projects with companies' },
      { pt: 'Workshops', en: 'Workshops' },
      { pt: 'Labs', en: 'Labs' },
      { pt: 'Meetups', en: 'Meetups' },
      { pt: 'Trabalho em equipes', en: 'Working in teams' },
      { pt: 'Prazos reais', en: 'Real deadlines' },
      { pt: 'Feedback constante', en: 'Constant feedback' },
    ] as Text[],
  },
  /** The network's own public figures (webtech.network, read in December 2026), not Duda's. */
  figures: {
    title: { pt: 'A rede em 2025 e 2026', en: 'The network in 2025 and 2026' },
    items: [
      { value: '960', label: { pt: 'inscrições em ações', en: 'sign-ups for activities' } },
      { value: '499', label: { pt: 'conclusões', en: 'completions' } },
    ],
    link: { pt: 'Conhecer a WebTech Network', en: 'Visit WebTech Network' },
    url: 'https://webtech.network/',
  },
};
