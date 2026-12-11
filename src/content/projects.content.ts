// Projetos (spec 003, T4.1). Texto copiado de `src/data/projects.tsx` sem alteração; o que não existe lá
// continua ausente (sem nota, sem `variant`, sem `icon`). Início sem mês = só o ano. EcoShop traz as 3 capturas
// de `public/cases/ecoshop/` (decisão D1 da Duda, 2026-11-19).
import type { ContentProject } from './schema/project';

export const projects: ContentProject[] = [
  {
    id: 'planoriza',
    name: {
      pt: 'Planoriza',
      en: 'Planoriza',
    },
    start: {
      year: 2025,
      month: 1,
    },
    stack: [
      {
        id: 'html5',
        label: {
          pt: 'HTML5',
          en: 'HTML5',
        },
      },
      {
        id: 'css3',
        label: {
          pt: 'CSS3',
          en: 'CSS3',
        },
      },
      // Spec 017 (2026-12-11): Bootstrap informado pela Duda; a descrição continua a dela.
      { id: 'bootstrap', label: { pt: 'Bootstrap', en: 'Bootstrap' } },
      {
        id: 'javascript',
        label: {
          pt: 'JavaScript',
          en: 'JavaScript',
        },
      },
    ],
    images: [],
    badge: {
      pt: 'Finalista · PUC Minas',
      en: 'Finalist · PUC Minas',
    },
    description: {
      pt: 'Surgiu de um problema que quase todo estudante conhece: lista de tarefas que cresce mais do que dá pra cumprir e só gera frustração. A solução limita quantas tarefas você pode colocar por dia, tem sistema de streak pra manter a consistência, calendário interativo e temporizador. Prevenir o burnout virou uma decisão de produto, não um detalhe.',
      en: 'Born from a problem almost every student knows: to-do lists that grow way past what you can actually finish, and just end up causing frustration. The fix caps how many tasks you can add per day, adds a streak system to keep you consistent, an interactive calendar, and a built-in timer. Preventing burnout became a product decision, not an afterthought.',
    },
  },
  {
    id: 'ecoshop',
    name: {
      pt: 'EcoShop',
      en: 'EcoShop',
    },
    start: {
      year: 2025,
      month: 2,
    },
    stack: [
      {
        id: 'java',
        label: {
          pt: 'Java',
          en: 'Java',
        },
      },
      {
        id: 'spark-framework',
        label: {
          pt: 'Spark Framework',
          en: 'Spark Framework',
        },
      },
      {
        id: 'postgresql',
        label: {
          pt: 'PostgreSQL',
          en: 'PostgreSQL',
        },
      },
      {
        id: 'next-js-15',
        label: {
          pt: 'Next.js 15',
          en: 'Next.js 15',
        },
      },
      {
        id: 'typescript',
        label: {
          pt: 'TypeScript',
          en: 'TypeScript',
        },
      },
      {
        id: 'prisma',
        label: {
          pt: 'Prisma',
          en: 'Prisma',
        },
      },
      {
        id: 'redis',
        label: {
          pt: 'Redis',
          en: 'Redis',
        },
      },
    ],
    repo: 'https://github.com/maria-brito15/ecoshop-nextjs',
    images: [
      {
        path: '/cases/ecoshop/1.jpeg',
        alt: {
          pt: 'EcoShop — captura de tela 1 de 3',
          en: 'EcoShop — screenshot 1 of 3',
        },
        width: 1280,
        height: 631,
      },
      {
        path: '/cases/ecoshop/2.jpeg',
        alt: {
          pt: 'EcoShop — captura de tela 2 de 3',
          en: 'EcoShop — screenshot 2 of 3',
        },
        width: 1280,
        height: 631,
      },
      {
        path: '/cases/ecoshop/3.jpeg',
        alt: {
          pt: 'EcoShop — captura de tela 3 de 3',
          en: 'EcoShop — screenshot 3 of 3',
        },
        width: 1280,
        height: 631,
      },
    ],
    badge: {
      pt: 'Finalista · PUC Minas',
      en: 'Finalist · PUC Minas',
    },
    description: {
      pt: '**EcoShop: catálogo de produtos sustentáveis e scanner de materiais com IA.** Plataforma full-stack para descoberta e catalogação de produtos sustentáveis, com identificação de materiais e análise de sustentabilidade por IA. Em desenvolvimento.',
      en: '**EcoShop: Sustainable Product Catalog & AI Material Scanner.** Full-stack platform for sustainable product discovery and cataloging, featuring AI-powered material identification and sustainability analysis. In development.',
    },
    highlights: [
      {
        pt: 'Integrei o Azure Custom Vision para identificar materiais por imagem e o Google Gemini para a análise de sustentabilidade, com responsabilidades distintas para cada serviço de IA.',
        en: 'Integrated Azure Custom Vision for image-based material identification and Google Gemini for sustainability analysis, assigning distinct responsibilities to each AI service.',
      },
      {
        pt: 'Implementei controle de acesso por papel para os perfis ADMIN, CLIENTE e MARCA, com autenticação JWT e funcionalidades protegidas.',
        en: 'Implemented role-based access control for ADMIN, CLIENTE and MARCA profiles, with JWT authentication and protected application features.',
      },
      {
        pt: 'Projetei uma estratégia de cache em duas camadas, combinando cache no servidor com Redis e stale-while-revalidate no cliente.',
        en: 'Designed a two-layer caching strategy combining Redis server-side caching and client-side stale-while-revalidate.',
      },
      {
        pt: 'Implementei degradação graciosa para lidar com falhas dos serviços externos de IA sem comprometer o resto da aplicação.',
        en: 'Implemented graceful degradation to handle external AI service failures without compromising the rest of the application.',
      },
      {
        pt: 'Configurei fluxos automatizados de CI/CD com GitHub Actions, Docker e GitHub Container Registry.',
        en: 'Configured automated CI/CD workflows using GitHub Actions, Docker and GitHub Container Registry.',
      },
      {
        pt: 'Hoje aplico Spec-Driven Development para organizar a refatoração em andamento do projeto, ligando especificação, planejamento, implementação e validação.',
        en: "Currently applying Specification-Driven Development to organize the project's ongoing refactoring, connecting specifications, planning, implementation and validation.",
      },
      {
        pt: '**Stack:** Java, Spark Framework, Next.js 15, React 19, TypeScript, PostgreSQL, Prisma, Redis, JWT, Zod, Azure Custom Vision, Gemini, Docker e GitHub Actions.',
        en: '**Technical stack:** Java, Spark Framework, Next.js 15, React 19, TypeScript, PostgreSQL, Prisma, Redis, JWT, Zod, Azure Custom Vision, Gemini, Docker and GitHub Actions.',
      },
    ],
    versions: [
      {
        label: 'v1',
        date: {
          year: 2025,
          month: 2,
        },
        stack: {
          pt: 'Java + Spark Framework',
          en: 'Java + Spark Framework',
        },
        description: {
          pt: 'A versão de faculdade, selecionada entre os melhores projetos do semestre. Arquitetura MVC clássica, Controller → Service → DAO, conexão direta com PostgreSQL via JDBC.',
          en: "The school version, picked among the semester's best projects. Classic MVC architecture, Controller → Service → DAO, direct connection to PostgreSQL via JDBC.",
        },
        points: [
          {
            pt: 'Controllers, Services e DAOs separados por entidade',
            en: 'Controllers, Services and DAOs split by entity',
          },
          {
            pt: 'Autenticação por sessão com BCrypt',
            en: 'Session-based auth with BCrypt',
          },
          {
            pt: 'InputSanitizer manual contra XSS',
            en: 'Manual InputSanitizer against XSS',
          },
          {
            pt: 'Testes com JUnit 5 + Mockito',
            en: 'Tests with JUnit 5 + Mockito',
          },
          {
            pt: 'Deploy com Docker no Render',
            en: 'Docker deploy on Render',
          },
        ],
      },
      {
        label: 'v2',
        date: {
          year: 2026,
          month: 1,
        },
        stack: {
          pt: 'Next.js 15 + TypeScript',
          en: 'Next.js 15 + TypeScript',
        },
        description: {
          pt: 'Reescrevi tudo com uma stack mais moderna: App Router, cache em duas camadas, ORM tipado, autenticação stateless e validação em todas as rotas.',
          en: 'I rewrote everything with a more modern stack: App Router, two-layer cache, typed ORM, stateless auth, and validation on every route.',
        },
        points: [
          {
            pt: 'Cache em duas camadas: Redis (servidor) + Map stale-while-revalidate (cliente)',
            en: 'Two-layer cache: Redis (server) + stale-while-revalidate Map (client)',
          },
          {
            pt: 'JDBC manual → Prisma ORM com schema tipado',
            en: 'Manual JDBC → Prisma ORM with typed schema',
          },
          {
            pt: 'Sessões → JWT stateless com middleware centralizado',
            en: 'Sessions → stateless JWT with centralized middleware',
          },
          {
            pt: 'Validação com Zod em todas as rotas',
            en: 'Zod validation on every route',
          },
          {
            pt: 'CI/CD com GitHub Actions + Container Registry',
            en: 'CI/CD with GitHub Actions + Container Registry',
          },
          {
            pt: 'Serviços externos (Azure Custom Vision, Gemini) com degradação graciosa',
            en: 'External services (Azure Custom Vision, Gemini) with graceful degradation',
          },
        ],
      },
      {
        label: 'v3',
        date: {
          year: 2026,
        },
        stack: {
          pt: 'Spec-Driven Development',
          en: 'Specification-Driven Development',
        },
        description: {
          pt: 'Refatoração orientada a SDD (2026/2): aplicação de práticas orientadas a especificação na evolução e na manutenção do projeto.',
          en: 'SDD-oriented refactoring (2026/2): Applying specification-driven practices to project evolution and maintenance.',
        },
        points: [
          {
            pt: 'Especificação, planejamento, implementação e validação ligados na refatoração em andamento',
            en: 'Specifications, planning, implementation and validation connected in the ongoing refactoring',
          },
        ],
      },
    ],
  },
  {
    id: 'portfolio',
    name: {
      pt: 'Portfólio',
      en: 'Portfólio',
    },
    start: {
      year: 2026,
      month: 10,
    },
    dateLabel: {
      pt: 'out/2026',
      en: 'oct/2026',
    },
    stack: [
      {
        id: 'react-19',
        label: {
          pt: 'React 19',
          en: 'React 19',
        },
      },
      {
        id: 'vite',
        label: {
          pt: 'Vite',
          en: 'Vite',
        },
      },
      {
        id: 'typescript',
        label: {
          pt: 'TypeScript',
          en: 'TypeScript',
        },
      },
      {
        id: 'vitest',
        label: {
          pt: 'Vitest',
          en: 'Vitest',
        },
      },
      {
        id: 'spec-driven-development',
        label: {
          pt: 'Spec-Driven Development',
          en: 'Spec-Driven Development',
        },
      },
    ],
    repo: 'https://github.com/maria-brito15/portfolio-react-vite',
    images: [],
    badge: {
      pt: 'Este site',
      en: 'This site',
    },
    description: {
      pt: 'Reconstruí meu portfólio profissional com uma arquitetura de componentes em React, com conteúdo bilíngue e testes automatizados.',
      en: 'Rebuilt my professional portfolio using a component-based React architecture, featuring bilingual content and automated testing.',
    },
    highlights: [
      {
        pt: 'Reorganizei a aplicação em componentes React reutilizáveis.',
        en: 'Reorganized the application into reusable React components.',
      },
      {
        pt: 'Desenvolvi testes automatizados.',
        en: 'Developed automated tests.',
      },
      {
        pt: 'Estabeleci lint e validação do build de produção.',
        en: 'Established linting and production build validation.',
      },
      {
        pt: '**Stack:** React, Vite, TypeScript e testes automatizados.',
        en: '**Technical stack:** React, Vite, TypeScript and automated testing.',
      },
    ],
  },
  {
    id: 'whatsapp-dispatcher',
    name: {
      pt: 'WhatsApp Dispatcher',
      en: 'WhatsApp Dispatcher',
    },
    start: {
      year: 2026,
    },
    stack: [
      {
        id: 'bullmq',
        label: {
          pt: 'BullMQ',
          en: 'BullMQ',
        },
      },
      {
        id: 'redis',
        label: {
          pt: 'Redis',
          en: 'Redis',
        },
      },
      {
        id: 'postgresql',
        label: {
          pt: 'PostgreSQL',
          en: 'PostgreSQL',
        },
      },
      {
        id: 'prisma',
        label: {
          pt: 'Prisma',
          en: 'Prisma',
        },
      },
    ],
    caseStudy: '/estudos-de-caso/whatsapp-dispatcher',
    images: [],
    badge: {
      pt: 'Estudo de Caso · Desafio Técnico de Estágio',
      en: 'Case Study · Internship Technical Challenge',
    },
    description: {
      pt: 'Estudo de caso de um **desafio técnico de estágio**: um sistema de disparo de mensagens no WhatsApp pra campanhas e fluxos automatizados. A implementação original é parcial; o que documentei em HTML foi o raciocínio por trás de cada decisão, por que essa arquitetura, que trocas eu fiz, o que faria diferente hoje. Mostra como eu penso sistema: **Domain-Driven Design**, **Clean Architecture** e uma estrutura inspirada em arquitetura hexagonal.',
      en: "A case study of an **internship technical challenge**: a WhatsApp message dispatch system for campaigns and automated flows. The original implementation is partial; what I documented in HTML is the reasoning behind every decision, why this architecture, what trade-offs I made, what I'd do differently today. It shows how I think about systems: **Domain-Driven Design**, **Clean Architecture**, and a structure inspired by hexagonal architecture.",
    },
  },
  {
    id: 'shorturl',
    name: {
      pt: 'ShortURL',
      en: 'ShortURL',
    },
    start: {
      year: 2025,
    },
    stack: [
      {
        id: 'express',
        label: {
          pt: 'Express',
          en: 'Express',
        },
      },
      {
        id: 'typescript',
        label: {
          pt: 'TypeScript',
          en: 'TypeScript',
        },
      },
      {
        id: 'mongodb',
        label: {
          pt: 'MongoDB',
          en: 'MongoDB',
        },
      },
      {
        id: 'redis',
        label: {
          pt: 'Redis',
          en: 'Redis',
        },
      },
      {
        id: 'docker',
        label: {
          pt: 'Docker',
          en: 'Docker',
        },
      },
      {
        id: 'ci-cd',
        label: {
          pt: 'CI/CD',
          en: 'CI/CD',
        },
      },
    ],
    repo: 'https://github.com/maria-brito15/shorturl-express',
    images: [],
    description: {
      pt: '**ShortURL: encurtador de URLs com análise de cliques.** Desenvolvi um serviço REST de encurtamento de URLs com códigos curtos únicos, redirecionamento HTTP e análise de cliques.',
      en: '**ShortURL: URL Shortener & Click Analytics.** Developed a RESTful URL shortening service featuring unique short codes, HTTP redirection and click analytics.',
    },
    highlights: [
      {
        pt: 'Implementei o cadastro, a gestão e o redirecionamento de URLs.',
        en: 'Implemented URL registration, management and redirection mechanisms.',
      },
      {
        pt: 'Desenvolvi o rastreamento de cliques com atualização atômica do contador e cache em Redis.',
        en: 'Developed click tracking with atomic counter updates and Redis caching.',
      },
      {
        pt: 'Apliquei validação de entrada por middleware com Zod.',
        en: 'Applied middleware-based input validation using Zod.',
      },
      {
        pt: 'Organizei o back-end em rotas, controllers, models e serviços de apoio.',
        en: 'Organized the backend into routes, controllers, models and supporting services.',
      },
      {
        pt: 'Conteinerizei a aplicação com Docker Compose e configurei a CI com GitHub Actions.',
        en: 'Containerized the application with Docker Compose and configured CI using GitHub Actions.',
      },
      {
        pt: '**Stack:** Node.js, TypeScript, Express, MongoDB, Mongoose, Redis, Zod, Docker e GitHub Actions.',
        en: '**Technical stack:** Node.js, TypeScript, Express, MongoDB, Mongoose, Redis, Zod, Docker and GitHub Actions.',
      },
    ],
  },
  {
    id: 'file-name-standardizer',
    name: {
      pt: 'File Name Standardizer',
      en: 'File Name Standardizer',
    },
    start: {
      year: 2026,
    },
    stack: [
      {
        id: 'javascript-es6',
        label: {
          pt: 'JavaScript ES6+',
          en: 'JavaScript ES6+',
        },
      },
    ],
    repo: 'https://github.com/maria-brito15/file-name-standardizer',
    images: [],
    description: {
      pt: 'Utilitário leve em JavaScript que converte títulos em nomes de arquivo padronizados, com várias estratégias de conversão, formatação configurável e histórico local.',
      en: 'Lightweight JavaScript utility for converting titles into standardized filenames, featuring multiple conversion strategies, configurable formatting and local history.',
    },
  },
  {
    id: 'juno',
    name: { pt: 'Juno', en: 'Juno' },
    start: { year: 2026 },
    stack: [
      { id: 'node-js', label: { pt: 'Node.js', en: 'Node.js' } },
      { id: 'javascript', label: { pt: 'JavaScript', en: 'JavaScript' } },
      { id: 'typescript', label: { pt: 'TypeScript', en: 'TypeScript' } },
      { id: 'postgresql', label: { pt: 'PostgreSQL', en: 'PostgreSQL' } },
      { id: 'docker', label: { pt: 'Docker', en: 'Docker' } },
      { id: 'podman', label: { pt: 'Podman', en: 'Podman' } },
      { id: 'sse', label: { pt: 'SSE', en: 'SSE' } },
      { id: 'chromium', label: { pt: 'Chromium', en: 'Chromium' } },
    ],
    images: [],
    badge: { pt: 'WebTechFlow', en: 'WebTechFlow' },
    description: {
      pt: '**Juno: framework de prototipação de interfaces com agentes e fidelidade ao sistema.** Projetei e desenvolvi um framework de prototipação assistido por IA que transforma requisitos de produto aprovados em protótipos interativos e rastreáveis, com validação automatizada e controles de fidelidade às referências do sistema. Repositório privado.',
      en: '**Juno: Agentic UI Prototyping & System Fidelity Framework.** Designed and developed an AI-assisted prototyping framework that transforms approved product requirements into interactive, traceable prototypes, with automated validation and system-reference fidelity controls. Private repository.',
    },
    highlights: [
      {
        pt: '**Arquitetura:** projetei uma arquitetura modular baseada em um Core puro e adaptadores independentes, com suporte a execução local e a um Workspace colaborativo.',
        en: '**Architecture:** Designed a modular architecture based on a pure Core and independent adapters, supporting local execution and a collaborative Workspace.',
      },
      {
        pt: '**Motor de prototipação:** desenvolvi fluxos de descoberta de design, geração de interface, refinamento iterativo, gerações imutáveis de protótipo, gestão de feedback e passagem para a engenharia.',
        en: '**Prototyping Engine:** Developed workflows for design discovery, interface generation, iterative refinement, immutable prototype generations, feedback management and engineering handoff.',
      },
      {
        pt: '**Fidelidade às referências:** implementei descoberta automática das referências do sistema, autoridade hierárquica das fontes, travamento de referências por SHA-256 e reúso de componentes com proveniência.',
        en: '**Reference Fidelity:** Implemented automatic system-reference discovery, hierarchical source authority, SHA-256 reference locking and provenance-based component reuse.',
      },
      {
        pt: '**Qualidade e verificação:** desenvolvi mecanismos de validação que falham de forma segura (fail-closed) e pipelines independentes de inspeção visual (L3/L4), combinando análise da interface renderizada, verificações estruturais e evidência verificável.',
        en: '**Quality & Verification:** Developed fail-closed validation mechanisms and independent visual inspection pipelines (L3/L4), combining rendered interface analysis, structural checks and verifiable evidence.',
      },
      {
        pt: '**Segurança e governança:** implementei decisões humanas assinadas com Ed25519 por geração, exclusão de arquivos sensíveis, isolamento de ambiente e proteções contra falhas de execução por links simbólicos.',
        en: '**Security & Governance:** Implemented generation-scoped Ed25519-signed human decisions, sensitive-file exclusion, environment isolation and safeguards against symbolic-link execution failures.',
      },
      {
        pt: '**Infraestrutura de execução:** desenvolvi executores locais e hospedados, um Workspace colaborativo sobre PostgreSQL, comunicação em tempo real com Server-Sent Events (SSE) e fluxos de CI automatizados.',
        en: '**Execution Infrastructure:** Developed local and hosted runners, a collaborative Workspace backed by PostgreSQL, real-time communication through Server-Sent Events (SSE) and automated CI workflows.',
      },
      {
        pt: '**Validação:** no checkpoint de release de dezembro de 2026, a CI passou em Linux, macOS e Windows, com 23 jobs bem-sucedidos e um job opcional ignorado. A suíte de testes visuais passou 39/39 testes e a suíte da API passou 254/254.',
        en: '**Validation:** At the December 2026 release checkpoint, CI passed across Linux, macOS and Windows, with 23 successful jobs and one optional job skipped. The visual test suite passed 39/39 tests and the API suite passed 254/254 tests.',
      },
      {
        pt: '**Foco técnico:** Node.js, JavaScript, TypeScript, PostgreSQL, Docker, Podman, SSE, Chromium, testes automatizados, arquitetura de software e orquestração de agentes de IA.',
        en: '**Technical focus:** Node.js, JavaScript, TypeScript, PostgreSQL, Docker, Podman, SSE, Chromium, automated testing, software architecture and AI agent orchestration.',
      },
    ],
  },
  {
    id: 'sammy',
    name: { pt: 'Sammy', en: 'Sammy' },
    start: { year: 2026 },
    stack: [
      {
        id: 'spec-driven-development',
        label: { pt: 'Spec-Driven Development', en: 'Spec-Driven Development' },
      },
      { id: 'claude-code', label: { pt: 'Claude Code', en: 'Claude Code' } },
    ],
    images: [],
    badge: { pt: 'WebTechFlow', en: 'WebTechFlow' },
    description: {
      pt: '**Sammy: framework de engenharia de software orientado a especificação.** Projetei um fluxo reutilizável de engenharia de software assistido por IA para o Claude Code, centrado em um agente orquestrador que coordena agentes especializados, skills reutilizáveis e automação determinística. Repositório privado.',
      en: '**Sammy: Specification-Driven Software Engineering Framework.** Designed a reusable AI-assisted software engineering workflow for Claude Code, centered on an orchestration agent that coordinates specialized agents, reusable skills and deterministic automation. Private repository.',
    },
    highlights: [
      {
        pt: '**Orquestração de agentes:** projetei uma arquitetura de agente central em que o Sammy é a interface principal, delega análises especializadas e coordena a execução e a validação.',
        en: '**Agent Orchestration:** Designed a central-agent architecture in which Sammy acts as the primary interface, delegates specialized analysis and coordinates execution and validation.',
      },
      {
        pt: '**Planejamento adaptativo:** desenvolvi uma metodologia para escolher a complexidade do fluxo conforme o tamanho do projeto, o rigor de engenharia, a autonomia de execução e a granularidade das tarefas.',
        en: '**Adaptive Planning:** Developed a methodology for selecting workflow complexity based on project size, engineering rigor, execution autonomy and task granularity.',
      },
      {
        pt: '**Rastreabilidade de ponta a ponta:** estruturei um ciclo de desenvolvimento que liga requisitos de origem, diagnóstico de produto, arquitetura de software, histórias de usuário, épicos, funcionalidades, especificações técnicas, tarefas de implementação e verificação.',
        en: '**End-to-End Traceability:** Structured a development lifecycle connecting source requirements, product diagnosis, software architecture, user stories, epics, features, technical specifications, implementation tasks and verification.',
      },
      {
        pt: '**Governança de engenharia:** defini portões de aprovação, artefatos de engenharia versionados, contexto persistente do projeto e decisões de arquitetura e de produto controladas por humanos.',
        en: '**Engineering Governance:** Defined approval gates, versioned engineering artifacts, persistent project context and human-controlled architectural and product decisions.',
      },
      {
        pt: '**Automação do fluxo:** projetei a integração entre skills do Claude Code, subagentes especialistas, scripts determinísticos, Git e GitHub Issues/Projects para sustentar fluxos de engenharia repetíveis.',
        en: '**Workflow Automation:** Designed the integration of Claude Code skills, specialist subagents, deterministic scripts, Git and GitHub Issues/Projects to support repeatable engineering workflows.',
      },
      {
        pt: '**Integração metodológica:** estruturei a colaboração entre Iago (requisitos), Juno (prototipação) e Sammy (engenharia de software), ligando descoberta de produto, validação de interface e implementação.',
        en: '**Methodological Integration:** Structured the collaboration between Iago (requirements), Juno (prototyping) and Sammy (software engineering), connecting product discovery, interface validation and implementation.',
      },
      {
        pt: '**Foco técnico:** Spec-Driven Development (SDD), Claude Code, orquestração de agentes, engenharia aumentada por IA, arquitetura de software, engenharia de requisitos e automação de fluxos.',
        en: '**Technical focus:** Specification-Driven Development (SDD), Claude Code, agent orchestration, AI-augmented engineering, software architecture, requirements engineering and workflow automation.',
      },
    ],
  },
  {
    id: 'financeapp',
    name: { pt: 'FinanceApp', en: 'FinanceApp' },
    start: { year: 2025, month: 7 },
    stack: [
      { id: 'java', label: { pt: 'Java', en: 'Java' } },
      { id: 'spring-boot', label: { pt: 'Spring Boot', en: 'Spring Boot' } },
      { id: 'postgresql', label: { pt: 'PostgreSQL', en: 'PostgreSQL' } },
      { id: 'bcrypt', label: { pt: 'BCrypt', en: 'BCrypt' } },
    ],
    repo: 'https://github.com/maria-brito15/FinanceApp',
    images: [],
    description: {
      pt: '**FinanceApp: sistema de gestão de finanças pessoais.** Desenvolvi uma aplicação de gestão de finanças pessoais com Java e Spring Boot, que permite ao usuário gerenciar transações financeiras em uma aplicação web autenticada.',
      en: '**FinanceApp: Personal Finance Management System.** Developed a personal finance management application using Java and Spring Boot, enabling users to manage financial transactions through an authenticated web application.',
    },
    highlights: [
      {
        pt: '**Autenticação e sessão:** implementei cadastro, login e gerenciamento de sessão por cookie.',
        en: '**Authentication & Session Management:** Implemented user registration, login and cookie-based session management.',
      },
      {
        pt: '**Gestão de transações:** desenvolvi o cadastro e a listagem de transações financeiras, classificadas em receitas e despesas.',
        en: '**Transaction Management:** Developed functionality for registering and listing financial transactions, categorized as income and expenses.',
      },
      {
        pt: '**Persistência:** integrei o PostgreSQL para o armazenamento relacional e a gestão das transações.',
        en: '**Data Persistence:** Integrated PostgreSQL for relational data storage and transaction management.',
      },
      {
        pt: '**Segurança:** implementei hash de senhas com BCrypt.',
        en: '**Security:** Implemented password hashing using BCrypt.',
      },
      {
        pt: '**Dados iniciais:** estruturei um conjunto inicial de categorias de transação para apoiar a organização financeira.',
        en: '**Data Initialization:** Structured an initial set of transaction categories to support financial organization.',
      },
      {
        pt: '**Stack:** Java, Spring Boot, PostgreSQL, BCrypt e sessões por cookie.',
        en: '**Technical stack:** Java, Spring Boot, PostgreSQL, BCrypt, Cookie-based Sessions.',
      },
    ],
  },
  {
    id: 'tutoria',
    name: { pt: 'TutorIA', en: 'TutorIA' },
    start: { year: 2025 },
    stack: [
      { id: 'java-17', label: { pt: 'Java 17', en: 'Java 17' } },
      { id: 'spark-framework', label: { pt: 'Spark Framework', en: 'Spark Framework' } },
      { id: 'postgresql', label: { pt: 'PostgreSQL', en: 'PostgreSQL' } },
      { id: 'gemini-api', label: { pt: 'Gemini API', en: 'Gemini API' } },
      { id: 'apache-pdfbox', label: { pt: 'Apache PDFBox', en: 'Apache PDFBox' } },
      { id: 'jwt', label: { pt: 'JWT', en: 'JWT' } },
      { id: 'bcrypt', label: { pt: 'BCrypt', en: 'BCrypt' } },
    ],
    repo: 'https://github.com/maria-brito15/TutorIA',
    images: [],
    description: {
      pt: '**TutorIA: assistente de estudos com IA.** Desenvolvi uma aplicação educacional que integra IA generativa para ajudar estudantes a processar materiais de estudo e criar recursos de estudo personalizados.',
      en: '**TutorIA: AI-Powered Study Assistant.** Developed an educational application integrating generative AI to help students process learning materials and create personalized study resources.',
    },
    highlights: [
      {
        pt: 'Integrei o Google Gemini para gerar resumos estruturados, quizzes, flashcards e respostas contextuais.',
        en: 'Integrated Google Gemini to generate structured summaries, quizzes, flashcards and contextual answers.',
      },
      {
        pt: 'Implementei o processamento de texto e de PDF com Apache PDFBox.',
        en: 'Implemented text and PDF processing using Apache PDFBox.',
      },
      {
        pt: 'Desenvolvi autenticação e gestão de perfil com JWT e BCrypt.',
        en: 'Developed user authentication and profile management using JWT and BCrypt.',
      },
      {
        pt: 'Estruturei o back-end em camadas Controller, Service e DAO.',
        en: 'Structured the backend using Controller, Service and DAO layers.',
      },
      {
        pt: '**Stack:** Java 17, Spark Framework, PostgreSQL, Gemini API, Apache PDFBox, JWT, BCrypt, HTML, CSS e JavaScript.',
        en: '**Technical stack:** Java 17, Spark Framework, PostgreSQL, Gemini API, Apache PDFBox, JWT, BCrypt, HTML, CSS and JavaScript.',
      },
    ],
  },
  {
    id: 'reciclaki',
    name: { pt: 'Reciclaki', en: 'Reciclaki' },
    start: { year: 2026 },
    dateLabel: { pt: '2026/1', en: '2026/1' },
    stack: [],
    images: [],
    description: {
      pt: '**Reciclaki: plataforma de coleta seletiva e reciclagem.** Plataforma voltada à coleta seletiva e à reciclagem, desenvolvida como projeto acadêmico de software. Repositório privado.',
      en: '**Reciclaki: Selective Collection & Recycling Platform.** Platform focused on selective waste collection and recycling, developed as an academic software project. Private repository.',
    },
  },
  {
    id: 'expense-receipt',
    name: { pt: 'Expense Receipt', en: 'Expense Receipt' },
    start: { year: 2026 },
    stack: [],
    repo: 'https://github.com/maria-brito15/expense-receipt.local',
    images: [],
    description: {
      pt: 'Ferramenta no navegador para gestão de receitas e despesas, com gestão de transações, busca, filtros, importação e exportação de CSV e relatórios em PDF para impressão.',
      en: 'Browser-based income and expense management tool featuring transaction management, search, filtering, CSV import/export and printable PDF reports.',
    },
  },
  // Spec 017 (2026-12-11): projetos acadêmicos informados pela Duda em português. O PT segue o texto
  // dela; o EN é tradução do Claude, A REVISAR. Repositório não informado: ausente. Datas: só o Jogo da
  // Memória tem ano comprovado no repositório (disciplina do semestre 01/2025, D-004); os outros três
  // ficam SEM DATA (nunca estimada).
  {
    id: 'jogo-da-memoria',
    name: {
      pt: 'Jogo da Memória com Arduino e App Inventor',
      en: 'Memory Game with Arduino and App Inventor',
    },
    start: { year: 2025 },
    stack: [
      { id: 'arduino', label: { pt: 'Arduino', en: 'Arduino' } },
      { id: 'c-cpp', label: { pt: 'C/C++', en: 'C/C++' } },
      { id: 'mit-app-inventor', label: { pt: 'MIT App Inventor', en: 'MIT App Inventor' } },
      { id: 'bluetooth', label: { pt: 'Bluetooth', en: 'Bluetooth' } },
    ],
    images: [],
    description: {
      pt: 'Trabalho final de Laboratório de Introdução à Programação, feito em equipe. Jogo de memória interativo que combina Arduino (C/C++) e um app móvel feito no MIT App Inventor.',
      en: 'Final project for the Programming Introduction Lab course, built as a team. An interactive memory game that combines Arduino (C/C++) and a mobile app built with MIT App Inventor.',
    },
    highlights: [
      {
        pt: 'Gera sequências aleatórias com 4 LEDs coloridos.',
        en: 'Generates random sequences with 4 colored LEDs.',
      },
      {
        pt: 'Velocidade controlada por potenciômetro e buzzer para feedback sonoro.',
        en: 'Speed controlled by a potentiometer, with a buzzer for sound feedback.',
      },
      {
        pt: 'O usuário reproduz a sequência pelo app, via Bluetooth.',
        en: 'The user repeats the sequence in the app, over Bluetooth.',
      },
      {
        pt: 'O app registra as vitórias consecutivas e dá feedback visual em tempo real.',
        en: 'The app tracks consecutive wins and gives real-time visual feedback.',
      },
    ],
  },
  {
    id: 'gerenciamento-de-pessoas',
    name: { pt: 'Sistema de Gerenciamento de Pessoas', en: 'People Management System' },
    stack: [
      { id: 'cpp', label: { pt: 'C++', en: 'C++' } },
      { id: 'stl', label: { pt: 'STL', en: 'STL' } },
    ],
    images: [],
    description: {
      pt: 'Projeto acadêmico: sistema de linha de comando em C++ para gerenciar alunos e professores.',
      en: 'Academic project: a command-line system in C++ for managing students and teachers.',
    },
    highlights: [
      {
        pt: 'Cadastro, listagem, exclusão e busca por nome ou CPF de alunos e professores.',
        en: 'Registration, listing, deletion and search by name or CPF (Brazilian taxpayer ID) of students and teachers.',
      },
      {
        pt: 'Aniversariantes por mês.',
        en: 'Birthdays by month.',
      },
      {
        pt: 'Validação de entradas (CPF, datas, limites).',
        en: 'Input validation (CPF, dates, limits).',
      },
      {
        pt: 'POO: herança, polimorfismo e encapsulamento.',
        en: 'OOP: inheritance, polymorphism and encapsulation.',
      },
      {
        pt: 'Alocação dinâmica, persistência em arquivos texto e STL.',
        en: 'Dynamic allocation, plain-text file persistence and the STL.',
      },
      {
        pt: 'Padrões de projeto Template Method e Strategy.',
        en: 'Template Method and Strategy design patterns.',
      },
    ],
  },
  {
    id: 'conta-bancaria',
    name: { pt: 'Simulador de Conta Bancária', en: 'Bank Account Simulator' },
    stack: [{ id: 'cpp', label: { pt: 'C++', en: 'C++' } }],
    images: [],
    description: {
      pt: 'Projeto acadêmico: simulador de conta bancária em C++.',
      en: 'Academic project: a bank account simulator in C++.',
    },
    highlights: [
      {
        pt: 'Contas com ID aleatório.',
        en: 'Accounts with a random ID.',
      },
      {
        pt: 'Depósitos, saques, transferências, saldo e dados da conta.',
        en: 'Deposits, withdrawals, transfers, balance and account details.',
      },
      {
        pt: 'Histórico de até 30 transações, com data.',
        en: 'History of up to 30 transactions, with dates.',
      },
      {
        pt: 'Validação de entradas e POO.',
        en: 'Input validation and OOP.',
      },
    ],
  },
  {
    id: 'chatapp',
    name: { pt: 'ChatApp', en: 'ChatApp' },
    stack: [{ id: 'java', label: { pt: 'Java', en: 'Java' } }],
    images: [],
    description: {
      pt: 'Projeto acadêmico: chat multiusuário em Java com sockets TCP e threads, com comunicação em tempo real entre vários clientes e um servidor.',
      en: 'Academic project: a multi-user chat in Java with TCP sockets and threads, with real-time communication between multiple clients and a server.',
    },
  },
];
