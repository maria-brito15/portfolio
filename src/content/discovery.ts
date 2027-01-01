import type { Text } from '../lib/i18n';

/** Where an answer stands today. */
export type State = 'works' | 'coded' | 'rule' | 'next';
export interface Edge {
  pain: Text;
  /** A public report of the pain. Without one, it comes from the project's own documents. */
  source?: { label: Text; href: string };
  answer: Text;
  state: State;
}
export interface Discovery {
  intro: Text;
  who: { name: Text; needs: Text }[];
  /** Products and texts it learned from, as recorded in the project's documents. */
  inspirations?: { name: string; href?: string; took: Text }[];
  focus: Text;
  edges: Edge[];
  /** Where the pains come from, said out loud. */
  note?: Text;
}

const x = (pt: string, en: string): Text => ({ pt, en });

/**
 * Who each product is for, what it learned from others and what it does differently. Taken from
 * each project's documents in December 2026; links lead to public pages, read that same month.
 */
export const discovery: Record<string, Discovery> = {
  rabisco: {
    intro: x(
      'Quem desenha todo dia nos grandes aplicativos sabe exatamente onde eles falham. O Rabisco nasce dessas queixas: cada uma vira algo que ele precisa resolver.',
      'People who draw every day in the big apps know exactly where they fail. Rabisco is born from those complaints: each one becomes something it has to solve.',
    ),
    who: [
      {
        name: x('Quem ilustra', 'Illustrators'),
        needs: x(
          'Pinta em um aplicativo no tablet, termina em outro no computador e perde o fio no caminho.',
          'They paint in one app on the tablet, finish in another on the computer, and lose the thread along the way.',
        ),
      },
      {
        name: x('Quem faz design', 'Designers'),
        needs: x(
          'Trabalha com formas e letras precisas, e sente falta de um pincel de verdade ali do lado.',
          'They work with precise shapes and type, and miss having a real brush right there.',
        ),
      },
      {
        name: x('Quem está começando', 'Beginners'),
        needs: x(
          'Tem um computador simples, e as ferramentas profissionais parecem caras e complicadas.',
          'They have a basic computer, and professional tools look expensive and complicated.',
        ),
      },
    ],
    inspirations: [
      { name: 'Procreate', took: x('a sensação de desenhar com a caneta', 'the feel of the pen') },
      { name: 'Krita', took: x('pintura e camadas', 'painting and layers') },
      { name: 'Illustrator', took: x('precisão nas formas e no texto', 'precise shapes and type') },
      {
        name: 'Affinity Designer',
        took: x('pixels e formas trabalhando juntos', 'pixels and shapes working together'),
      },
      { name: 'Figma', took: x('criar com outras pessoas', 'creating with other people') },
    ],
    focus: x(
      'É para competir com eles, não para copiar nenhum. A ideia é simples por padrão e poderoso por escolha.',
      'It is meant to compete with them, not to copy any of them. Simple by default, powerful by choice.',
    ),
    edges: [
      {
        pain: x(
          '“Fechou sozinho e perdi horas de trabalho.”',
          '“It closed by itself and I lost hours of work.”',
        ),
        source: {
          label: x('Relato na comunidade da Adobe', 'Report in the Adobe community'),
          href: 'https://community.adobe.com/questions-712/please-help-ps-crashed-and-did-not-autosave-hours-of-work-1174397',
        },
        answer: x(
          'Cada traço terminado já está salvo, sem botão. No teste, encerrei o aplicativo à força, e o desenho voltou.',
          'Every finished stroke is already saved, with no button. In testing, I killed the app by force, and the drawing came back.',
        ),
        state: 'works',
      },
      {
        pain: x(
          '“Paguei pelo programa e ainda preciso de internet?”',
          '“I paid for the program and I still need the internet?”',
        ),
        source: {
          label: x('Queixas de quem usa o Clip Studio', 'Complaints from Clip Studio users'),
          href: 'https://piunikaweb.com/blog/clip-studio-paint-perpetual-license-users-demand-offline-access',
        },
        answer: x(
          'O editor funciona inteiro sem internet e sem conta. A nuvem vem depois, como um extra.',
          'The whole editor works with no internet and no account. The cloud comes later, as an extra.',
        ),
        state: 'works',
      },
      {
        pain: x(
          '“Vão usar o meu desenho para treinar uma IA?”',
          '“Will they use my drawing to train an AI?”',
        ),
        source: {
          label: x(
            'A revolta com os termos da Adobe, que diz não treinar com esses arquivos',
            'The backlash over Adobe’s terms; Adobe says it does not train on those files',
          ),
          href: 'https://news.bloomberglaw.com/ip-law/adobe-responds-to-ai-fears-with-plans-for-updated-legal-terms',
        },
        answer: x(
          'Não. Está escrito e aprovado como requisito do produto, não só como promessa.',
          'No. It is written down and approved as a product requirement, not just a promise.',
        ),
        state: 'rule',
      },
      {
        pain: x(
          '“O aparelho decide quantas camadas eu posso ter.”',
          '“My device decides how many layers I can have.”',
        ),
        source: {
          label: x('Como o Procreate explica o limite', 'How Procreate explains the limit'),
          href: 'https://help.procreate.com/articles/YB7CjQ-maximum-layer-limit',
        },
        answer: x(
          'Quando o computador não dá conta, o Rabisco alivia só a prévia na tela e explica o que fez. O arquivo e a imagem exportada continuam iguais.',
          'When the computer cannot keep up, Rabisco lightens only the preview on screen and explains what it did. The file and the exported image stay the same.',
        ),
        state: 'works',
      },
      {
        pain: x(
          '“Pinto em um, faço o título em outro.”',
          '“I paint in one, do the title in another.”',
        ),
        answer: x(
          'Pintura, formas e texto no mesmo documento, e tudo continua editável.',
          'Painting, shapes and text in one document, and all of it stays editable.',
        ),
        state: 'works',
      },
      {
        pain: x(
          '“Reabri o arquivo e o desfazer sumiu.”',
          '“I reopened the file and undo was gone.”',
        ),
        answer: x(
          'O histórico mora dentro do arquivo. Dá para fechar, voltar no outro dia e continuar desfazendo.',
          'The history lives inside the file. You can close it, come back the next day and keep undoing.',
        ),
        state: 'works',
      },
      {
        pain: x(
          '“Importei o desenho e ele veio diferente.”',
          '“I imported the drawing and it came out different.”',
        ),
        answer: x(
          'Um relatório conta o que foi preservado, o que foi aproximado e o que ficou de fora.',
          'A report tells you what was preserved, what was approximated and what was left out.',
        ),
        state: 'works',
      },
      {
        pain: x('“É botão demais para quem começa.”', '“Too many buttons for a beginner.”'),
        answer: x(
          'Três modos, do simples ao profissional. Eles arrumam a tela, mas nunca trancam uma função.',
          'Three modes, from simple to professional. They tidy the screen, but never lock a feature away.',
        ),
        state: 'works',
      },
    ],
    note: x(
      'As frases resumem as queixas, não são citações. As que têm link vêm de páginas públicas; as outras, da visão do produto.',
      'The phrases sum up the complaints; they are not quotes. The ones with a link come from public pages, the others from the product vision.',
    ),
  },
  juno: {
    intro: x(
      'Fazer uma tela com IA ficou fácil. Difícil é saber se é a tela certa, quem decidiu cada coisa e se ela combina com o sistema que já existe.',
      'Making a screen with AI became easy. The hard part is knowing whether it is the right screen, who decided what, and whether it fits the system that already exists.',
    ),
    who: [
      {
        name: x('Quem decide o produto', 'Whoever decides the product'),
        needs: x(
          'Quer conferir se a tela faz o que foi combinado.',
          'Wants to check that the screen does what was agreed.',
        ),
      },
      {
        name: x('Quem desenha', 'Designers'),
        needs: x(
          'Quer comentar em cima da tela e comparar versões.',
          'Want to comment on the screen itself and compare versions.',
        ),
      },
      {
        name: x('Quem é cliente', 'Clients'),
        needs: x(
          'Quer abrir e testar, sem instalar nada.',
          'Want to open it and try it, with nothing to install.',
        ),
      },
      {
        name: x('Quem programa', 'Developers'),
        needs: x(
          'Quer receber o contexto junto, e não só uma imagem.',
          'Want the context along with it, not just a picture.',
        ),
      },
    ],
    inspirations: [
      {
        name: 'v0',
        href: 'https://v0.app',
        took: x('pedir em conversa e receber um aplicativo', 'asking in a chat and getting an app'),
      },
      {
        name: 'Figma Make',
        href: 'https://www.figma.com/make/',
        took: x('ver e ajustar o resultado na hora', 'seeing and adjusting the result on the spot'),
      },
    ],
    focus: x(
      'O v0 e o Figma Make são bons em transformar um pedido em tela. A Juno começa antes e vai além: parte do que foi aprovado e precisa mostrar que a tela respeita isso.',
      'v0 and Figma Make are good at turning a request into a screen. Juno starts earlier and goes further: it starts from what was approved and has to show that the screen respects it.',
    ),
    edges: [
      {
        pain: x(
          'A tela é bonita, mas não é a que foi pedida.',
          'It looks good, but it is not what was asked for.',
        ),
        answer: x(
          'Ela parte de um documento com o que foi combinado, e cada parte da tela aponta para o pedido de onde veio.',
          'It starts from a document of what was agreed, and each part of the screen points to the request it came from.',
        ),
        state: 'works',
      },
      {
        pain: x(
          'Parece o sistema da empresa, mas não é igual.',
          'It resembles the company’s system, but it does not match.',
        ),
        answer: x(
          'O sistema que já existe manda. Se a tela inventa uma cor ou um botão, a conferência reprova.',
          'The existing system rules. If the screen invents a colour or a button, the check fails it.',
        ),
        state: 'works',
      },
      {
        pain: x('Os comentários se perdem em conversas.', 'Comments get lost in chats.'),
        answer: x(
          'Cada comentário fica preso ao lugar da tela de que fala, e vira uma decisão registrada.',
          'Each comment stays pinned to the spot it talks about, and becomes a recorded decision.',
        ),
        state: 'works',
      },
      {
        pain: x('A versão nova apaga a anterior.', 'The new version wipes the old one.'),
        answer: x(
          'Toda versão fica guardada, e quem aprova é sempre uma pessoa.',
          'Every version is kept, and it is always a person who approves.',
        ),
        state: 'works',
      },
    ],
  },
  ecoshop: {
    intro: x(
      'Quem quer comprar melhor precisa procurar em vários lugares e ainda adivinhar quem fala a verdade. O EcoShop quer ser um lugar só para encontrar produtos sustentáveis e certificados.',
      'People who want to buy better have to look in many places and still guess who is telling the truth. EcoShop wants to be the one place to find sustainable, certified products.',
    ),
    who: [
      {
        name: x('Quem quer comprar melhor', 'People who want to buy better'),
        needs: x(
          'Precisa achar o produto e entender os selos dele.',
          'Need to find the product and understand its seals.',
        ),
      },
      {
        name: x('Quem vai jogar algo fora', 'People about to throw something away'),
        needs: x(
          'Precisa saber do que é feito e onde descartar.',
          'Need to know what it is made of and where it goes.',
        ),
      },
      {
        name: x('Marcas sustentáveis', 'Sustainable brands'),
        needs: x(
          'Precisam ser encontradas por quem procura por elas.',
          'Need to be found by the people looking for them.',
        ),
      },
    ],
    focus: x(
      'Não é uma loja. Tirei carrinho, pagamento e entrega de propósito: o valor está em reunir e explicar.',
      'It is not a shop. I left out the cart, payment and delivery on purpose: the value is in gathering and explaining.',
    ),
    edges: [
      {
        pain: x('Cada produto está em um canto.', 'Every product is somewhere else.'),
        answer: x(
          'Um catálogo só, com a marca, a categoria e as certificações de cada produto.',
          'A single catalog, with each product’s brand, category and certifications.',
        ),
        state: 'works',
      },
      {
        pain: x('Todo rótulo se diz verde.', 'Every label claims to be green.'),
        answer: x(
          'O produto mostra os selos que tem, e uma página explica o assunto.',
          'The product shows the seals it has, and a page explains the subject.',
        ),
        state: 'works',
      },
      {
        pain: x('Usei. E agora, onde jogo?', 'I used it. Now where does it go?'),
        answer: x(
          'Uma foto basta: o scanner tenta reconhecer o material e explica como descartar.',
          'A photo is enough: the scanner tries to recognise the material and explains how to dispose of it.',
        ),
        state: 'works',
      },
      {
        pain: x('De onde vêm os números de impacto?', 'Where do the impact figures come from?'),
        answer: x(
          'Hoje eles são ilustrativos. O próximo passo é trocar por fontes de verdade e definir como cada marca cuida dos seus produtos.',
          'Today they are illustrative. The next step is to use real sources and decide how each brand looks after its products.',
        ),
        state: 'next',
      },
    ],
  },
  sammy: {
    intro: x(
      'A IA programa rápido, e isso é parte do problema: ela começa antes de alguém combinar o que é para fazer. O Sammy coloca as perguntas antes do código.',
      'AI codes fast, and that is part of the problem: it starts before anyone has agreed on what to do. Sammy puts the questions before the code.',
    ),
    who: [
      {
        name: x('Quem programa com IA', 'People who code with AI'),
        needs: x(
          'Quer velocidade sem perder o controle do que foi decidido.',
          'Want speed without losing track of what was decided.',
        ),
      },
      {
        name: x('Quem herda um projeto', 'People who inherit a project'),
        needs: x(
          'Precisa entender o que já existe antes de mexer.',
          'Need to understand what is there before touching it.',
        ),
      },
    ],
    inspirations: [
      {
        name: 'Spec-Driven Development, de Felipe Fontoura',
        took: x('escrever e aprovar antes de programar', 'writing and approving before coding'),
      },
      {
        name: 'AgileSpec',
        href: 'https://github.com/mtov/AgileSpec',
        took: x(
          'devolver aos documentos o que se aprendeu fazendo',
          'feeding what was learned back into the documents',
        ),
      },
    ],
    focus: x(
      'A diferença está na medida: o tamanho do processo muda com o tamanho do trabalho, e a decisão final é sempre de uma pessoa.',
      'The difference is proportion: the size of the process changes with the size of the work, and the final decision always belongs to a person.',
    ),
    edges: [
      {
        pain: x('A IA construiu bem a coisa errada.', 'The AI built the wrong thing, well.'),
        answer: x(
          'Primeiro vem o que precisa ser feito, por escrito. Só depois de aprovado vira tarefa.',
          'First comes what has to be done, in writing. Only once approved does it become a task.',
        ),
        state: 'works',
      },
      {
        pain: x(
          'Muita cerimônia para uma mudança pequena.',
          'Too much ceremony for a small change.',
        ),
        answer: x(
          'Uma triagem dá nota para o risco e a complexidade, e escolhe quanto processo usar.',
          'A triage scores risk and complexity, and picks how much process to use.',
        ),
        state: 'works',
      },
      {
        pain: x(
          'O que se aprendeu some quando a tarefa acaba.',
          'What was learned vanishes when the task ends.',
        ),
        answer: x(
          'No fim de cada entrega, um agente leva as decisões que ficam de volta para os documentos.',
          'At the end of each delivery, an agent takes the decisions that last back into the documents.',
        ),
        state: 'works',
      },
      {
        pain: x(
          'E se a IA mexer onde não devia?',
          'What if the AI touches something it should not?',
        ),
        answer: x(
          'O que altera dados no GitHub vem desligado. Só funciona se uma pessoa autorizar.',
          'Anything that changes data on GitHub comes switched off. It only works if a person allows it.',
        ),
        state: 'works',
      },
    ],
  },
};
