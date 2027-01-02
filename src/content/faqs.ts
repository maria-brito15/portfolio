import type { Text } from '../lib/i18n';

const x = (pt: string, en: string): Text => ({ pt, en });
const qa = (ask: Text, answer: Text) => ({ ask, answer });

/** What people usually want to know, answered from each project's own code and documents. */
export const faqs: Record<string, { ask: Text; answer: Text }[]> = {
  juno: [
    qa(
      x('Preciso saber programar para usar?', 'Do I need to know how to code to use it?'),
      x(
        'Para comentar e aprovar, não. Para criar as telas, alguém precisa instalar a Juno e usar o Claude Code.',
        'Not to comment and approve. To create the screens, someone has to install Juno and use Claude Code.',
      ),
    ),
    qa(
      x('A Juno entrega o sistema pronto?', 'Does Juno deliver the finished system?'),
      x(
        'Não. Ela entrega um protótipo: telas em que dá para clicar, com dados simulados. O produto de verdade vem depois, sabendo o que construir.',
        'No. It delivers a prototype: screens you can click through, with simulated data. The real product comes later, knowing what to build.',
      ),
    ),
    qa(
      x('A IA pode aprovar uma tela sozinha?', 'Can the AI approve a screen on its own?'),
      x(
        'Não. Ela propõe e confere, mas quem aprova é sempre uma pessoa.',
        'No. It proposes and checks, but a person always approves.',
      ),
    ),
    qa(
      x('Meus arquivos vão para a internet?', 'Do my files go on the internet?'),
      x(
        'Sozinha, a Juno roda no seu computador, sem conta. O espaço da equipe é opcional e fica em um servidor da própria equipe. O Claude Code, que cria as telas, usa os serviços da Anthropic.',
        'On its own, Juno runs on your computer, with no account. The team space is optional and lives on the team’s own server. Claude Code, which creates the screens, uses Anthropic’s services.',
      ),
    ),
    qa(
      x('Posso testar?', 'Can I try it?'),
      x(
        'Ainda não: o código é fechado. O passo a passo acima mostra o caminho principal.',
        'Not yet: the code is private. The walkthrough above shows the main path.',
      ),
    ),
  ],
  sammy: [
    qa(
      x('O Sammy é uma IA nova?', 'Is Sammy a new AI?'),
      x(
        'Não. Ele é um jeito de trabalhar que roda dentro do Claude Code: um agente principal, doze especialistas e as regras que eles seguem.',
        'No. It is a way of working that runs inside Claude Code: one main agent, twelve specialists and the rules they follow.',
      ),
    ),
    qa(
      x('Isso não deixa tudo mais lento?', 'Does that not slow everything down?'),
      x(
        'Tarefa simples segue um caminho curto. Só as arriscadas ganham mais etapas.',
        'A simple task takes a short path. Only the risky ones get more steps.',
      ),
    ),
    qa(
      x('Ele pode publicar meu código sem eu saber?', 'Can it publish my code without telling me?'),
      x(
        'A regra é não publicar nada no GitHub sem a sua autorização.',
        'The rule is that nothing goes to GitHub without your permission.',
      ),
    ),
    qa(
      x('Já está pronto?', 'Is it finished?'),
      x(
        'Não. É uma base inicial: o manual ainda promete mais do que o código faz.',
        'No. It is an early base: the manual still promises more than the code does.',
      ),
    ),
    qa(
      x('O que ele tem a ver com a Juno?', 'How does it relate to Juno?'),
      x(
        'A Juno mostra como o produto vai ficar. O Sammy ajuda a construir. A ideia é que trabalhem em dupla.',
        'Juno shows what the product will look like. Sammy helps build it. The idea is for them to work as a pair.',
      ),
    ),
  ],
  ecoshop: [
    qa(
      x('Dá para comprar no EcoShop?', 'Can I buy things on EcoShop?'),
      x(
        'Não. É uma vitrine: mostra produtos e explica os selos, sem carrinho e sem pagamento.',
        'No. It is a showcase: it displays products and explains their seals, with no cart and no payment.',
      ),
    ),
    qa(
      x(
        'E se o scanner não reconhecer o material?',
        'What if the scanner does not recognise the material?',
      ),
      x(
        'Quando a certeza é baixa, ele pede outra foto em vez de chutar.',
        'When it is not sure enough, it asks for another photo instead of guessing.',
      ),
    ),
    qa(
      x('Já dá para usar de verdade?', 'Can I use it for real yet?'),
      x(
        'Só a demonstração está no ar, e ela roda no seu navegador. Na versão completa, falta corrigir os defeitos que já anotei e testar o scanner com o serviço real.',
        'Only the demo is online, and it runs in your browser. In the full version, I still need to fix the defects I have written down and test the scanner with the real service.',
      ),
    ),
    qa(
      x('Foi feito em equipe?', 'Was it a team project?'),
      x(
        'A primeira versão, sim, na PUC Minas. A atual eu refiz sozinha, do zero.',
        'The first version was, at PUC Minas. I rebuilt the current one on my own, from scratch.',
      ),
    ),
    qa(
      x('Posso ver o código?', 'Can I see the code?'),
      x(
        'Pode, o repositório é público. O link está no começo desta página.',
        'Yes, the repository is public. The link is at the top of this page.',
      ),
    ),
  ],
  rabisco: [
    qa(
      x('Já posso baixar?', 'Can I download it?'),
      x(
        'Sim. A versão 1.1 é gratuita e está em rabiscostudio.netlify.app, para Windows, macOS e Linux.',
        'Yes. Version 1.1 is free and lives at rabiscostudio.netlify.app, for Windows, macOS and Linux.',
      ),
    ),
    qa(
      x('Por que planejar tanto antes de programar?', 'Why plan so much before coding?'),
      x(
        'Porque algumas escolhas são caras de desfazer, como o formato em que o desenho é salvo. Prefiro errar no papel.',
        'Because some choices are expensive to undo, like the format the drawing is saved in. I would rather get it wrong on paper.',
      ),
    ),
    qa(
      x('Funciona sem internet?', 'Does it work offline?'),
      x(
        'Sim, o editor inteiro. Também não precisa de conta.',
        'Yes, the whole editor. It does not need an account either.',
      ),
    ),
    qa(
      x(
        'E se o aplicativo fechar no meio do desenho?',
        'What if the app closes halfway through a drawing?',
      ),
      x(
        'A meta é perder, no máximo, o traço que estava sendo feito. Em um experimento, forcei 2.000 quedas e nenhum arquivo se corrompeu.',
        'The goal is to lose, at most, the stroke in progress. In an experiment, I forced 2,000 crashes and no file was corrupted.',
      ),
    ),
    qa(
      x('O código é aberto?', 'Is it open source?'),
      x(
        'Não. O repositório é privado, e a licença é proprietária.',
        'No. The repository is private, and the licence is proprietary.',
      ),
    ),
  ],
  reciclaki: [
    qa(
      x('Preciso de conta?', 'Do I need an account?'),
      x(
        'Para ver o mapa, não. Para juntar pontos, sim.',
        'Not to see the map. To earn points, yes.',
      ),
    ),
    qa(
      x('As recompensas são de verdade?', 'Are the rewards real?'),
      x(
        'Ainda não. Os dados são de demonstração. Para valer na cidade, faltam parceiros e uma ligação com a prefeitura.',
        'Not yet. The data is a demonstration. To work for the city, it needs partners and a link with the city government.',
      ),
    ),
    qa(
      x('E se alguém inventar uma entrega?', 'What if someone makes up a delivery?'),
      x(
        'Hoje o sistema não tem como saber. É um dos limites que anotamos: alguém precisa conferir no local.',
        'Today the system cannot tell. It is one of the limits we wrote down: someone has to check on site.',
      ),
    ),
    qa(
      x('Quem pode usar?', 'Who is it for?'),
      x(
        'Moradores, catadores e gestores da cidade. Cada um tem as suas telas no mesmo sistema.',
        'Residents, waste pickers and city managers. Each has their own screens in the same system.',
      ),
    ),
    qa(
      x('Qual foi o seu papel?', 'What was your role?'),
      x(
        'Liderei a parte técnica, organizei o projeto e programei junto com outras seis pessoas.',
        'I led the technical side, organised the project and coded along with six other people.',
      ),
    ),
  ],
  recolhe: [
    qa(
      x('Por que não chamar todo mundo de uma vez?', 'Why not call everyone at once?'),
      x(
        'Porque muita gente iria até lá por nada. São até três convites por vez, e a próxima da fila só é chamada se alguém não puder.',
        'Because many would make the trip for nothing. Up to three are invited at a time, and the next in line is only called if someone cannot make it.',
      ),
    ),
    qa(
      x('Quem está mais perto sempre ganha?', 'Does the closest always win?'),
      x(
        'Não. Quem está perto tem mais chance, mas a ordem é sorteada, para as outras também terem vez.',
        'No. Being close improves the odds, but the order is drawn, so the others get their turn too.',
      ),
    ),
    qa(
      x('E se ninguém responder?', 'What if nobody answers?'),
      x(
        'Cada convite vale duas horas. Depois disso, o sistema chama a próxima instituição da fila.',
        'Each invite lasts two hours. After that, the system calls the next institution in line.',
      ),
    ),
    qa(
      x('De onde vêm os números de impacto?', 'Where do the impact figures come from?'),
      x(
        'De uma conta por tipo de alimento. Cada quilo de tomate, por exemplo, conta como 180 litros de água e 0,5 kg de CO₂. São estimativas.',
        'From a sum for each type of food. Each kilo of tomatoes, for example, counts as 180 litres of water and 0.5 kg of CO₂. They are estimates.',
      ),
    ),
    qa(
      x('Alguma feira já usa?', 'Is any market using it?'),
      x(
        'Não. É um projeto acadêmico. O próximo passo seria testar com uma feira e uma cozinha de verdade.',
        'No. It is a university project. The next step would be testing it with a real market and a real kitchen.',
      ),
    ),
  ],
  sites: [
    qa(
      x('São negócios de verdade?', 'Are these real businesses?'),
      x(
        'São, os três em Belo Horizonte. Os sites da Paula Gabriela e do Studio Portilho estão no ar. O do Prosa Lourdes não está mais.',
        'Yes, all three in Belo Horizonte. The Paula Gabriela and Studio Portilho websites are live. The Prosa Lourdes one no longer is.',
      ),
    ),
    qa(
      x('Por que não tem carrinho nem agendamento?', 'Why is there no cart or booking system?'),
      x(
        'Porque o atendimento desses negócios é por conversa. O site responde às dúvidas e entrega a pessoa no WhatsApp. No restaurante, os pedidos vão pelo iFood.',
        'Because these businesses deal with people by chatting. The website answers the questions and hands the person over on WhatsApp. For the restaurant, orders go through iFood.',
      ),
    ),
    qa(
      x('Funciona em celular simples?', 'Does it work on a basic phone?'),
      x(
        'Esse foi o ponto de partida: páginas leves, feitas primeiro para a tela pequena. O conteúdo aparece até sem JavaScript.',
        'That was the starting point: light pages, made for the small screen first. The content shows up even without JavaScript.',
      ),
    ),
    qa(
      x('Está tudo pronto?', 'Is everything finished?'),
      x(
        'Dois deles, sim. O site do restaurante saiu do ar ainda esperando as fotos finais.',
        'Two of them are. The restaurant’s website went offline while still waiting for its final photos.',
      ),
    ),
    qa(
      x('Você faz um para o meu negócio?', 'Can you make one for my business?'),
      x(
        'Faço. Na página inicial tem uma parte sobre isso, e dá para me escrever por lá.',
        'Yes. The home page has a section about it, and you can write to me there.',
      ),
    ),
  ],
};
