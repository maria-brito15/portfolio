import type { Text } from '../lib/i18n';
import facts from './facts.json';
import ecoshopCode from './code/ecoshop.ts.txt?shiki';
import recolheCode from './code/recolhe.ts.txt?shiki';
import sitesCode from './code/sites.ts.txt?shiki';

export interface Snippet {
  html: string;
  text: string;
}
export interface CaseStudy {
  role: Text;
  team?: Text;
  /** First half, in plain words: no jargon, and first person where Duda is the one acting. */
  story: Text[];
  /** What using it is like, step by step. */
  steps: { name: Text; text: Text }[];
  today: Text;
  /** Second half, for technical readers, from here on. */
  summary: Text;
  constraints: Text[];
  decisions: {
    what: Text;
    why: Text;
    /** Only where a decision record documents it */ instead?: Text;
  }[];
  code?: { title: Text; note: Text; file: string; url: string; snippet: Snippet };
  results?: { value: string; label: Text }[];
  /** Where the project really stands, limits included. */
  status: Text[];
  /** Chosen by Duda, December 2026. */
  lessons: Text[];
}

/**
 * Every statement comes from the project's own README, decision records or public profile.
 * Code is quoted from public repositories only.
 */
export const cases: Record<string, CaseStudy> = {
  juno: {
    role: { pt: 'Arquitetura, specs e desenvolvimento', en: 'Architecture, specs and development' },
    team: { pt: 'WebTech Network', en: 'WebTech Network' },
    story: [
      {
        pt: 'Hoje dá para pedir uma tela a uma IA e receber em minutos. O difícil é saber se ela faz o que foi pedido, se combina com o sistema que a empresa já usa e quem disse que estava boa.',
        en: 'Today you can ask an AI for a screen and get it in minutes. The hard part is knowing whether it does what was asked, whether it fits the system the company already uses, and who said it was good.',
      },
      {
        pt: 'A Juno cuida dessas perguntas. Ela pega a lista do que o produto precisa fazer, já aprovada, e monta um protótipo: telas em que dá para clicar e navegar antes de alguém construir a versão final.',
        en: 'Juno takes care of those questions. It takes the approved list of what the product needs to do and builds a prototype: screens you can click through before anyone builds the final version.',
      },
      {
        pt: 'É como olhar a maquete antes de levantar a casa. Mudar uma parede ali sai bem mais barato.',
        en: 'It is like looking at the scale model before building the house. Moving a wall there is much cheaper.',
      },
    ],
    steps: [
      {
        name: { pt: 'Você conta o que precisa', en: 'Say what you need' },
        text: {
          pt: 'É uma conversa, no terminal ou em uma tela no navegador. A Juno lê os requisitos e pergunta o que falta sobre público, estilo e funcionalidades.',
          en: 'It is a conversation, in the terminal or on a screen in the browser. Juno reads the requirements and asks what is missing about audience, style and features.',
        },
      },
      {
        name: { pt: 'Ela monta as telas', en: 'It builds the screens' },
        text: {
          pt: 'Cada versão fica guardada, e dá para comparar uma com a outra. O que é só simulação, como um login, aparece marcado.',
          en: 'Every version is kept, so you can compare them. Anything simulated, such as a login, is labelled.',
        },
      },
      {
        name: { pt: 'Ela confere o próprio trabalho', en: 'It checks its own work' },
        text: {
          pt: 'Procura erros e partes que ficaram de fora. Quando não consegue ter certeza, avisa.',
          en: 'It looks for mistakes and missing parts. When it cannot be sure, it says so.',
        },
      },
      {
        name: { pt: 'Uma pessoa decide', en: 'A person decides' },
        text: {
          pt: 'A equipe abre as telas, comenta e pede mudanças. A palavra final nunca é da IA.',
          en: 'The team opens the screens, comments and asks for changes. The final word is never the AI’s.',
        },
      },
    ],
    today: {
      pt: 'Já funciona e continua crescendo. Ainda falta passar pela prova mais importante: acompanhar um projeto real do começo ao fim.',
      en: 'It works and keeps growing. The most important test is still ahead: following a real project from start to finish.',
    },
    summary: {
      pt: 'Transforma requisitos aprovados em protótipos rastreáveis, com referências travadas por SHA-256 e decisões humanas assinadas com Ed25519.',
      en: 'Turns approved requirements into traceable prototypes, with SHA-256 locked references and Ed25519-signed human decisions.',
    },
    constraints: [
      {
        pt: 'Rodar localmente e em um Workspace colaborativo',
        en: 'Run locally and in a collaborative Workspace',
      },
      {
        pt: 'Ser fiel às referências do sistema existente',
        en: 'Stay faithful to the existing system’s references',
      },
      { pt: 'Nunca aprovar sem evidência', en: 'Never approve without evidence' },
      {
        pt: 'Manter arquivos sensíveis fora do alcance do agente',
        en: 'Keep sensitive files out of the agent’s reach',
      },
      { pt: 'Funcionar em Linux, macOS e Windows', en: 'Work on Linux, macOS and Windows' },
      {
        pt: 'Servir também a quem não quer decorar comandos',
        en: 'Also work for people who would rather not memorise commands',
      },
    ],
    decisions: [
      {
        what: {
          pt: 'Um Core puro, com adaptadores independentes',
          en: 'A pure Core with independent adapters',
        },
        why: {
          pt: 'As mesmas regras valem na máquina local e no Workspace, porque nenhuma delas depende do ambiente.',
          en: 'The same rules hold on a laptop and in the Workspace, because none of them depends on the environment.',
        },
      },
      {
        what: { pt: 'Referências travadas por SHA-256', en: 'References locked with SHA-256' },
        why: {
          pt: 'Se a referência muda, o hash muda. A fidelidade é conferida contra algo fixo.',
          en: 'If a reference changes, its hash changes. Fidelity is checked against something fixed.',
        },
      },
      {
        what: { pt: 'Verificação que falha fechada', en: 'Verification that fails closed' },
        why: {
          pt: 'Um resultado inconclusivo bloqueia, em vez de passar em silêncio.',
          en: 'An inconclusive result blocks, instead of passing quietly.',
        },
      },
      {
        what: {
          pt: 'Decisões humanas assinadas com Ed25519',
          en: 'Human decisions signed with Ed25519',
        },
        why: {
          pt: 'Só uma pessoa confirma que o visual é novo ou abre uma exceção. A assinatura permite conferir depois, e a confirmação cai se os requisitos mudarem.',
          en: 'Only a person can confirm that the look is new or grant an exception. The signature can be checked later, and the confirmation lapses if the requirements change.',
        },
      },
      {
        what: {
          pt: 'Uma conversa, no terminal ou em uma tela',
          en: 'A conversation, in the terminal or on a screen',
        },
        instead: {
          pt: 'comandos longos, com parâmetros para cada passo',
          en: 'long commands, with parameters for every step',
        },
        why: {
          pt: 'A Juno diz como o projeto está, sugere o próximo passo e explica os erros. A tela abre no navegador, sem conta nem Docker, e roda a mesma conversa do terminal, sem duplicar regras.',
          en: 'Juno says where the project stands, suggests the next step and explains errors. The screen opens in the browser, with no account or Docker, and runs the same conversation as the terminal, so no rule is duplicated.',
        },
      },
      {
        what: {
          pt: 'Instalar e atualizar com um comando',
          en: 'Install and update with one command',
        },
        instead: {
          pt: 'clonar o repositório e copiar as pastas à mão',
          en: 'cloning the repository and copying folders by hand',
        },
        why: {
          pt: 'O hash de cada arquivo instalado fica registrado. Se alguém mudou um deles, a atualização pede permissão e guarda uma cópia antes de trocar.',
          en: 'The hash of every installed file is recorded. If someone changed one, the update asks first and keeps a copy before replacing it.',
        },
      },
      {
        what: {
          pt: 'Telas enviadas à parte, presas ao código da geração',
          en: 'Screens sent separately, tied to the generation’s code',
        },
        why: {
          pt: 'A equipe abre o protótipo no Workspace sem que o servidor execute o código dele. Se o código muda, as telas antigas saem do ar.',
          en: 'The team opens the prototype in the Workspace without the server ever running its code. If the code changes, the old screens are taken down.',
        },
      },
    ],
    results: [
      {
        value: String(facts.values.junoEngineTests),
        label: { pt: 'testes do motor passando', en: 'engine tests passing' },
      },
      {
        value: String(facts.values.junoApiTests),
        label: { pt: 'testes de API passando', en: 'API tests passing' },
      },
      { value: '173', label: { pt: 'testes de interface passando', en: 'UI tests passing' } },
    ],
    lessons: [
      {
        pt: 'A spec é o produto. Um agente só é tão bom quanto o que se pede a ele.',
        en: 'The spec is the product. An agent is only as good as what you ask of it.',
      },
      {
        pt: 'Verificação sem evidência tem que falhar. Passar em silêncio é pior do que quebrar.',
        en: 'A check with no evidence has to fail. Passing quietly is worse than breaking.',
      },
    ],
    status: [
      {
        pt: 'Testes executados em Linux em 23 de dezembro de 2026, sem falhas; no motor, 6 que exigem rede bloqueada foram ignorados. A CI passou em Linux, macOS e Windows em 6 de dezembro e está pausada desde o dia 10.',
        en: 'Tests run on Linux on 23 December 2026, with no failures; in the engine, 6 that need a blocked network were skipped. CI passed on Linux, macOS and Windows on 6 December and has been paused since the 10th.',
      },
      {
        pt: 'O que ainda falta provar: a comparação visual em um projeto real, a instalação e a tela local em Windows e Mac reais e o Workspace em um servidor público.',
        en: 'Still to be proven: the visual comparison on a real project, installation and the local screen on real Windows and Mac machines, and the Workspace on a public server.',
      },
      {
        pt: 'Em desenvolvimento ativo. O repositório é privado, por isso não há código nesta página.',
        en: 'In active development. The repository is private, which is why there is no code on this page.',
      },
    ],
  },
  sammy: {
    role: {
      pt: 'Arquitetura, método e desenvolvimento',
      en: 'Architecture, method and development',
    },
    team: { pt: 'WebTech Network', en: 'WebTech Network' },
    story: [
      {
        pt: 'Programar com IA é rápido, e aí mora o risco: se ninguém combina antes o que deve ser feito, ela constrói depressa a coisa errada.',
        en: 'Coding with AI is fast, and that is the risk: if nobody agrees first on what should be done, it quickly builds the wrong thing.',
      },
      {
        pt: 'O Sammy trabalha como um maestro. Você fala só com ele, e ele chama o especialista certo para cada parte, do pedido até a entrega.',
        en: 'Sammy works like a conductor. You talk only to it, and it brings in the right specialist for each part, from the request to the delivery.',
      },
    ],
    steps: [
      {
        name: { pt: 'Você explica o que quer', en: 'Explain what you want' },
        text: {
          pt: 'Em uma conversa só, sem precisar saber qual especialista chamar.',
          en: 'In a single conversation, without having to know which specialist to call.',
        },
      },
      {
        name: { pt: 'Ele mede o desafio', en: 'It sizes up the challenge' },
        text: {
          pt: 'Tarefa simples segue um caminho curto. Se há risco, ele pede mais cuidado e mais etapas.',
          en: 'A simple task takes a short path. If there is risk, it asks for more care and more steps.',
        },
      },
      {
        name: { pt: 'Os especialistas trabalham', en: 'The specialists get to work' },
        text: {
          pt: 'Cada um faz a sua parte, e você recebe uma resposta só, já organizada.',
          en: 'Each one does its part, and you get a single, organised answer.',
        },
      },
      {
        name: { pt: 'Você aprova', en: 'You approve' },
        text: {
          pt: 'As decisões importantes esperam por você.',
          en: 'The important decisions wait for you.',
        },
      },
    ],
    today: {
      pt: 'É uma primeira versão, ainda em construção. A ideia é trabalhar em dupla com a Juno: ela mostra como o produto vai ser, e ele ajuda a construir.',
      en: 'It is a first version, still being built. The idea is to pair it with Juno: she shows what the product will look like, and Sammy helps build it.',
    },
    summary: {
      pt: 'Um agente orquestrador coordena especialistas, do requisito à implementação, com portões de aprovação no caminho.',
      en: 'An orchestrator coordinates specialist agents from requirement to implementation, with approval gates along the way.',
    },
    constraints: [
      {
        pt: 'Um único ponto de contato para a pessoa',
        en: 'A single point of contact for the person',
      },
      {
        pt: 'Processo proporcional ao risco do projeto',
        en: 'A process in proportion to the project’s risk',
      },
      { pt: 'Aprovações sempre humanas', en: 'Approvals are always human' },
      {
        pt: 'Trabalho que pode ser retomado em outra sessão',
        en: 'Work that can be picked up in another session',
      },
      {
        pt: 'Nada é alterado no GitHub sem autorização',
        en: 'Nothing changes on GitHub without permission',
      },
    ],
    decisions: [
      {
        what: { pt: 'Um orquestrador que delega', en: 'One orchestrator that delegates' },
        why: {
          pt: 'Os especialistas devolvem resultados ao Sammy, e a pessoa recebe uma resposta só, já consolidada.',
          en: 'Specialists report back to Sammy, and the person gets a single, consolidated answer.',
        },
      },
      {
        what: { pt: 'Triagem em sete dimensões', en: 'Triage across seven dimensions' },
        why: {
          pt: 'Risco e complexidade recebem nota, e a soma define a profundidade do processo. “Desconhecido” nunca conta como zero.',
          en: 'Risk and complexity are scored, and the total sets how deep the process goes. “Unknown” never counts as zero.',
        },
      },
      {
        what: { pt: 'Scripts para o que é mecânico', en: 'Scripts for the mechanical parts' },
        why: {
          pt: 'Validar modelos e planejamento não precisa de IA, e assim o resultado é sempre o mesmo.',
          en: 'Validating templates and planning needs no AI, and this way the result is always the same.',
        },
      },
    ],
    results: [
      {
        value: String(facts.values.sammyAgents),
        label: { pt: 'agentes especialistas', en: 'specialist agents' },
      },
      {
        value: String(facts.values.sammySkills),
        label: { pt: 'skills reutilizáveis', en: 'reusable skills' },
      },
      { value: '7', label: { pt: 'dimensões na triagem', en: 'triage dimensions' } },
    ],
    lessons: [
      {
        pt: 'Uma pessoa precisa aprovar. Há coisas que nenhuma verificação automática percebe.',
        en: 'A person has to approve. Some things no automatic check will notice.',
      },
      {
        pt: 'O processo tem que caber na tarefa. Coisa pequena pede menos cerimônia.',
        en: 'The process has to fit the task. Small things need less ceremony.',
      },
    ],
    status: [
      {
        pt: 'Base inicial em desenvolvimento: ainda não cobre tudo o que a documentação descreve.',
        en: 'An early foundation, in development: it does not yet cover everything its documentation describes.',
      },
      {
        pt: 'Trabalha junto com a Juno. O repositório é privado.',
        en: 'It works together with Juno. The repository is private.',
      },
    ],
  },
  ecoshop: {
    role: {
      pt: 'Liderança técnica, back-end e IA na v1; tudo na v2',
      en: 'Tech lead, back end and AI on v1; everything on v2',
    },
    team: { pt: 'v1 em equipe, v2 individual', en: 'v1 in a team, v2 solo' },
    story: [
      {
        pt: 'Você quer comprar algo mais sustentável, olha o rótulo e fica na dúvida: dá para acreditar? A informação existe, mas está espalhada e é difícil de conferir.',
        en: 'You want to buy something more sustainable, you look at the label and wonder: can I believe this? The information exists, but it is scattered and hard to check.',
      },
      {
        pt: 'O EcoShop junta tudo em um lugar só: um catálogo de produtos com suas certificações e um scanner. Você fotografa um material, e ele conta o que é e o quanto é sustentável.',
        en: 'EcoShop brings it together: a catalog of products with their certifications, and a scanner. You photograph a material, and it tells you what it is and how sustainable it is.',
      },
      {
        pt: 'Começou como trabalho de faculdade, em equipe, e foi finalista entre os melhores da PUC Minas. Depois eu refiz tudo do zero, sozinha.',
        en: 'It started as a university team project and was a finalist among PUC Minas’ best. Later I rebuilt it from scratch, on my own.',
      },
    ],
    steps: [
      {
        name: { pt: 'Procure um produto', en: 'Look up a product' },
        text: {
          pt: 'O catálogo mostra as certificações de cada um.',
          en: 'The catalog shows the certifications of each one.',
        },
      },
      {
        name: { pt: 'Fotografe um material', en: 'Photograph a material' },
        text: {
          pt: 'A IA reconhece o que está na foto e explica se é uma boa escolha para o planeta.',
          en: 'The AI recognises what is in the photo and explains how good a choice it is for the planet.',
        },
      },
      {
        name: { pt: 'Não fique sem resposta', en: 'Never left without an answer' },
        text: {
          pt: 'Se a explicação da IA falha, entra um texto que já estava pronto.',
          en: 'If the AI’s explanation fails, a ready-made text steps in.',
        },
      },
    ],
    today: {
      pt: 'Estou refazendo partes dele com mais planejamento, por isso não está no ar agora. Quem tiver curiosidade pode ver o código, que é público.',
      en: 'I am reworking parts of it with more planning, so it is not live right now. If you are curious, the code is public.',
    },
    summary: {
      pt: 'Nasceu em Java na faculdade e foi reescrito em Next.js, com cache em duas camadas e degradação graciosa quando a IA falha.',
      en: 'Born in Java at university, rewritten in Next.js, with a two-layer cache and graceful degradation when the AI services fail.',
    },
    constraints: [
      { pt: 'Continuar útil quando a IA falha', en: 'Stay useful when the AI fails' },
      { pt: 'Continuar no ar sem o Redis', en: 'Stay up without Redis' },
      { pt: 'Três perfis com permissões diferentes', en: 'Three roles with different permissions' },
      { pt: 'Entrada validada em todas as rotas', en: 'Input validated on every route' },
    ],
    decisions: [
      {
        what: { pt: 'IA em duas etapas', en: 'AI in two stages' },
        instead: { pt: 'um único modelo multimodal', en: 'a single multimodal model' },
        why: {
          pt: 'Um modelo que treinei no Azure Custom Vision classifica em categorias controladas, e o Gemini só explica. Se a explicação falha, entra um texto padrão.',
          en: 'A model I trained on Azure Custom Vision classifies into controlled categories, and Gemini only explains. If the explanation fails, a standard text takes its place.',
        },
      },
      {
        what: { pt: 'Redis opcional', en: 'Redis is optional' },
        why: {
          pt: 'O cache acelera, mas não é a fonte da verdade. Sem ele, os dados vêm do banco.',
          en: 'The cache makes things faster, but it is not the source of truth. Without it, data comes from the database.',
        },
      },
      {
        what: { pt: 'Um monólito em Next.js', en: 'A Next.js monolith' },
        instead: { pt: 'uma interface e uma API separadas', en: 'a separate front end and API' },
        why: {
          pt: 'Um deploy, um repositório e tipos compartilhados, no tamanho certo para uma pessoa.',
          en: 'One deployment, one repository and shared types: the right size for one person.',
        },
      },
    ],
    code: {
      title: {
        pt: 'Uma busca só, mesmo com mil pedidos',
        en: 'One query, even for a thousand requests',
      },
      note: {
        pt: 'Quando uma chave popular expira, todos os pedidos esperam pela mesma consulta, em vez de cada um ir ao banco.',
        en: 'When a popular key expires, every request waits for the same query instead of each one hitting the database.',
      },
      file: 'lib/cache/index.ts',
      url: 'https://github.com/maria-brito15/ecoshop-nextjs/blob/main/lib/cache/index.ts',
      snippet: ecoshopCode,
    },
    results: [
      {
        value: '3',
        label: { pt: 'versões: Java, Next.js e SDD', en: 'versions: Java, Next.js and SDD' },
      },
      {
        value: '40/47',
        label: { pt: 'testes passando em 11/2026', en: 'tests passing in 11/2026' },
      },
      {
        value: String(facts.values.ecoshopDecisions),
        label: { pt: 'decisões de arquitetura registradas', en: 'recorded architecture decisions' },
      },
    ],
    lessons: [
      {
        pt: 'Reescrever exige disciplina. Sem spec, os problemas antigos voltam na stack nova.',
        en: 'Rewriting takes discipline. Without specs, the old problems come back in the new stack.',
      },
      {
        pt: 'Decisão escrita é memória. Fica fácil voltar ao projeto e saber o motivo de cada coisa.',
        en: 'A written decision is memory. It makes it easy to come back and know the reason for each thing.',
      },
    ],
    status: [
      {
        pt: 'Finalista entre os melhores trabalhos da PUC Minas com a primeira versão.',
        en: 'The first version was a finalist among PUC Minas’ best projects.',
      },
      {
        pt: 'Em refatoração com SDD e fora de produção. Dos 47 testes, 6 marcam defeitos conhecidos e 1 é ignorado. Faltam corrigir a CI e testar a integração real com o Azure.',
        en: 'Being refactored with SDD, and not in production. Of the 47 tests, 6 mark known defects and 1 is skipped. Fixing CI and testing the real Azure integration are still to do.',
      },
    ],
  },
  rabisco: {
    role: {
      pt: 'Fundadora: especificação, arquitetura e governança',
      en: 'Founder: specification, architecture and governance',
    },
    team: {
      pt: 'Sozinha na fase de preparação; de 5 a 8 pessoas previstas para o código',
      en: 'Solo in the preparation phase; 5 to 8 people planned for the build',
    },
    story: [
      {
        pt: 'Em arte digital existem dois jeitos de desenhar: pintar, como em uma tela, ou montar formas que continuam nítidas em qualquer tamanho. Quero os dois no mesmo desenho.',
        en: 'In digital art there are two ways to draw: painting, as on a canvas, or building shapes that stay sharp at any size. I want both in the same drawing.',
      },
      {
        pt: 'O Rabisco vai ser esse aplicativo, feito no Brasil. A caneta tem que responder na hora, e ninguém pode perder um desenho porque o computador desligou.',
        en: 'Rabisco will be that app, made in Brazil. The pen has to answer at once, and nobody should lose a drawing because the computer shut down.',
      },
      {
        pt: 'Comecei pelo planejamento. Antes de programar, descrevo cada parte, anoto o motivo das escolhas e só sigo quando outra pessoa aprova.',
        en: 'I started with the planning. Before coding, I describe each part, write down the reason for each choice, and only move on when someone else approves.',
      },
    ],
    steps: [
      {
        name: { pt: 'Pintar e montar formas', en: 'Paint and build shapes' },
        text: {
          pt: 'Os dois jeitos de desenhar vão conviver no mesmo quadro.',
          en: 'Both ways of drawing will live on the same canvas.',
        },
      },
      {
        name: { pt: 'Desenhar onde preferir', en: 'Draw wherever you like' },
        text: {
          pt: 'No aplicativo ou no navegador, com a mesma base.',
          en: 'In the app or in the browser, on the same foundation.',
        },
      },
      {
        name: { pt: 'Salvar sem medo', en: 'Save without fear' },
        text: {
          pt: 'Testei o jeito de guardar os desenhos com 2.000 quedas forçadas, e nenhum arquivo se estragou.',
          en: 'I tested the way drawings are saved with 2,000 forced crashes, and not one file was damaged.',
        },
      },
    ],
    today: {
      pt: 'Ainda não dá para usar: estou na fase de planejamento, sozinha. Quando a programação começar, a ideia é ter um time de 5 a 8 pessoas e fazer dele um produto.',
      en: 'You cannot use it yet: I am in the planning phase, on my own. When coding starts, the idea is to have a team of 5 to 8 people and turn it into a product.',
    },
    summary: {
      pt: 'Pixels e vetores no mesmo quadro, com núcleo em Rust e desenho na GPU. Uma organização no GitHub com portões de aprovação, contratos e um formato de arquivo já testado contra 2.000 interrupções.',
      en: 'Pixels and vectors on one canvas, with a Rust core drawing on the GPU. A GitHub organization with approval gates, contracts and a file format already tested against 2,000 forced crashes.',
    },
    constraints: [
      {
        pt: 'Nenhum código de produto antes da aprovação das tarefas',
        en: 'No product code before the tasks are approved',
      },
      { pt: 'Quem escreve nunca aprova', en: 'Whoever writes never approves' },
      { pt: 'Cada fato mora em um lugar só', en: 'Every fact lives in one place' },
      { pt: 'O arquivo local vem primeiro', en: 'The local file comes first' },
      {
        pt: 'Metas medidas: caneta em até 30 ms e 60 quadros por segundo',
        en: 'Measured targets: the pen within 30 ms and 60 frames per second',
      },
    ],
    decisions: [
      {
        what: {
          pt: 'Um formato nativo em SQLite, no modo WAL',
          en: 'A native format on SQLite, in WAL mode',
        },
        instead: { pt: 'um ZIP com JSON e arquivos', en: 'a ZIP of JSON and files' },
        why: {
          pt: 'O ZIP reescreve o arquivo inteiro a cada salvamento e não é atômico. Em um experimento, o SQLite passou por 2.000 interrupções forçadas sem nenhuma corrupção, e a parte visível de um documento de 419 MiB abriu em cerca de 50 ms.',
          en: 'A ZIP rewrites the whole file on every save and is not atomic. In an experiment, SQLite went through 2,000 forced crashes with no corruption, and the visible part of a 419 MiB document opened in about 50 ms.',
        },
      },
      {
        what: { pt: 'Um núcleo em Rust', en: 'A Rust core' },
        instead: { pt: 'C++', en: 'C++' },
        why: {
          pt: 'Segurança de memória sem coletor de lixo, e o mesmo núcleo compila para os aplicativos nativos e para WebAssembly, no navegador.',
          en: 'Memory safety without a garbage collector, and the same core compiles for the native apps and for WebAssembly in the browser.',
        },
      },
      {
        what: {
          pt: 'Cinco portões, de requisitos a revisão',
          en: 'Five gates, from requirements to review',
        },
        why: {
          pt: 'Cada especificação só avança com a aprovação de uma pessoa diferente da autora, registrada em pull request. As regras da branch principal não abrem exceção nem para administradores.',
          en: 'A specification only moves on with approval from someone other than its author, recorded in a pull request. The main branch rules make no exception, not even for administrators.',
        },
      },
      {
        what: {
          pt: 'Contratos legíveis por máquina',
          en: 'Machine-readable contracts',
        },
        why: {
          pt: 'O formato de arquivo, as operações e o pincel são descritos uma vez. Os documentos apontam para eles em vez de copiar, e uma verificação em todo pull request confere requisitos, rastreabilidade, links e arquivos gerados.',
          en: 'The file format, the operations and the brush are described once. Documents point to them instead of copying, and a check on every pull request covers requirements, traceability, links and generated files.',
        },
      },
    ],
    results: [
      {
        value: '132',
        label: { pt: 'requisitos catalogados', en: 'requirements catalogued' },
      },
      {
        value: '18',
        label: { pt: 'decisões de arquitetura registradas', en: 'architecture decisions recorded' },
      },
      {
        value: '0',
        label: {
          pt: 'corrupções em 2.000 interrupções forçadas',
          en: 'corruptions in 2,000 forced crashes',
        },
      },
    ],
    status: [
      {
        pt: 'O projeto do meu verão e do próximo ano, pensado para virar produto. Hoje faço sozinha a fase em cascata, de preparação; quando o código começar, o time deve ter de 5 a 8 pessoas, e o processo já está pronto para recebê-las.',
        en: 'My project for the summer and the year ahead, meant to become a product. Right now I am doing the waterfall preparation phase alone; when coding starts, the team should be 5 to 8 people, and the process is already set up to take them in.',
      },
      {
        pt: 'Em fase de especificação: 4 das 37 especificações estão escritas, ainda em rascunho, e todas as decisões de arquitetura continuam como propostas. Ainda não há código de produto.',
        en: 'In its specification phase: 4 of the 37 specifications are written, still as drafts, and every architecture decision is still a proposal. There is no product code yet.',
      },
      {
        pt: 'O experimento do formato mostrou um limite: no navegador o SQLite não tem o modo WAL, então a versão web vai precisar de um modo próprio.',
        en: 'The format experiment found a limit: in the browser SQLite has no WAL mode, so the web version will need a mode of its own.',
      },
      {
        pt: 'O repositório é público para consulta, com licença proprietária.',
        en: 'The repository is public to read, under a proprietary licence.',
      },
    ],
    // TODO(duda): what Rabisco taught you, in your words. The section stays hidden while this is empty.
    lessons: [],
  },
  reciclaki: {
    role: {
      pt: 'Liderança técnica, gestão do projeto, full-stack e integração',
      en: 'Tech lead, project manager, full-stack and integration',
    },
    team: { pt: '7 estudantes da PUC Minas', en: '7 PUC Minas students' },
    story: [
      {
        pt: 'Sabe quando você separa o reciclável e não faz ideia de onde levar? Em Belo Horizonte também é assim e, sem uma resposta fácil, ele acaba no lixo comum.',
        en: 'You know when you sort your recycling and have no idea where to take it? It is the same in Belo Horizonte and, without an easy answer, it ends up in the regular trash.',
      },
      {
        pt: 'O Reciclaki mostra no mapa quem recebe cada material e dá pontos pelo que você entrega. Também serve para avisar sobre lixo acumulado e acompanhar o que foi resolvido.',
        en: 'Reciclaki shows on a map who takes each material and gives you points for what you deliver. You can also report piled-up waste and follow what gets solved.',
      },
      {
        pt: 'Fomos sete estudantes da PUC Minas. Eu liderei a parte técnica, cuidei da organização do projeto e programei junto com o time.',
        en: 'We were seven PUC Minas students. I led the technical side, kept the project organised and coded along with the team.',
      },
    ],
    steps: [
      {
        name: { pt: 'Ache onde levar', en: 'Find where to take it' },
        text: {
          pt: 'Escolha o material e veja no mapa os pontos que aceitam.',
          en: 'Pick the material and see on the map which points accept it.',
        },
      },
      {
        name: { pt: 'Entregue e ganhe pontos', en: 'Deliver and earn points' },
        text: {
          pt: 'Quanto mais peso, mais pontos, que depois viram recompensas.',
          en: 'The more it weighs, the more points you get, and points turn into rewards.',
        },
      },
      {
        name: { pt: 'Avise sobre um problema', en: 'Report a problem' },
        text: {
          pt: 'Viu lixo acumulado? Registre e acompanhe até ser resolvido.',
          en: 'Seen piled-up waste? Report it and follow it until it is solved.',
        },
      },
      {
        name: { pt: 'Veja o resultado', en: 'See the results' },
        text: {
          pt: 'Os números da cidade são públicos, sem expor ninguém.',
          en: 'The city’s figures are public, without exposing anyone.',
        },
      },
    ],
    today: {
      pt: 'Está no ar. Dá para abrir agora mesmo, no celular ou no computador.',
      en: 'It is live. You can open it right now, on a phone or a computer.',
    },
    summary: {
      pt: 'Mapa de pontos de coleta, descarte que vira pontos, denúncias e painel de transparência para Belo Horizonte. Projeto em equipe.',
      en: 'A map of drop-off points, recycling that earns rewards, citizen reports and a transparency panel for Belo Horizonte. Team project.',
    },
    constraints: [
      {
        pt: 'Quatro perfis: visitante, cidadão, catador e gestor',
        en: 'Four roles: visitor, citizen, waste picker and city manager',
      },
      { pt: 'Funcionar bem no celular', en: 'Work well on a phone' },
      {
        pt: 'Foto obrigatória na entrega do catador',
        en: 'A photo is required for waste pickers’ deliveries',
      },
      { pt: 'Números públicos e anônimos', en: 'Public figures, kept anonymous' },
      { pt: 'RESTHeart sobre MongoDB na persistência', en: 'RESTHeart on MongoDB for storage' },
    ],
    decisions: [
      {
        what: {
          pt: 'Pontos pelo peso, com limite por item',
          en: 'Points by weight, with a cap per item',
        },
        why: {
          pt: 'A recompensa acompanha o material entregue, e um peso impossível é recusado.',
          en: 'The reward follows the material delivered, and an impossible weight is refused.',
        },
      },
      {
        what: { pt: 'Apoio popular às sugestões', en: 'Public backing for suggestions' },
        why: {
          pt: 'Uma sugestão de ponto com 15 apoios ganha um selo, e o gestor vê onde há demanda.',
          en: 'A suggested point with 15 supporters earns a badge, so managers see where demand is.',
        },
      },
      {
        what: { pt: 'Descarte e recolhimento separados', en: 'Drop-off and collection kept apart' },
        why: {
          pt: 'São etapas diferentes, então o painel mostra dois totais: o que as pessoas entregam e o que as cooperativas recolhem.',
          en: 'They are different steps, so the dashboard shows two totals: what people deliver and what cooperatives take away.',
        },
      },
    ],
    results: [
      { value: '4', label: { pt: 'perfis de acesso', en: 'access roles' } },
      { value: '12', label: { pt: 'grupos de requisitos', en: 'requirement groups' } },
      {
        value: String(facts.values.reciclakiCommits),
        label: { pt: 'commits meus no repositório', en: 'commits of mine in the repository' },
      },
    ],
    lessons: [
      {
        pt: 'A base comum vem primeiro. É ela que deixa sete pessoas trabalharem em paralelo.',
        en: 'The shared base comes first. It is what lets seven people work in parallel.',
      },
      {
        pt: 'Teste de usabilidade mostra problemas que o time, de tão perto, já não enxerga.',
        en: 'Usability tests show problems the team is too close to see.',
      },
      {
        pt: 'Requisito claro e numerado ajuda o time: cada pessoa sabe o que é seu.',
        en: 'Clear, numbered requirements help a team: everyone knows what is theirs.',
      },
    ],
    status: [
      {
        pt: 'No ar, com testes unitários, de integração e de ponta a ponta. O repositório da disciplina é privado.',
        en: 'Live, with unit, integration and end-to-end tests. The course repository is private.',
      },
    ],
  },
  recolhe: {
    role: { pt: 'Full-stack', en: 'Full-stack' },
    story: [
      {
        pt: 'No fim da feira, sobra comida boa que vai para o lixo. A poucos quilômetros dali, uma cozinha solidária precisa dela. O que falta é alguém avisar, e a tempo.',
        en: 'When the market closes, good food is left over and thrown away. A few kilometres away, a community kitchen needs it. What is missing is someone to say so, in time.',
      },
      {
        pt: 'A ReColhe faz essa ponte. Quem tem comida sobrando avisa, e ela convida as instituições que estão por perto.',
        en: 'ReColhe is that bridge. Whoever has surplus food says so, and it invites the institutions nearby.',
      },
    ],
    steps: [
      {
        name: { pt: 'Avise que sobrou', en: 'Say what is left' },
        text: {
          pt: 'Quem doa conta o que tem, a quantidade e até quando dá para buscar.',
          en: 'The donor says what there is, how much, and until when it can be collected.',
        },
      },
      {
        name: { pt: 'Os convites saem', en: 'The invites go out' },
        text: {
          pt: 'Até três instituições são chamadas por vez, com duas horas para responder. Quem está perto tem mais chance, mas não ganha sempre.',
          en: 'Up to three institutions are called at a time, with two hours to answer. The closest have better odds, but do not always win.',
        },
      },
      {
        name: { pt: 'Alguém busca', en: 'Someone collects it' },
        text: {
          pt: 'A instituição que aceita retira o alimento.',
          en: 'The institution that accepts picks up the food.',
        },
      },
      {
        name: { pt: 'Veja o que foi salvo', en: 'See what was saved' },
        text: {
          pt: 'Cada doação mostra as refeições, a água, o CO₂ e a área de plantio que deixaram de ser desperdiçados.',
          en: 'Each donation shows the meals, water, CO₂ and farmland that did not go to waste.',
        },
      },
    ],
    today: {
      pt: 'É um projeto de faculdade, e o código está público para quem quiser ver.',
      en: 'It is a university project, and the code is public for anyone who wants to look.',
    },
    summary: {
      pt: 'Convida até três ONGs próximas por vez, em uma fila com sorteio ponderado pela distância, e mede o impacto de cada doação.',
      en: 'Invites up to three nearby NGOs at a time from a distance-weighted queue, and measures the impact of every donation.',
    },
    constraints: [
      {
        pt: 'O alimento tem prazo, então um convite não pode ficar parado',
        en: 'Food has a deadline, so an invite cannot sit idle',
      },
      {
        pt: 'Quem está perto tem vantagem, mas não exclusividade',
        en: 'Being close is an advantage, not a monopoly',
      },
      {
        pt: 'Funcionar sem as chaves de IA e de rotas',
        en: 'Work without the AI and routing keys',
      },
      { pt: 'Não exigir um serviço de cache', en: 'No separate cache service required' },
    ],
    decisions: [
      {
        what: { pt: 'Fila com sorteio ponderado', en: 'A weighted draw for the queue' },
        instead: { pt: 'sempre chamar a mais próxima', en: 'always calling the closest' },
        why: {
          pt: 'Com ordem fixa, a mesma instituição ficaria sempre em primeiro. O sorteio de Efraimidis-Spirakis favorece a distância sem decidir por ela.',
          en: 'With a fixed order, the same institution would always come first. The Efraimidis-Spirakis draw favours distance without being ruled by it.',
        },
      },
      {
        what: { pt: 'Três convites, duas horas', en: 'Three invites, two hours' },
        why: {
          pt: 'Vários convites ao mesmo tempo poupam espera, e o prazo passa a vez quando ninguém responde.',
          en: 'Several invites at once save waiting, and the time limit passes the turn on when nobody answers.',
        },
      },
      {
        what: { pt: 'Serviços externos opcionais', en: 'External services are optional' },
        why: {
          pt: 'Se a IA ou as rotas reais falham, um cálculo próprio assume e a doação continua.',
          en: 'If the AI or the real routes fail, a built-in calculation takes over and the donation goes on.',
        },
      },
      {
        what: { pt: 'Webhooks assinados e protegidos', en: 'Signed, guarded webhooks' },
        why: {
          pt: 'Cada envio tem assinatura HMAC e confere o DNS de novo, para nunca alcançar endereços internos.',
          en: 'Every delivery carries an HMAC signature and re-checks DNS, so it never reaches internal addresses.',
        },
      },
    ],
    code: {
      title: { pt: 'O sorteio inteiro', en: 'The whole draw' },
      note: {
        pt: 'Cada instituição recebe uma chave aleatória elevada ao inverso do peso. Ordenar pelas chaves já é o sorteio.',
        en: 'Each institution gets a random key raised to the inverse of its weight. Sorting by those keys is the draw.',
      },
      file: 'src/lib/matching.ts',
      url: 'https://github.com/maria-brito15/recolhe/blob/main/src/lib/matching.ts',
      snippet: recolheCode,
    },
    results: [
      { value: '3', label: { pt: 'convites ao mesmo tempo', en: 'invites at a time' } },
      { value: '2 h', label: { pt: 'de validade por convite', en: 'before an invite expires' } },
      {
        value: '4',
        label: { pt: 'medidas de impacto por doação', en: 'impact measures per donation' },
      },
    ],
    lessons: [
      {
        pt: 'Serviço externo falha. O plano B entra no projeto desde o primeiro dia.',
        en: 'External services fail. The fallback belongs in the design from day one.',
      },
      {
        pt: 'Com Docker, aplicação e banco sobem do mesmo jeito em qualquer máquina.',
        en: 'With Docker, the app and its database start the same way on any machine.',
      },
      {
        pt: 'Segurança mora nos detalhes, como assinar um webhook e conferir para onde ele vai.',
        en: 'Security lives in the details, like signing a webhook and checking where it goes.',
      },
    ],
    status: [
      {
        pt: 'Projeto acadêmico, com código aberto e documentação da API.',
        en: 'Academic project, with open code and API documentation.',
      },
    ],
  },
  sites: {
    role: { pt: 'Design e desenvolvimento', en: 'Design and development' },
    story: [
      {
        pt: 'Quem procura uma aula de direção, um salão ou um restaurante no bairro quase sempre está com o celular na mão e quer resolver logo. O site tem que ajudar nisso.',
        en: 'Someone looking for a driving lesson, a beauty studio or a restaurant nearby is nearly always holding a phone and wants to sort it out quickly. The website has to help.',
      },
      {
        pt: 'Fiz três para negócios de Belo Horizonte: uma instrutora de direção, um salão de beleza e um restaurante. Cada um tem a sua cara, e todos levam ao mesmo lugar: uma conversa no WhatsApp.',
        en: 'I made three for businesses in Belo Horizonte: a driving instructor, a beauty studio and a restaurant. Each has its own look, and they all lead to the same place: a WhatsApp conversation.',
      },
    ],
    steps: [
      {
        name: { pt: 'Abra no celular', en: 'Open it on your phone' },
        text: {
          pt: 'Cada página foi pensada primeiro para a tela pequena.',
          en: 'Every page was designed for the small screen first.',
        },
      },
      {
        name: { pt: 'Encontre o que precisa', en: 'Find what you need' },
        text: {
          pt: 'As informações do negócio ficam à vista. Nada é inventado: o que ainda falta não aparece.',
          en: 'The business’s information is in plain view. Nothing is made up: whatever is still missing stays out.',
        },
      },
      {
        name: { pt: 'Chame no WhatsApp', en: 'Say hello on WhatsApp' },
        text: {
          pt: 'A mensagem já vai escrita, dizendo o que a pessoa quer, como o pacote que escolheu.',
          en: 'The message is already written and says what the person wants, such as the package they picked.',
        },
      },
    ],
    today: {
      pt: 'Os três estão no ar. O do restaurante ainda espera as fotos definitivas.',
      en: 'All three are live. The restaurant’s is still waiting for its final photos.',
    },
    summary: {
      pt: 'Uma instrutora de direção, um salão e um restaurante. Rápidos, acessíveis e prontos para o contato pelo WhatsApp.',
      en: 'A driving instructor, a beauty studio and a restaurant. Fast, accessible and one tap away from WhatsApp.',
    },
    constraints: [
      { pt: 'Primeiro o celular', en: 'Mobile first' },
      { pt: 'Conteúdo disponível sem JavaScript', en: 'Content available without JavaScript' },
      {
        pt: 'Nenhum dado inventado: o que falta não aparece',
        en: 'No made-up data: what is missing stays out',
      },
      {
        pt: 'Mudar preço ou horário em um só arquivo',
        en: 'Prices and hours change in a single file',
      },
      {
        pt: 'Contraste e navegação por teclado verificados',
        en: 'Contrast and keyboard navigation verified',
      },
    ],
    decisions: [
      {
        what: { pt: 'Site estático com Astro', en: 'A static site with Astro' },
        why: {
          pt: 'A página é gerada inteira no build, sem framework no navegador. O JavaScript fica no menu e nas animações.',
          en: 'The whole page is rendered at build time, with no framework in the browser. JavaScript is left to the menu and animations.',
        },
      },
      {
        what: { pt: 'Conteúdo como dado tipado', en: 'Content as typed data' },
        why: {
          pt: 'Um preço muda em um lugar e se espalha pela página, pelos dados para o Google e pela mensagem do WhatsApp.',
          en: 'A price changes in one place and reaches the page, the structured data for Google and the WhatsApp message.',
        },
      },
      {
        what: { pt: 'Uma mensagem por botão', en: 'One message per button' },
        why: {
          pt: 'A conversa já começa dizendo o que a pessoa quer, como o pacote que ela escolheu.',
          en: 'The conversation opens with what the person wants, such as the package they picked.',
        },
      },
    ],
    code: {
      title: {
        pt: 'Um botão que nunca leva a lugar nenhum',
        en: 'A button that never leads nowhere',
      },
      note: {
        pt: 'Sem WhatsApp configurado, o contato vai para o Instagram. Sem os dois, para a seção de contato.',
        en: 'With no WhatsApp number set, contact goes to Instagram. With neither, to the contact section.',
      },
      file: 'src/utils/whatsapp.ts',
      url: 'https://github.com/maria-brito15/paula-gabriela-instrutora/blob/main/src/utils/whatsapp.ts',
      snippet: sitesCode,
    },
    results: [
      { value: '3', label: { pt: 'sites no ar', en: 'sites live' } },
      {
        value: 'AA',
        label: { pt: 'contraste verificado com axe', en: 'contrast checked with axe' },
      },
      { value: '0', label: { pt: 'frameworks no navegador', en: 'frameworks in the browser' } },
    ],
    lessons: [
      {
        pt: 'Ouvir primeiro. O site tem que soar como o negócio, não como eu.',
        en: 'Listen first. The site has to sound like the business, not like me.',
      },
      { pt: 'O celular vem antes de tudo.', en: 'The phone comes before everything else.' },
      {
        pt: 'O simples é mais rápido: nenhum framework precisa chegar ao navegador.',
        en: 'Simple is faster: no framework has to reach the browser.',
      },
      {
        pt: 'Cada rodada de comentários deixou o site melhor.',
        en: 'Every round of feedback made the site better.',
      },
    ],
    status: [
      {
        pt: 'Os três estão publicados no Netlify, com testes de acessibilidade, links e SEO. O do restaurante ainda espera as fotos definitivas.',
        en: 'All three are published on Netlify, with accessibility, link and SEO tests. The restaurant’s site is still waiting for its final photos.',
      },
    ],
  },
};
