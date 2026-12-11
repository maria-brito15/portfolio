// Currículo. Spec 003 (T4.4) migrou o texto do site antigo; a spec 011 (2026-12-10) o substituiu pelo
// currículo atual da Duda: o inglês é o texto dela, o português é tradução (lista para revisão em
// `.ai/sdd/specs/011-resume-content-update/evidence.md`). Os pontos dos projetos em destaque são os
// tópicos do currículo (iguais aos `highlights` de `projects.content.ts`). Sem telefone. O LinkedIn vem
// de `contact.content.ts` (endereço corrigido pela spec 017, 2026-12-11). O nome e os links de cada projeto vêm do projeto (`project`).
import type { ContentResume } from './schema/resume';

export const resume: ContentResume = {
  name: 'Maria Eduarda de Paula Brito',
  headline: {
    pt: 'Estudante de Engenharia de Software | Engenharia de Back-end | Design de Software e Engenharia Aumentada por IA',
    en: 'Software Engineering Student | Backend Engineering | Software Design & AI-Augmented Engineering',
  },
  location: {
    pt: 'Estudante de Engenharia de Software — PUC Minas · Belo Horizonte, MG',
    en: 'Software Engineering student at PUC Minas · Belo Horizonte, MG, Brazil',
  },
  languages: {
    pt: 'Português (nativo) · Inglês (avançado) · Francês (básico)',
    en: 'Portuguese (native) · English (advanced) · French (basic)',
  },
  // Spec 017 (2026-12-11): a formação (4 períodos) no 1º parágrafo e a base em C/C++/C# e sistemas
  // embarcados no 2º, por instrução da Duda. Os dois idiomas desses trechos são texto do Claude, A REVISAR.
  summary: [
    {
      pt: 'Estudante de Engenharia de Software na PUC Minas, com 4 períodos concluídos (3 em Ciência da Computação e 1 em Engenharia de Software) e experiência prática em desenvolvimento de software, engenharia de back-end, integração de IA e no desenho de fluxos de engenharia de software assistidos por IA.',
      en: 'Software Engineering student at PUC Minas with 4 completed semesters (3 in Computer Science and 1 in Software Engineering) and hands-on experience in software development, backend engineering, AI integration and the design of AI-assisted software engineering workflows.',
    },
    {
      pt: 'Tenho experiência no desenvolvimento de aplicações full-stack, APIs REST, sistemas orientados a banco de dados e soluções com IA, com conhecimento prático de fundamentos de arquitetura de software, testes automatizados, autenticação, cache e CI/CD. Tenho base em C, C++ e C# e em sistemas embarcados, com experiência prática em Arduino.',
      en: 'Experienced in developing full-stack applications, REST APIs, database-driven systems and AI-powered solutions, with practical knowledge of software architecture fundamentals, automated testing, authentication, caching and CI/CD. Grounded in C, C++ and C# and in embedded systems, with hands-on experience with Arduino.',
    },
    {
      pt: 'Hoje meu foco é Arquitetura de Software, System Design e Engenharia Aumentada por IA, explorando como o Spec-Driven Development (SDD), a orquestração de agentes e fluxos de engenharia estruturados podem melhorar a qualidade do software, a rastreabilidade e os processos de desenvolvimento.',
      en: 'Currently focused on Software Architecture, System Design and AI-Augmented Engineering, exploring how Specification-Driven Development (SDD), agent orchestration and structured engineering workflows can improve software quality, traceability and development processes.',
    },
    {
      pt: 'Tenho interesse em ligar decisões técnicas, requisitos de negócio e necessidades de produto para construir sistemas de software sustentáveis e escaláveis.',
      en: 'Interested in connecting technical decisions, business requirements and product needs to build maintainable and scalable software systems.',
    },
  ],
  skillAreas: [
    {
      label: {
        pt: 'Linguagens de programação',
        en: 'Programming Languages',
      },
      text: {
        pt: 'Java, JavaScript, TypeScript, Python, C, C++, C#, PHP.',
        en: 'Java, JavaScript, TypeScript, Python, C, C++, C#, PHP.',
      },
    },
    {
      // Spec 017: área nova da Duda; o EN do rótulo é tradução, a revisar.
      label: {
        pt: 'Sistemas embarcados',
        en: 'Embedded Systems',
      },
      text: {
        pt: 'Arduino, C/C++.',
        en: 'Arduino, C/C++.',
      },
    },
    {
      label: {
        pt: 'Desenvolvimento back-end',
        en: 'Backend Development',
      },
      text: {
        pt: 'Node.js, Express.js, Java Spark Framework, Spring Boot, APIs REST, JWT, BCrypt, Zod.',
        en: 'Node.js, Express.js, Java Spark Framework, Spring Boot, REST APIs, JWT, BCrypt, Zod.',
      },
    },
    {
      label: {
        pt: 'Desenvolvimento front-end',
        en: 'Frontend Development',
      },
      text: {
        pt: 'React, Next.js, Vite, HTML5, CSS3, Tailwind CSS, Bootstrap.',
        en: 'React, Next.js, Vite, HTML5, CSS3, Tailwind CSS, Bootstrap.',
      },
    },
    {
      label: {
        pt: 'Bancos de dados e gestão de dados',
        en: 'Databases & Data Management',
      },
      text: {
        pt: 'PostgreSQL, MongoDB, Supabase, Redis, Prisma ORM, JDBC, Flyway.',
        en: 'PostgreSQL, MongoDB, Supabase, Redis, Prisma ORM, JDBC, Flyway.',
      },
    },
    {
      label: {
        pt: 'Engenharia de software',
        en: 'Software Engineering',
      },
      text: {
        pt: 'Fundamentos de arquitetura de software, fundamentos de system design, engenharia de requisitos, arquitetura em camadas, design de APIs, Spec-Driven Development (SDD), documentação técnica.',
        en: 'Software Architecture Fundamentals, System Design Fundamentals, Requirements Engineering, Layered Architecture, API Design, Specification-Driven Development (SDD), Technical Documentation.',
      },
    },
    {
      label: {
        pt: 'Inteligência artificial',
        en: 'Artificial Intelligence',
      },
      text: {
        pt: 'Google Gemini API, Azure Custom Vision, agentes de IA, orquestração de agentes, programação agêntica, desenvolvimento aumentado por IA, Claude Code.',
        en: 'Google Gemini API, Azure Custom Vision, AI Agents, Agent Orchestration, Agentic Programming, AI-Augmented Development, Claude Code.',
      },
    },
    {
      label: {
        pt: 'Testes e garantia de qualidade',
        en: 'Testing & Quality Assurance',
      },
      text: {
        pt: 'JUnit 5, Mockito, Testcontainers, Playwright, testes automatizados, testes de integração.',
        en: 'JUnit 5, Mockito, Testcontainers, Playwright, Automated Testing, Integration Testing.',
      },
    },
    {
      label: {
        pt: 'DevOps e infraestrutura',
        en: 'DevOps & Infrastructure',
      },
      text: {
        pt: 'Docker, Docker Compose, GitHub Actions, GitHub Container Registry, CI/CD, Git.',
        en: 'Docker, Docker Compose, GitHub Actions, GitHub Container Registry, CI/CD, Git.',
      },
    },
    {
      label: {
        pt: 'Metodologias e práticas',
        en: 'Methodologies & Practices',
      },
      text: {
        pt: 'Scrum, Kanban, desenvolvimento ágil, rastreabilidade de requisitos, Spec-Driven Development.',
        en: 'Scrum, Kanban, Agile Development, Requirements Traceability, Specification-Driven Development.',
      },
    },
  ],
  featuredProjects: [
    {
      project: 'juno',
      subtitle: {
        pt: 'Framework de prototipação de interfaces com agentes e fidelidade ao sistema · 2026 · WebTechFlow · Repositório privado · Em desenvolvimento ativo',
        en: 'Agentic UI Prototyping & System Fidelity Framework · 2026 · WebTechFlow · Private repository · Active development',
      },
      points: [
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
      project: 'sammy',
      subtitle: {
        pt: 'Framework de engenharia de software orientado a especificação · 2026 · WebTechFlow · Repositório privado · Em desenvolvimento',
        en: 'Specification-Driven Software Engineering Framework · 2026 · WebTechFlow · Private repository · In development',
      },
      points: [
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
      project: 'ecoshop',
      subtitle: {
        pt: 'Catálogo de produtos sustentáveis e scanner de materiais com IA · 2025–2026 · Em desenvolvimento',
        en: 'Sustainable Product Catalog & AI Material Scanner · 2025–2026 · In development',
      },
      award: {
        pt: 'Finalista dos melhores trabalhos acadêmicos · PUC Minas',
        en: 'Finalist, Best Academic Projects · PUC Minas',
      },
      points: [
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
    },
    {
      project: 'financeapp',
      subtitle: {
        pt: 'Sistema de gestão de finanças pessoais · julho de 2025',
        en: 'Personal Finance Management System · July 2025',
      },
      points: [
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
      project: 'shorturl',
      subtitle: {
        pt: 'Encurtador de URLs e análise de cliques · 2025',
        en: 'URL Shortener & Click Analytics · 2025',
      },
      points: [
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
      project: 'tutoria',
      subtitle: {
        pt: 'Assistente de estudos com IA · 2025',
        en: 'AI-Powered Study Assistant · 2025',
      },
      points: [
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
      project: 'portfolio',
      subtitle: {
        pt: 'React e Vite · 2026',
        en: 'React & Vite · 2026',
      },
      points: [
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
  ],
};
