// Experiências (spec 003, T4.2). Texto copiado de `src/data/experiences.ts` sem alteração: 3 grupos e 7
// itens, na ordem de hoje. `period.start` é o que o rótulo mostra (mês só quando o rótulo é MM/AAAA);
// `period.label` é o texto literal. O fim do período vive no rótulo.
import type { ContentExperienceGroup } from './schema/experience';

export const experienceGroups: ContentExperienceGroup[] = [
  {
    id: 'academic',
    title: {
      pt: 'Experiências acadêmicas e extensão',
      en: 'Academic experience and outreach',
    },
    items: [
      {
        id: 'webtech',
        highlight: true,
        period: {
          start: { year: 2026, month: 7 },
          label: { pt: '07/2026 – atual', en: '07/2026 – Present' },
        },
        org: { pt: 'WebTech Network', en: 'WebTech Network' },
        role: { pt: 'Projeto de Extensão Universitária', en: 'University Extension Project' },
        description: {
          pt: 'Participo de uma iniciativa de extensão universitária que liga a PUC Minas a empresas do setor de tecnologia por meio de projetos práticos de desenvolvimento de software, com requisitos, prazos e entregas reais.',
          en: 'Participating in a university extension initiative connecting PUC Minas with technology-sector companies through practical software development projects involving real requirements, deadlines and deliverables.',
        },
        points: [
          {
            pt: 'Desenvolvimento da metodologia SDD: contribuo para o desenho e o desenvolvimento de uma metodologia estruturada de Spec-Driven Development, estabelecendo práticas e diretrizes para incorporar especificações aos fluxos de engenharia de software.',
            en: 'SDD Methodology Development: Contributing to the design and development of a structured Specification-Driven Development methodology, establishing practices and guidelines for incorporating specifications into software engineering workflows.',
          },
          {
            pt: 'Frameworks de agentes de IA: trabalho no Juno e no Sammy, apoiando a separação entre requisitos de produto, prototipação interativa e responsabilidades de engenharia de software.',
            en: 'AI Agent Frameworks: Working on Juno and Sammy, supporting the separation of product requirements, interactive prototyping and software engineering responsibilities.',
          },
          {
            pt: 'Instrução técnica: projetei e ministrei um workshop sobre Spec-Driven Development (SDD) e Programação Agêntica.',
            en: 'Technical Instruction: Designed and delivered a workshop on Specification-Driven Development (SDD) and Agentic Programming.',
          },
          {
            pt: 'Engenharia colaborativa: aplico práticas de desenvolvimento orientado a especificação e assistido por IA junto com colegas e líderes técnicos.',
            en: 'Collaborative Engineering: Applying specification-driven and AI-assisted development practices alongside peers and technical leads.',
          },
        ],
        tag: { pt: 'Trabalho em equipe', en: 'Teamwork' },
      },
      {
        id: 'monitoria',
        period: {
          start: {
            year: 2026,
            month: 2,
          },
          label: {
            pt: '02/2026',
            en: '02/2026',
          },
        },
        org: {
          pt: 'PUC Minas',
          en: 'PUC Minas',
        },
        role: {
          pt: 'Monitoria — Desenvolvimento de Interfaces Web',
          en: 'Teaching Assistant — Web Interface Development',
        },
        description: {
          pt: 'Apoio as atividades acadêmicas de desenvolvimento de interfaces web e acompanho os estudantes nas atividades práticas.',
          en: 'Supporting academic activities related to web interface development and assisting students throughout practical learning activities.',
        },
      },
      {
        id: 'ciberconsciente',
        period: { start: { year: 2026 }, label: { pt: '2026', en: '2026' } },
        org: { pt: 'PUC Minas', en: 'PUC Minas' },
        role: {
          pt: 'Ciberconsciente — Iniciativa de Conscientização em Cibersegurança',
          en: 'Ciberconsciente — Cybersecurity Awareness Initiative',
        },
        description: {
          pt: 'Co-organizei e ministrei uma atividade de extensão universitária sobre cibersegurança no dia a dia para mulheres atendidas pelo Instituto Por Elas.',
          en: 'Co-organized and delivered a university extension activity focused on everyday cybersecurity for women served by Instituto Por Elas.',
        },
        points: [
          {
            pt: 'Preparei e apresentei uma sessão educativa de 90 minutos para 15 participantes.',
            en: 'Prepared and presented a 90-minute educational session for 15 participants.',
          },
          {
            pt: 'Desenvolvi e apresentei conteúdo acessível de conscientização em cibersegurança.',
            en: 'Developed and presented accessible cybersecurity awareness content.',
          },
          {
            pt: 'Atividade validada formalmente pela instituição parceira.',
            en: 'Activity formally validated by the partner institution.',
          },
        ],
        tag: { pt: 'Ensino', en: 'Teaching' },
      },
      {
        id: 'workshop-sdd',
        period: { start: { year: 2026 }, label: { pt: '2026', en: '2026' } },
        org: { pt: 'WebTech Network', en: 'WebTech Network' },
        role: {
          pt: 'Instrutora de Workshop — Spec-Driven Development e Programação Agêntica',
          en: 'Workshop Instructor — Specification-Driven Development & Agentic Programming',
        },
        description: {
          pt: 'Projetei e ministrei um workshop sobre Spec-Driven Development (SDD) e Programação Agêntica.',
          en: 'Designed and delivered a workshop on Specification-Driven Development (SDD) and Agentic Programming.',
        },
        tag: { pt: 'Ensino', en: 'Teaching' },
      },
      {
        id: 'palestra',
        period: {
          start: {
            year: 2025,
            month: 1,
          },
          label: {
            pt: '01/2025',
            en: '01/2025',
          },
        },
        org: {
          pt: 'PUC Minas',
          en: 'PUC Minas',
        },
        role: {
          pt: 'Palestrante de Computação',
          en: 'Computer Science Speaker',
        },
        description: {
          pt: 'Dei uma palestra em projeto de extensão de programação na PUC Minas.',
          en: 'Gave a talk in a programming outreach project at PUC Minas.',
        },
        tag: {
          pt: 'Ensino',
          en: 'Teaching',
        },
      },
    ],
  },
  {
    id: 'learning',
    title: {
      pt: 'Cursos e competições',
      en: 'Courses and competitions',
    },
    items: [
      {
        id: 'alura',
        period: {
          start: {
            year: 2026,
            month: 1,
          },
          label: {
            pt: '01/2026',
            en: '01/2026',
          },
        },
        org: {
          pt: 'Alura',
          en: 'Alura',
        },
        role: {
          pt: 'Imersão — Análise de Dados com Python',
          en: 'Immersion — Data Analysis with Python',
        },
        description: {
          pt: 'Estudei pandas e matplotlib pra trabalhar com dados.',
          en: 'Learned pandas and matplotlib to work with data.',
        },
      },
      {
        id: 'devart',
        period: {
          start: {
            year: 2026,
            month: 1,
          },
          label: {
            pt: '01/2026',
            en: '01/2026',
          },
        },
        org: {
          pt: 'DevArt',
          en: 'DevArt',
        },
        role: {
          pt: 'Desenvolvimento Web',
          en: 'Web Development',
        },
        description: {
          pt: 'Curso com o Gustavo Campelo, cobrindo Figma, design responsivo e animações.',
          en: 'Course with Gustavo Campelo, covering Figma, responsive design and animations.',
        },
      },
      {
        id: 'workshops-2025',
        period: { start: { year: 2025 }, label: { pt: '2025', en: '2025' } },
        org: { pt: 'Workshops', en: 'Workshops' },
        role: {
          pt: 'Programação Competitiva, Cálculo II, Matemática Discreta e Comunicação',
          en: 'Competitive Programming, Calculus II, Discrete Mathematics and Communication',
        },
        description: {
          pt: 'Workshops de Programação Competitiva, Cálculo II, Matemática Discreta e Comunicação.',
          en: 'Workshops in Competitive Programming, Calculus II, Discrete Mathematics and Communication.',
        },
      },
      {
        id: 'icpc',
        period: {
          start: {
            year: 2025,
            month: 2,
          },
          label: {
            pt: '02/2025',
            en: '02/2025',
          },
        },
        org: {
          pt: 'SBC — ICPC Brasil',
          en: 'SBC — ICPC Brazil',
        },
        role: {
          pt: 'Maratona de Programação',
          en: 'Programming Marathon',
        },
        description: {
          pt: 'Participei da maratona nacional de programação competitiva.',
          en: 'Took part in the national competitive programming marathon.',
        },
        tag: {
          pt: 'Algoritmos',
          en: 'Algorithms',
        },
      },
    ],
  },
  {
    id: 'awards',
    title: {
      pt: 'Reconhecimentos',
      en: 'Recognition',
    },
    items: [
      {
        id: 'finalista',
        highlight: true,
        period: {
          start: {
            year: 2025,
          },
          label: {
            pt: '2025–2026',
            en: '2025–2026',
          },
        },
        org: {
          pt: 'PUC Minas',
          en: 'PUC Minas',
        },
        role: {
          pt: 'Finalista — Melhores Trabalhos',
          en: 'Finalist — Best Projects',
        },
        description: {
          pt: 'Duas vezes finalista: EcoShop e Planoriza.',
          en: 'Two-time finalist: EcoShop and Planoriza.',
        },
        tag: {
          pt: 'PUC Minas',
          en: 'PUC Minas',
        },
      },
    ],
  },
];
