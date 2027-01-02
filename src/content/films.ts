import type { Text } from '../lib/i18n';

export interface Scene {
  title: Text;
  text: Text[];
}
/** One moment of the project, told twice: in plain words, then for technical readers. */
export interface Take {
  when: Text;
  text: Text;
  tech: Text;
}
/** The first half of a project page: a film in seven scenes, in plain words. */
export interface Film {
  context: Scene;
  problem: Scene;
  reason: Scene;
  turn: Scene;
  product: Scene & { steps: { name: Text; text: Text }[] };
  evolution: Scene & { takes: Take[] };
  next: Scene;
}

const same = (text: string): Text => ({ pt: text, en: text });

/**
 * Dates come from each repository's history; reasons and limits, from its own documents.
 * Read on 2026-12-23.
 */
export const films: Record<string, Film> = {
  juno: {
    context: {
      title: { pt: 'Uma tela em minutos', en: 'A screen in minutes' },
      text: [
        {
          pt: 'Hoje você pede uma tela para uma IA e recebe em minutos. Parece que a parte difícil acabou.',
          en: 'Today you ask an AI for a screen and get it in minutes. It looks like the hard part is over.',
        },
      ],
    },
    problem: {
      title: { pt: 'Tá, mas quem disse que está boa?', en: 'Fine, but who said it is any good?' },
      text: [
        {
          pt: 'A tela faz o que foi pedido? Combina com o sistema que a empresa já usa? Alguém aprovou?',
          en: 'Does the screen do what was asked? Does it fit the system the company already uses? Did anyone approve it?',
        },
        {
          pt: 'Os comentários se perdem em conversas, a versão nova apaga a antiga e, um mês depois, ninguém lembra por que ficou daquele jeito.',
          en: 'Comments get lost in chats, the new version wipes out the old one and, a month later, nobody remembers why it ended up that way.',
        },
      ],
    },
    reason: {
      title: { pt: 'Faltava a parte do meio', en: 'The middle was missing' },
      text: [
        {
          pt: 'Na WebTech Network, primeiro se combina o que fazer e só depois se constrói. Entre a lista de pedidos e o produto pronto, faltava um momento para todo mundo olhar a mesma coisa e dizer “é isso” ou “não é”. Essa parte foi entregue a mim, com prazo.',
          en: 'At WebTech Network, you first agree on what to do and only then build it. Between the list of requests and the finished product, there was no moment for everyone to look at the same thing and say “yes, that” or “no”. That part was given to me, with a deadline.',
        },
        {
          pt: 'Tenho orgulho de até onde ela foi: o que nasceu de um prazo virou algo que me ajuda de verdade.',
          en: 'I am proud of how far it went: what started with a deadline became something that truly helps me.',
        },
      ],
    },
    turn: {
      title: { pt: 'A maquete antes da casa', en: 'The scale model before the house' },
      text: [
        {
          pt: 'A Juno monta uma maquete em que dá para clicar. Mudar uma parede ali sai bem mais barato do que na casa pronta.',
          en: 'Juno builds a scale model you can click through. Moving a wall there is much cheaper than in the finished house.',
        },
        {
          pt: 'E ela tem uma regra: a IA propõe e confere, mas quem aprova é sempre uma pessoa.',
          en: 'And it has one rule: the AI proposes and checks, but the one who approves is always a person.',
        },
      ],
    },
    product: {
      title: { pt: 'Do pedido à tela aprovada', en: 'From request to approved screen' },
      text: [
        {
          pt: 'Tudo acontece em uma conversa, no terminal ou em uma tela no navegador.',
          en: 'It all happens in a conversation, in the terminal or on a screen in the browser.',
        },
      ],
      steps: [
        {
          name: { pt: 'Você conta o que precisa', en: 'Say what you need' },
          text: {
            pt: 'A Juno lê o que já foi pedido e pergunta só o que falta.',
            en: 'Juno reads what has been requested and asks only what is missing.',
          },
        },
        {
          name: { pt: 'Ela monta as telas', en: 'It builds the screens' },
          text: {
            pt: 'Cada versão fica guardada, e o que é só simulação aparece marcado.',
            en: 'Every version is kept, and anything simulated is labelled.',
          },
        },
        {
          name: { pt: 'Ela confere o próprio trabalho', en: 'It checks its own work' },
          text: {
            pt: 'Procura erros e partes esquecidas. Se não consegue ter certeza, avisa.',
            en: 'It looks for mistakes and missing parts. If it cannot be sure, it says so.',
          },
        },
        {
          name: { pt: 'A equipe decide', en: 'The team decides' },
          text: {
            pt: 'As pessoas abrem, comentam, pedem mudanças e aprovam.',
            en: 'People open it, comment, ask for changes and approve.',
          },
        },
      ],
    },
    evolution: {
      title: { pt: 'Quatro semanas de filmagem', en: 'Four weeks of shooting' },
      text: [
        {
          pt: 'O que começou como um assistente no terminal virou um lugar onde a equipe trabalha junta.',
          en: 'What began as an assistant in the terminal became a place where the team works together.',
        },
      ],
      takes: [
        {
          when: { pt: '27/11/2026', en: '27 Nov 2026' },
          text: {
            pt: 'Nasce a Juno, com as primeiras regras.',
            en: 'Juno is born, with its first rules.',
          },
          tech: {
            pt: 'Fundamentos do Core: IDs estáveis, contratos e ciclo de vida.',
            en: 'Core foundations: stable IDs, contracts and life cycle.',
          },
        },
        {
          when: { pt: '28/11', en: '28 Nov' },
          text: {
            pt: 'Ganha um espaço para a equipe ver e comentar ao mesmo tempo.',
            en: 'It gets a space where the team can look and comment at the same time.',
          },
          tech: {
            pt: 'Avaliador com aprovação humana, Workspace em Docker e tempo real com outbox e SSE.',
            en: 'An evaluator with human approval, the Workspace in Docker, and real time with an outbox and SSE.',
          },
        },
        {
          when: { pt: '30/11', en: '30 Nov' },
          text: {
            pt: 'As telas viram as protagonistas, e dá para comparar versões.',
            en: 'The screens take centre stage, and versions can be compared.',
          },
          tech: {
            pt: 'Motor de geração de interfaces, com design system e avaliação visual, e o Studio com comparação de gerações.',
            en: 'The interface generation engine, with a design system and visual evaluation, and the Studio with generation comparison.',
          },
        },
        {
          when: { pt: '7 e 8/12', en: '7–8 Dec' },
          text: {
            pt: 'Ela aprende a perguntar antes de fazer, e a pessoa pode apontar na tela o que quer mudar.',
            en: 'It learns to ask before doing, and people can point at what they want changed on the screen.',
          },
          tech: {
            pt: 'Descoberta como questionário sequencial, seleção de elemento no preview e contas com e-mail por SMTP.',
            en: 'Discovery as a sequential questionnaire, element picking in the preview, and accounts with SMTP email.',
          },
        },
        {
          when: { pt: '10/12', en: '10 Dec' },
          text: {
            pt: 'O visual é refeito e passa a funcionar no celular.',
            en: 'The look is redone, and it now works on a phone.',
          },
          tech: {
            pt: 'Redesign do Workspace em fases, com modo foco, atalhos e menu em gaveta no celular.',
            en: 'The Workspace redesigned in phases, with focus mode, shortcuts and a drawer menu on phones.',
          },
        },
        {
          when: { pt: '23/12', en: '23 Dec' },
          text: {
            pt: 'Instalar fica fácil: um comando, e a conversa explica o resto.',
            en: 'Installing gets easy: one command, and the conversation explains the rest.',
          },
          tech: {
            pt: 'Instalação e atualização com um comando, tela local no navegador e publicação do Workspace com HTTPS e backup diário.',
            en: 'One-command install and update, a local screen in the browser, and Workspace deployment with HTTPS and daily backups.',
          },
        },
      ],
    },
    next: {
      title: { pt: 'A estreia de verdade', en: 'The real premiere' },
      text: [
        {
          pt: 'A Juno já funciona, e eu a uso nos meus projetos pessoais. Falta testar a instalação em Windows e Mac de verdade e colocar o espaço da equipe em um servidor público.',
          en: 'Juno works, and I use it in my personal projects. Still ahead: testing the installation on real Windows and Mac machines and putting the team space on a public server.',
        },
      ],
    },
  },
  sammy: {
    context: {
      title: { pt: 'Programar ficou rápido', en: 'Coding got fast' },
      text: [
        {
          pt: 'Com IA, o que levava dias aparece pronto em uma tarde. Todo mundo quer essa velocidade.',
          en: 'With AI, what used to take days is ready in an afternoon. Everyone wants that speed.',
        },
      ],
    },
    problem: {
      title: { pt: 'Rápido, na direção errada', en: 'Fast, in the wrong direction' },
      text: [
        {
          pt: 'Se ninguém combina antes o que deve ser feito, a IA constrói depressa a coisa errada. E o erro só aparece no fim, quando custa mais caro.',
          en: 'If nobody agrees first on what should be done, AI quickly builds the wrong thing. And the mistake only shows at the end, when it costs the most.',
        },
      ],
    },
    reason: {
      title: { pt: 'Um método que a equipe usasse', en: 'A method the team would use' },
      text: [
        {
          pt: 'Na WebTech Network eu desenvolvo um jeito de trabalhar em que a especificação vem primeiro. Só que um método que depende de todo mundo decorar etapas não dura. Ele precisava andar junto com quem está programando.',
          en: 'At WebTech Network I am developing a way of working where the specification comes first. But a method that relies on everyone memorising steps does not last. It had to walk alongside whoever is coding.',
        },
      ],
    },
    turn: {
      title: { pt: 'Entra o maestro', en: 'Enter the conductor' },
      text: [
        {
          pt: 'O Sammy é como um maestro. Você fala só com ele, e ele chama o especialista certo para cada parte.',
          en: 'Sammy is like a conductor. You talk only to it, and it brings in the right specialist for each part.',
        },
        {
          pt: 'O cuidado muda com o tamanho do desafio: tarefa simples segue um caminho curto, e tarefa arriscada ganha mais etapas.',
          en: 'The care changes with the size of the challenge: a simple task takes a short path, and a risky one gets more steps.',
        },
      ],
    },
    product: {
      title: { pt: 'Uma conversa só', en: 'A single conversation' },
      text: [
        {
          pt: 'Você abre o projeto, digita /hora-de-trabalhar, e ele descobre em que pé as coisas estão.',
          en: 'You open the project, type /hora-de-trabalhar (“time to work”), and it finds out where things stand.',
        },
      ],
      steps: [
        {
          name: { pt: 'Ele entende o projeto', en: 'It gets to know the project' },
          text: {
            pt: 'Olha o que existe e o que está pendente antes de perguntar.',
            en: 'It looks at what exists and what is pending before asking.',
          },
        },
        {
          name: { pt: 'Ele mede o desafio', en: 'It sizes up the challenge' },
          text: {
            pt: 'Quanto maior o risco, mais cuidado.',
            en: 'The greater the risk, the more care it takes.',
          },
        },
        {
          name: { pt: 'Os especialistas trabalham', en: 'The specialists get to work' },
          text: {
            pt: 'Cada um faz a sua parte, e você recebe uma resposta só.',
            en: 'Each one does its part, and you get a single answer.',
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
    },
    evolution: {
      title: { pt: 'Ainda no primeiro ato', en: 'Still in the first act' },
      text: [
        {
          pt: 'O Sammy é novo. O manual já descreve aonde ele quer chegar, e o código ainda está no caminho.',
          en: 'Sammy is new. The manual already describes where it wants to get to, and the code is still on its way.',
        },
      ],
      takes: [
        {
          when: { pt: '26/11/2026', en: '26 Nov 2026' },
          text: {
            pt: 'Sai a primeira versão, com o maestro e os especialistas.',
            en: 'The first version comes out, with the conductor and the specialists.',
          },
          tech: {
            pt: 'Estrutura inicial: agentes, skills, regras, schemas e scripts de validação em Python.',
            en: 'Initial structure: agents, skills, rules, schemas and validation scripts in Python.',
          },
        },
        {
          when: { pt: '1 a 4/12', en: '1–4 Dec' },
          text: {
            pt: 'A dupla com a Juno é ensaiada: o que ela aprova passa a chegar até ele.',
            en: 'The double act with Juno is rehearsed: what she approves now reaches Sammy.',
          },
          tech: {
            pt: 'No repositório da Juno, a entrega ao Sammy é testada de ponta a ponta e passa a levar a fidelidade às referências.',
            en: 'In Juno’s repository, the handoff to Sammy is tested end to end and starts to carry reference fidelity.',
          },
        },
        {
          when: { pt: '15/12', en: '15 Dec' },
          text: {
            pt: 'A apresentação do projeto fica pronta em português e inglês.',
            en: 'The project’s introduction is ready in Portuguese and English.',
          },
          tech: {
            pt: 'README padronizado nos dois idiomas, com o que já existe e o que falta.',
            en: 'A standardised README in both languages, with what exists and what is missing.',
          },
        },
      ],
    },
    next: {
      title: { pt: 'Contracenar com a Juno', en: 'Sharing the stage with Juno' },
      text: [
        {
          pt: 'A ideia é que os dois trabalhem em dupla: a Juno mostra como o produto vai ser, e o Sammy ajuda a construir. Falta o código alcançar tudo o que o manual promete.',
          en: 'The idea is for the two to work as a pair: Juno shows what the product will look like, and Sammy helps build it. The code still has to catch up with everything the manual promises.',
        },
      ],
    },
  },
  ecoshop: {
    context: {
      title: { pt: 'No corredor do mercado', en: 'In the supermarket aisle' },
      text: [
        {
          pt: 'Você quer comprar algo mais sustentável. Pega dois produtos, e os dois têm folhinha verde no rótulo.',
          en: 'You want to buy something more sustainable. You pick up two products, and both have a little green leaf on the label.',
        },
      ],
    },
    problem: {
      title: { pt: 'Dá para acreditar?', en: 'Can you believe it?' },
      text: [
        {
          pt: 'Saber quais selos são confiáveis dá trabalho. E, depois de usar, vem outra dúvida: onde se joga isso fora?',
          en: 'Knowing which seals to trust takes work. And once you have used it, another question comes up: where do you throw this away?',
        },
      ],
    },
    reason: {
      title: {
        pt: 'Começou na faculdade e não acabou lá',
        en: 'It started at university and did not end there',
      },
      text: [
        {
          pt: 'A primeira versão foi um trabalho em equipe na PUC Minas e chegou à final dos melhores trabalhos. Eu podia ter parado ali.',
          en: 'The first version was a team project at PUC Minas and was a finalist among the best projects. I could have stopped there.',
        },
        {
          pt: 'Preferi refazer sozinha, do zero, para aprender o que ainda não sabia.',
          en: 'I chose to rebuild it on my own, from scratch, to learn what I did not know yet.',
        },
      ],
    },
    turn: {
      title: { pt: 'A loja que deixou de ser loja', en: 'The shop that stopped being a shop' },
      text: [
        {
          pt: 'O EcoShop nasceu para vender. No meio do caminho, decidi que ele não precisava de carrinho nem de pagamento: o valor estava em explicar.',
          en: 'EcoShop was born to sell. Along the way, I decided it needed no cart and no payment: the value was in explaining.',
        },
        {
          pt: 'Virou uma vitrine que mostra os selos de cada produto, com uma câmera que reconhece materiais.',
          en: 'It became a showcase that displays each product’s seals, with a camera that recognises materials.',
        },
      ],
    },
    product: {
      title: { pt: 'Uma vitrine que explica', en: 'A showcase that explains' },
      text: [
        {
          pt: 'De um lado, os produtos. Do outro, um scanner para o que você já tem em casa.',
          en: 'On one side, the products. On the other, a scanner for what you already have at home.',
        },
      ],
      steps: [
        {
          name: { pt: 'Procure um produto', en: 'Look for a product' },
          text: {
            pt: 'Veja a marca e as certificações em um lugar só.',
            en: 'See the brand and its certifications in one place.',
          },
        },
        {
          name: { pt: 'Fotografe um material', en: 'Photograph a material' },
          text: {
            pt: 'O scanner tenta dizer do que ele é feito.',
            en: 'The scanner tries to tell you what it is made of.',
          },
        },
        {
          name: { pt: 'Saiba o que fazer', en: 'Know what to do' },
          text: {
            pt: 'Veja o impacto, onde descartar e como reaproveitar.',
            en: 'See its impact, where to dispose of it and how to reuse it.',
          },
        },
      ],
    },
    evolution: {
      title: { pt: 'Três versões da mesma ideia', en: 'Three versions of one idea' },
      text: [
        {
          pt: 'Cada volta ao projeto mostrou algo que a versão anterior escondia.',
          en: 'Each return to the project showed something the previous version was hiding.',
        },
      ],
      takes: [
        {
          when: same('2025'),
          text: {
            pt: 'A versão da faculdade, em equipe, vai para a final.',
            en: 'The university version, made in a team, reaches the final.',
          },
          tech: { pt: 'Primeira versão, em Java.', en: 'First version, in Java.' },
        },
        {
          when: { pt: '25/04/2026', en: '25 Apr 2026' },
          text: { pt: 'Recomeço sozinha.', en: 'I start over on my own.' },
          tech: {
            pt: 'Reescrita em Next.js e TypeScript, com interface e API no mesmo projeto.',
            en: 'Rewrite in Next.js and TypeScript, with interface and API in one project.',
          },
        },
        {
          when: { pt: '11 a 18/05', en: '11–18 May' },
          text: {
            pt: 'O site fica mais rápido, e o scanner é refeito.',
            en: 'The site gets faster, and the scanner is rebuilt.',
          },
          tech: {
            pt: 'Cache em duas camadas com Redis, Docker, Prisma e integração com Azure Custom Vision e Gemini.',
            en: 'A two-layer cache with Redis, Docker, Prisma, and the Azure Custom Vision and Gemini integration.',
          },
        },
        {
          when: { pt: '10/11', en: '10 Nov' },
          text: {
            pt: 'Volto, coloco tudo no papel e decido: não é uma loja.',
            en: 'I come back, write everything down and decide: it is not a shop.',
          },
          tech: {
            pt: 'Entram SDD, specs vivas, ADRs e testes ligados a requisitos. Carrinho e pagamento ficam fora do escopo.',
            en: 'SDD, living specs, ADRs and tests linked to requirements come in. Cart and payment go out of scope.',
          },
        },
        {
          when: { pt: '11/11', en: '11 Nov' },
          text: {
            pt: 'Reforço a segurança e preparo o site para quando algo falhar.',
            en: 'I strengthen security and prepare the site for when something fails.',
          },
          tech: {
            pt: 'Erros tipados, validação de entrada, revogação de sessão e resiliência do Redis.',
            en: 'Typed errors, input validation, session revocation and Redis resilience.',
          },
        },
      ],
    },
    next: {
      title: { pt: 'Voltar a cartaz', en: 'Back on the bill' },
      text: [
        {
          pt: 'Dá para experimentar uma demonstração no navegador. A versão completa ainda está em reforma: preciso corrigir os defeitos que já anotei e testar o scanner com o serviço real.',
          en: 'There is a demo you can try in the browser. The full version is still being reworked: I need to fix the defects I have written down and test the scanner with the real service.',
        },
      ],
    },
  },
  rabisco: {
    context: {
      title: { pt: 'Dois jeitos de desenhar', en: 'Two ways to draw' },
      text: [
        {
          pt: 'Em arte digital dá para pintar, como em uma tela, ou montar formas que continuam nítidas em qualquer tamanho.',
          en: 'In digital art you can paint, as on a canvas, or build shapes that stay sharp at any size.',
        },
      ],
    },
    problem: {
      title: { pt: 'Um desenho, dois aplicativos', en: 'One drawing, two apps' },
      text: [
        {
          pt: 'Quem precisa dos dois costuma pular de um programa para outro, e o desenho perde alguma coisa em cada salto.',
          en: 'People who need both often jump from one program to another, and the drawing loses something with each jump.',
        },
        {
          pt: 'Quem usa esses programas todo dia conhece outros problemas: trabalho perdido, internet obrigatória, telas complicadas demais.',
          en: 'People who use these programs every day know other problems too: lost work, required internet, screens that are far too complicated.',
        },
      ],
    },
    reason: {
      title: { pt: 'Quero os dois no mesmo quadro', en: 'I want both on the same canvas' },
      text: [
        {
          pt: 'O Rabisco nasceu na vida real: pessoas próximas de mim viviam esbarrando nesses problemas. De tanto ouvir, decidi tentar resolver.',
          en: 'Rabisco was born in real life: people close to me kept running into these problems. After hearing it so often, I decided to try to solve them.',
        },
        {
          pt: 'É o projeto mais próximo do meu coração, e aquele em que mais me dediquei. Um produto de verdade, feito no Brasil para competir com os grandes, e que melhora sempre com o que as pessoas me contam.',
          en: 'It is the project closest to my heart, and the one I have put the most effort into. A real product, made in Brazil to compete with the big ones, always improving with what people tell me.',
        },
      ],
    },
    turn: {
      title: { pt: 'Não começar pelo código', en: 'Not starting with the code' },
      text: [
        {
          pt: 'Um aplicativo desse tamanho não perdoa improviso. Então comecei pelo roteiro: o que cada parte faz, por que escolhi assim e o que pode dar errado.',
          en: 'An app this size does not forgive improvising. So I started with the script: what each part does, why I chose it and what could go wrong.',
        },
        {
          pt: 'Só vira código o que estiver escrito, revisado e aprovado.',
          en: 'Only what is written, reviewed and approved turns into code.',
        },
      ],
    },
    product: {
      title: { pt: 'Já dá para baixar', en: 'You can download it' },
      text: [
        {
          pt: 'A versão 1.1 é gratuita, para Windows, macOS e Linux. O que ela já faz:',
          en: 'Version 1.1 is free, for Windows, macOS and Linux. What it already does:',
        },
      ],
      steps: [
        {
          name: { pt: 'Pintar e montar formas', en: 'Paint and build shapes' },
          text: {
            pt: 'Os dois jeitos de desenhar no mesmo quadro, com texto também.',
            en: 'Both ways of drawing on the same canvas, with text too.',
          },
        },
        {
          name: { pt: 'Desenhar sem internet', en: 'Draw offline' },
          text: {
            pt: 'O desenho mora no seu computador, e nem precisa de conta.',
            en: 'The drawing lives on your computer, and you do not even need an account.',
          },
        },
        {
          name: { pt: 'Não perder nada', en: 'Lose nothing' },
          text: {
            pt: 'Cada traço terminado já fica salvo, e dá para desfazer até no outro dia.',
            en: 'Every finished stroke is saved, and you can undo even the next day.',
          },
        },
      ],
    },
    evolution: {
      title: { pt: 'Do papel para a tela', en: 'From paper to screen' },
      text: [
        {
          pt: 'O roteiro avança em fases, e cada uma prepara a próxima.',
          en: 'The script moves in phases, and each one sets up the next.',
        },
      ],
      takes: [
        {
          when: { pt: '25/11/2026', en: '25 Nov 2026' },
          text: {
            pt: 'O estúdio abre, com o plano, as regras e as primeiras decisões.',
            en: 'The studio opens, with the plan, the rules and the first decisions.',
          },
          tech: {
            pt: 'Organização no GitHub com constituição, catálogo de requisitos, ADRs, contratos e verificação automática.',
            en: 'A GitHub organization with a constitution, a requirements catalog, ADRs, contracts and automated checks.',
          },
        },
        {
          when: { pt: 'No mesmo dia', en: 'The same day' },
          text: {
            pt: 'O primeiro teste de risco: forcei 2.000 quedas na hora de salvar, e nenhum arquivo se estragou.',
            en: 'The first stunt: I forced 2,000 crashes while saving, and not one file was damaged.',
          },
          tech: {
            pt: 'Experimento do formato .rbsc sobre SQLite em modo WAL, com relatório.',
            en: 'The .rbsc format experiment on SQLite in WAL mode, with a report.',
          },
        },
        {
          when: { pt: '20 a 22/12', en: '20–22 Dec' },
          text: {
            pt: 'Com o roteiro escrito, começam as filmagens: pincéis, formas, texto e as primeiras telas.',
            en: 'With the script written, shooting begins: brushes, shapes, text and the first screens.',
          },
          tech: {
            pt: '40 especificações escritas. Núcleo em Rust com pincéis, vetores, texto, máscaras, filtros, importação e exportação, e a interface em Flutter.',
            en: '40 specifications written. A Rust core with brushes, vectors, text, masks, filters, import and export, and the Flutter interface.',
          },
        },
        {
          when: { pt: '23 e 24/12', en: '23–24 Dec' },
          text: {
            pt: 'O primeiro traço ao vivo. Fecho o aplicativo à força no meio do desenho, e ele volta.',
            en: 'The first live stroke. I kill the app halfway through a drawing, and it comes back.',
          },
          tech: {
            pt: 'Tela nativa na GPU, pacote para Linux instalado e testado em um Debian 12 limpo, e conta e sincronização no servidor em Java.',
            en: 'A native GPU canvas, a Linux package installed and tested on a clean Debian 12, and accounts and sync on the Java server.',
          },
        },
        {
          when: { pt: '25 e 30/12', en: '25 and 30 Dec' },
          text: {
            pt: 'Estreia. A versão 1.0 sai no Natal, e a 1.1, cinco dias depois.',
            en: 'Opening night. Version 1.0 comes out on Christmas Day, and 1.1 five days later.',
          },
          tech: {
            pt: 'Instaladores para Windows, macOS e Linux, com SHA-256 publicado. A 1.1 traz paletas, edição de pontos, texto em caminho e paleta de comandos.',
            en: 'Installers for Windows, macOS and Linux, with published SHA-256. 1.1 brings palettes, point editing, text on a path and a command palette.',
          },
        },
      ],
    },
    next: {
      title: { pt: 'Luz, câmera, código', en: 'Lights, camera, code' },
      text: [
        {
          pt: 'Agora é testar com mais canetas e computadores, ouvir quem usa e corrigir. Depois vêm a nuvem, o desenho em grupo e as outras telas.',
          en: 'Now it is time to test with more pens and computers, listen to the people using it and fix things. Then come the cloud, drawing together and other screens.',
        },
      ],
    },
  },
  reciclaki: {
    context: {
      title: { pt: 'Belo Horizonte, dia de separar o lixo', en: 'Belo Horizonte, recycling day' },
      text: [
        {
          pt: 'Você lava o pote, separa o papel, junta tudo em uma sacola. A cidade tem pontos para receber esse material.',
          en: 'You rinse the jar, sort the paper and put it all in a bag. The city has points that take this material.',
        },
      ],
    },
    problem: {
      title: { pt: 'E agora, levo para onde?', en: 'So where do I take it?' },
      text: [
        {
          pt: 'É difícil saber onde fica cada ponto e o que ele aceita. Sem resposta fácil, a sacola acaba no lixo comum.',
          en: 'It is hard to know where each point is and what it accepts. Without an easy answer, the bag ends up in the regular trash.',
        },
        {
          pt: 'Fizemos a conta com documentos públicos: em 2020, a coleta seletiva foi menos de 1% do que a cidade recolheu.',
          en: 'We did the sums from public documents: in 2020, recycling was less than 1% of what the city collected.',
        },
      ],
    },
    reason: {
      title: { pt: 'Reciclar também é renda', en: 'Recycling is income too' },
      text: [
        {
          pt: 'O que a prefeitura recolhe de reciclável vai para cooperativas de catadores. Mais material separado do jeito certo significa mais trabalho e renda para essas pessoas.',
          en: 'The recycling the city collects goes to waste pickers’ cooperatives. More material sorted the right way means more work and income for them.',
        },
        {
          pt: 'Era um projeto da PUC Minas, com sete estudantes. Eu liderei a parte técnica, organizei o projeto e programei junto.',
          en: 'It was a PUC Minas project, with seven students. I led the technical side, organised the project and coded along with everyone.',
        },
      ],
    },
    turn: {
      title: { pt: 'Todo mundo no mesmo mapa', en: 'Everyone on the same map' },
      text: [
        {
          pt: 'Em vez de um aplicativo só para o morador, fizemos um lugar para todos: quem descarta, quem cata, quem recolhe e quem cuida da cidade.',
          en: 'Instead of an app just for residents, we made one place for everyone: those who drop off, those who gather, those who collect and those who run the city.',
        },
        {
          pt: 'E descartar certo passou a valer pontos.',
          en: 'And recycling properly started to earn points.',
        },
      ],
    },
    product: {
      title: { pt: 'Do pote lavado à recompensa', en: 'From rinsed jar to reward' },
      text: [
        {
          pt: 'Abra o mapa sem criar conta. Para ganhar pontos, é só se cadastrar.',
          en: 'Open the map without an account. To earn points, just sign up.',
        },
      ],
      steps: [
        {
          name: { pt: 'Ache onde levar', en: 'Find where to take it' },
          text: {
            pt: 'Escolha o material e veja no mapa quem aceita.',
            en: 'Pick the material and see on the map who takes it.',
          },
        },
        {
          name: { pt: 'Entregue e ganhe pontos', en: 'Deliver and earn points' },
          text: {
            pt: 'Quanto mais peso, mais pontos para trocar por recompensas.',
            en: 'The more it weighs, the more points to trade for rewards.',
          },
        },
        {
          name: { pt: 'Avise sobre um problema', en: 'Report a problem' },
          text: {
            pt: 'Viu lixo acumulado? Registre e acompanhe o que acontece.',
            en: 'Seen piled-up waste? Report it and follow what happens.',
          },
        },
        {
          name: { pt: 'Veja o resultado', en: 'See the results' },
          text: {
            pt: 'Os números são públicos, sem expor ninguém.',
            en: 'The figures are public, without exposing anyone.',
          },
        },
      ],
    },
    evolution: {
      title: { pt: 'Um semestre, sete pessoas', en: 'One semester, seven people' },
      text: [
        {
          pt: 'Primeiro a base, para ninguém atrapalhar ninguém. Depois, cada pessoa com a sua parte.',
          en: 'First the foundation, so nobody got in anyone’s way. Then each person took their part.',
        },
      ],
      takes: [
        {
          when: { pt: '16/10/2026', en: '16 Oct 2026' },
          text: {
            pt: 'A base fica pronta para o time inteiro começar.',
            en: 'The foundation is ready for the whole team to start.',
          },
          tech: {
            pt: 'Projeto em Next.js e TypeScript, com modelos, schemas, seed e Playwright.',
            en: 'A Next.js and TypeScript project, with models, schemas, seed data and Playwright.',
          },
        },
        {
          when: { pt: '29/10', en: '29 Oct' },
          text: {
            pt: 'Trocamos o jeito de guardar os dados, com o projeto em andamento.',
            en: 'We change how data is stored, with the project already under way.',
          },
          tech: {
            pt: 'Migração do Mongoose para o RESTHeart.',
            en: 'Migration from Mongoose to RESTHeart.',
          },
        },
        {
          when: { pt: '21 e 22/11', en: '21–22 Nov' },
          text: {
            pt: 'As partes de cada um se encontram, e o visual fica com uma cara só.',
            en: 'Everyone’s parts come together, and the look becomes one.',
          },
          tech: {
            pt: 'Mapa e moderação integrados ao RESTHeart, com componentes, navegação e layout unificados.',
            en: 'Map and moderation integrated with RESTHeart, with unified components, navigation and layout.',
          },
        },
        {
          when: { pt: '29/11', en: '29 Nov' },
          text: {
            pt: 'Pessoas testam, tropeçam em quatro pontos, e nós corrigimos.',
            en: 'People test it, trip over four things, and we fix them.',
          },
          tech: {
            pt: 'Correção dos problemas PROB-01 a PROB-04 do teste de usabilidade.',
            en: 'Fixes for usability test problems PROB-01 to PROB-04.',
          },
        },
        {
          when: { pt: '1 e 2/12', en: '1–2 Dec' },
          text: {
            pt: 'Dá para instalar no celular, e o projeto é entregue.',
            en: 'It can be installed on a phone, and the project is delivered.',
          },
          tech: {
            pt: 'PWA com service worker, casos de teste documentados com evidências e entrega final.',
            en: 'A PWA with a service worker, test cases documented with evidence, and the final delivery.',
          },
        },
      ],
    },
    next: {
      title: { pt: 'Sair da sala de aula', en: 'Leaving the classroom' },
      text: [
        {
          pt: 'O site está no ar, e você pode abrir agora. Os dados ainda são de demonstração: para valer na cidade, faltam parceiros, a ligação com a prefeitura e um jeito de confirmar cada entrega.',
          en: 'The site is live, and you can open it now. The data is still a demonstration: to work for the city, it needs partners, a link with the city government and a way to confirm each delivery.',
        },
      ],
    },
  },
  recolhe: {
    context: {
      title: { pt: 'Fim de feira', en: 'The market is closing' },
      text: [
        {
          pt: 'As barracas começam a fechar, e ainda tem comida boa em cima da mesa. A poucos quilômetros dali, uma cozinha solidária prepara o jantar.',
          en: 'The stalls start to close, and there is still good food on the table. A few kilometres away, a community kitchen is making dinner.',
        },
      ],
    },
    problem: {
      title: { pt: 'Ninguém avisou', en: 'Nobody told them' },
      text: [
        {
          pt: 'Quem tem comida sobrando não sabe quem precisa. Quem precisa não sabe que sobrou. E o relógio corre, porque comida estraga.',
          en: 'Whoever has food left over does not know who needs it. Whoever needs it does not know it is there. And the clock is ticking, because food spoils.',
        },
      ],
    },
    reason: {
      title: { pt: 'Antes de virar lixo', en: 'Before it becomes waste' },
      text: [
        {
          pt: 'Foi um projeto da faculdade, e a frase dele diz tudo: “antes de virar lixo, vira comida na mesa de alguém”. Os dois lados já existiam. Faltava a ponte.',
          en: 'It was a university project, and its motto says it all: “before it becomes waste, it becomes food on someone’s table”. Both sides already existed. The bridge was missing.',
        },
      ],
    },
    turn: {
      title: { pt: 'Um sorteio mais justo', en: 'A fairer draw' },
      text: [
        {
          pt: 'O caminho óbvio era chamar sempre quem está mais perto. Só que assim a mesma instituição ganharia toda vez.',
          en: 'The obvious way was to always call whoever is closest. But then the same institution would win every time.',
        },
        {
          pt: 'Então a ReColhe sorteia: quem está perto tem mais chance, e os outros também têm a sua vez.',
          en: 'So ReColhe holds a draw: the closest have better odds, and the others get their turn too.',
        },
      ],
    },
    product: {
      title: { pt: 'Do aviso ao prato', en: 'From notice to plate' },
      text: [
        {
          pt: 'A ideia é que ninguém precise ficar ligando para saber quem pode buscar.',
          en: 'The idea is that nobody has to phone around to find out who can collect.',
        },
      ],
      steps: [
        {
          name: { pt: 'Avise que sobrou', en: 'Say what is left' },
          text: {
            pt: 'O que é, quanto tem e até quando dá para buscar.',
            en: 'What it is, how much, and until when it can be collected.',
          },
        },
        {
          name: { pt: 'Os convites saem', en: 'The invites go out' },
          text: {
            pt: 'Até três instituições por vez, com duas horas para responder.',
            en: 'Up to three institutions at a time, with two hours to answer.',
          },
        },
        {
          name: { pt: 'Alguém busca', en: 'Someone collects it' },
          text: {
            pt: 'Se uma não puder, a próxima da fila é chamada.',
            en: 'If one cannot make it, the next in line is called.',
          },
        },
        {
          name: { pt: 'Veja o que foi salvo', en: 'See what was saved' },
          text: {
            pt: 'Refeições, água, CO₂ e área de plantio que não foram desperdiçados.',
            en: 'Meals, water, CO₂ and farmland that did not go to waste.',
          },
        },
      ],
    },
    evolution: {
      title: { pt: 'Um curta-metragem', en: 'A short film' },
      text: [
        {
          pt: 'Do primeiro arquivo à versão que roda em qualquer computador, foram duas semanas.',
          en: 'From the first file to a version that runs on any computer, it took two weeks.',
        },
      ],
      takes: [
        {
          when: { pt: '31/07/2026', en: '31 Jul 2026' },
          text: { pt: 'O projeto começa.', en: 'The project starts.' },
          tech: { pt: 'Base criada com Next.js.', en: 'Base created with Next.js.' },
        },
        {
          when: { pt: '12/08', en: '12 Aug' },
          text: {
            pt: 'Sai a primeira versão completa.',
            en: 'The first complete version comes out.',
          },
          tech: {
            pt: 'Versão 1.0, com a fila de convites, o mapa, a previsão e o relatório de impacto.',
            en: 'Version 1.0, with the invite queue, the map, the forecast and the impact report.',
          },
        },
        {
          when: { pt: '14/08', en: '14 Aug' },
          text: {
            pt: 'Corrijo um erro e deixo o projeto fácil de rodar em qualquer computador.',
            en: 'I fix a bug and make the project easy to run on any computer.',
          },
          tech: {
            pt: 'Versão 1.0.1 corrige a migração das tabelas de log, e a 1.1.0 traz Docker para a aplicação e o PostgreSQL.',
            en: 'Version 1.0.1 fixes the log tables migration, and 1.1.0 brings Docker for the app and PostgreSQL.',
          },
        },
      ],
    },
    next: {
      title: { pt: 'Em aberto', en: 'An open ending' },
      text: [
        {
          pt: 'A ReColhe está completa como projeto de faculdade, e o código é público. O passo que faltaria é testar com uma feira e uma cozinha de verdade.',
          en: 'ReColhe is complete as a university project, and the code is public. The missing step would be testing it with a real market and a real kitchen.',
        },
      ],
    },
  },
  sites: {
    context: {
      title: { pt: 'Alguém com o celular na mão', en: 'Someone with a phone in hand' },
      text: [
        {
          pt: 'A pessoa quer uma aula de direção, um horário no salão ou um almoço por perto. Ela procura no celular e quer resolver logo.',
          en: 'They want a driving lesson, a slot at the salon or lunch nearby. They search on their phone and want to sort it out quickly.',
        },
      ],
    },
    problem: {
      title: {
        pt: 'Achar é fácil. Falar é que são elas',
        en: 'Finding is easy. Getting in touch is not',
      },
      text: [
        {
          pt: 'Preço, endereço e horário costumam ficar espalhados. Se dá trabalho, a pessoa desiste e procura outro lugar.',
          en: 'Prices, address and opening hours tend to be scattered. If it takes effort, people give up and look elsewhere.',
        },
      ],
    },
    reason: {
      title: { pt: 'Cada negócio tem uma voz', en: 'Every business has a voice' },
      text: [
        {
          pt: 'Uma instrutora que acalma quem tem medo de dirigir, um salão e um restaurante de comida mineira não podem ter o mesmo site com outra cor. Eu quis fazer páginas que soassem como cada um deles.',
          en: 'An instructor who calms nervous drivers, a salon and a restaurant serving Minas Gerais food cannot share one website in different colours. I wanted to make pages that sounded like each of them.',
        },
      ],
    },
    turn: {
      title: { pt: 'Tudo leva a uma conversa', en: 'Everything leads to a conversation' },
      text: [
        {
          pt: 'Os três têm caras diferentes e o mesmo final: um toque abre o WhatsApp, com a mensagem já escrita.',
          en: 'All three look different and end the same way: one tap opens WhatsApp, with the message already written.',
        },
      ],
    },
    product: {
      title: { pt: 'Três páginas, três personagens', en: 'Three pages, three characters' },
      text: [
        {
          pt: 'Paula Gabriela, instrutora de direção. Studio Portilho, salão de beleza. Prosa Lourdes, restaurante. Todos em Belo Horizonte.',
          en: 'Paula Gabriela, driving instructor. Studio Portilho, beauty salon. Prosa Lourdes, restaurant. All in Belo Horizonte.',
        },
      ],
      steps: [
        {
          name: { pt: 'Abra no celular', en: 'Open it on your phone' },
          text: {
            pt: 'Cada página nasceu para a tela pequena.',
            en: 'Every page was born for the small screen.',
          },
        },
        {
          name: { pt: 'Encontre o que precisa', en: 'Find what you need' },
          text: {
            pt: 'O importante fica à vista. O que ainda falta não é inventado.',
            en: 'What matters is in plain view. What is still missing is not made up.',
          },
        },
        {
          name: { pt: 'Chame no WhatsApp', en: 'Say hello on WhatsApp' },
          text: {
            pt: 'A mensagem já diz o que você quer, como o pacote que escolheu.',
            en: 'The message already says what you want, such as the package you picked.',
          },
        },
      ],
    },
    evolution: {
      title: { pt: 'Trocas de figurino', en: 'Costume changes' },
      text: [
        {
          pt: 'Cada rodada de comentários deixou os três mais parecidos com os donos.',
          en: 'Every round of feedback made all three more like their owners.',
        },
      ],
      takes: [
        {
          when: { pt: '11/12/2026', en: '11 Dec 2026' },
          text: {
            pt: 'O Studio Portilho sai e troca de visual duas vezes no mesmo dia.',
            en: 'Studio Portilho comes out and changes its look twice on the same day.',
          },
          tech: {
            pt: 'Astro 7 e Tailwind 4. A identidade termina em preto, marfim e dourado, com Cormorant e DM Sans.',
            en: 'Astro 7 and Tailwind 4. The identity settles on black, ivory and gold, with Cormorant and DM Sans.',
          },
        },
        {
          when: { pt: '12/12', en: '12 Dec' },
          text: {
            pt: 'O Prosa Lourdes chega, e a versão de celular ganha uma revisão inteira.',
            en: 'Prosa Lourdes arrives, and its phone version gets a full revision.',
          },
          tech: {
            pt: 'Foto na primeira dobra, alvos de toque maiores, filtros roláveis, cardápio e galeria em uma seção.',
            en: 'A photo above the fold, larger touch targets, scrollable filters, menu and gallery in one section.',
          },
        },
        {
          when: { pt: '15/12', en: '15 Dec' },
          text: {
            pt: 'A página da Paula Gabriela completa o trio.',
            en: 'Paula Gabriela’s page completes the trio.',
          },
          tech: {
            pt: 'Pipeline próprio de imagens, dados estruturados para o Google e testes de acessibilidade.',
            en: 'Its own image pipeline, structured data for Google and accessibility tests.',
          },
        },
        {
          when: { pt: '19/12', en: '19 Dec' },
          text: {
            pt: 'Entram as vozes dos alunos dela, em avaliações e vídeos.',
            en: 'Her students’ voices join in, through reviews and videos.',
          },
          tech: {
            pt: 'Avaliações do Google, depoimentos em vídeo e novas fotos.',
            en: 'Google reviews, video testimonials and new photos.',
          },
        },
      ],
    },
    next: {
      title: { pt: 'Em cartaz', en: 'Now showing' },
      text: [
        {
          pt: 'Os sites da Paula Gabriela e do Studio Portilho estão no ar. O do Prosa Lourdes saiu de cartaz.',
          en: 'The Paula Gabriela and Studio Portilho sites are live. The Prosa Lourdes one has closed its run.',
        },
      ],
    },
  },
};
