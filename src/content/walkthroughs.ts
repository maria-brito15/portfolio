import type { Text } from '../lib/i18n';

export type Block =
  | { kind: 'user' | 'app' | 'done'; text: Text }
  | { kind: 'options'; items: Text[]; pick: number }
  | { kind: 'card'; title: Text; text: Text; tag?: Text };
export interface Step {
  /** What the person is doing, in plain words. */
  tell: Text;
  blocks: Block[];
  /** The button that leads to the next step. The last step has none. */
  action?: Text;
}
export interface Walkthrough {
  /** Whose shoes the visitor steps into. */
  role: Text;
  /** Rabisco has no product yet: its walkthrough shows the plan. */
  planned?: boolean;
  steps: Step[];
}

const x = (pt: string, en: string): Text => ({ pt, en });
const user = (pt: string, en: string): Block => ({ kind: 'user', text: x(pt, en) });
const app = (pt: string, en: string): Block => ({ kind: 'app', text: x(pt, en) });
const done = (pt: string, en: string): Block => ({ kind: 'done', text: x(pt, en) });
const card = (title: Text, text: Text, tag?: Text): Block => ({ kind: 'card', title, text, tag });
const options = (pick: number, ...items: Text[]): Block => ({ kind: 'options', items, pick });

/**
 * One best-case visit to each system. The paths, rules and sums are the real ones;
 * the people, requests and quantities are examples, and the page says so.
 */
export const walkthroughs: Record<string, Walkthrough> = {
  juno: {
    role: x('Você precisa de uma tela nova no trabalho.', 'You need a new screen at work.'),
    steps: [
      {
        tell: x(
          'Você conta o que precisa, do seu jeito.',
          'You say what you need, in your own words.',
        ),
        blocks: [
          app('O que vamos fazer hoje?', 'What are we making today?'),
          user('Uma tela para reservar salas de reunião.', 'A screen to book meeting rooms.'),
        ],
        action: x('Enviar o pedido', 'Send the request'),
      },
      {
        tell: x('A Juno pergunta só o que faltou.', 'Juno asks only what is missing.'),
        blocks: [
          app('Quem vai usar essa tela?', 'Who is going to use this screen?'),
          options(0, x('Só a equipe', 'Just the team'), x('Clientes', 'Customers')),
        ],
        action: x('Responder', 'Answer'),
      },
      {
        tell: x(
          'A primeira versão fica pronta, e dá para clicar nela.',
          'The first version is ready, and you can click through it.',
        ),
        blocks: [
          card(
            x('Reserva de salas', 'Room booking'),
            x(
              'Lista de salas, calendário e botão de reservar.',
              'A list of rooms, a calendar and a button to book.',
            ),
            x('Versão 1', 'Version 1'),
          ),
          user(
            'Falta mostrar quantas pessoas cabem em cada sala.',
            'It should say how many people fit in each room.',
          ),
        ],
        action: x('Pedir a mudança', 'Ask for the change'),
      },
      {
        tell: x(
          'A versão nova não apaga a antiga. Você compara as duas.',
          'The new version does not erase the old one. You compare the two.',
        ),
        blocks: [
          card(
            x('Reserva de salas', 'Room booking'),
            x('Agora com a capacidade de cada sala.', 'Now with the capacity of each room.'),
            x('Versão 2', 'Version 2'),
          ),
          app(
            'Conferi o que foi pedido. A decisão é sua.',
            'I checked it against the request. The decision is yours.',
          ),
        ],
        action: x('Aprovar a versão 2', 'Approve version 2'),
      },
      {
        tell: x('Pronto. Quem aprovou foi uma pessoa.', 'That is it. A person approved it.'),
        blocks: [
          done('Versão 2 aprovada por você', 'Version 2 approved by you'),
          app(
            'Agora dá para construir o produto sabendo o que ele precisa ser.',
            'Now the product can be built, knowing what it needs to be.',
          ),
        ],
      },
    ],
  },
  sammy: {
    role: x('Você programa e tem uma tarefa pela frente.', 'You write code and have a task ahead.'),
    steps: [
      {
        tell: x('Você abre o projeto e chama o Sammy.', 'You open the project and call Sammy.'),
        blocks: [user('/hora-de-trabalhar', '/hora-de-trabalhar')],
        action: x('Chamar', 'Call'),
      },
      {
        tell: x(
          'Antes de perguntar, ele olha o que já existe.',
          'Before asking, it looks at what is already there.',
        ),
        blocks: [
          app(
            'Li o projeto e o que está pendente. Por onde começamos?',
            'I read the project and what is pending. Where do we start?',
          ),
          user(
            'Avisar o cliente por e-mail quando o pedido atrasar.',
            'Email the customer when an order is late.',
          ),
        ],
        action: x('Enviar a tarefa', 'Send the task'),
      },
      {
        tell: x(
          'Ele mede o risco para saber quanto cuidado ter.',
          'It sizes up the risk to know how much care to take.',
        ),
        blocks: [
          app('Quanto cuidado esta tarefa pede?', 'How much care does this task need?'),
          options(1, x('Leve', 'Light'), x('Padrão', 'Standard'), x('Rigoroso', 'Strict')),
          card(
            x('Plano', 'Plan'),
            x(
              'O que muda, o que não pode mudar e como vamos saber que funcionou.',
              'What changes, what must not change and how we will know it worked.',
            ),
          ),
        ],
        action: x('Aprovar o plano', 'Approve the plan'),
      },
      {
        tell: x('Cada especialista faz a sua parte.', 'Each specialist does its part.'),
        blocks: [
          card(
            x('Analista de requisitos', 'Requirements analyst'),
            x('Escreve o que precisa acontecer.', 'Writes down what has to happen.'),
          ),
          card(x('Implementador', 'Implementer'), x('Programa e testa.', 'Codes and tests.')),
          card(
            x('Revisor', 'Reviewer'),
            x('Confere se saiu como combinado.', 'Checks it came out as agreed.'),
          ),
        ],
        action: x('Ver o resultado', 'See the result'),
      },
      {
        tell: x(
          'Você recebe uma resposta só, e decide.',
          'You get a single answer, and you decide.',
        ),
        blocks: [
          done('Tarefa pronta e revisada', 'Task done and reviewed'),
          app(
            'Só publico no GitHub se você autorizar.',
            'I only publish to GitHub if you allow it.',
          ),
        ],
      },
    ],
  },
  ecoshop: {
    role: x('Você tem uma garrafa vazia na mão.', 'You are holding an empty bottle.'),
    steps: [
      {
        tell: x('Você abre o EcoScan e tira uma foto.', 'You open EcoScan and take a photo.'),
        blocks: [
          card(
            x('EcoScan', 'EcoScan'),
            x('Aponte a câmera para o material.', 'Point the camera at the material.'),
          ),
        ],
        action: x('Tirar a foto', 'Take the photo'),
      },
      {
        tell: x(
          'Ele diz o que é, e quanta certeza tem.',
          'It says what it is, and how sure it is.',
        ),
        blocks: [
          card(
            x('Plástico', 'Plastic'),
            x(
              'Certeza alta. Se fosse baixa, ele pediria outra foto.',
              'High confidence. If it were low, it would ask for another photo.',
            ),
            x('Reconhecido', 'Recognised'),
          ),
        ],
        action: x('Ver o que fazer', 'See what to do'),
      },
      {
        tell: x('Você descobre o destino certo.', 'You find out where it should go.'),
        blocks: [
          card(
            x('Onde descartar', 'Where to dispose'),
            x('Na coleta seletiva, limpo e seco.', 'With the recycling, clean and dry.'),
          ),
          card(
            x('Dica', 'Tip'),
            x('Garrafas também podem ser reutilizadas.', 'Bottles can be reused, too.'),
          ),
        ],
        action: x('Procurar um produto', 'Look for a product'),
      },
      {
        tell: x(
          'Na vitrine, você filtra pelo que importa.',
          'In the showcase, you filter by what matters.',
        ),
        blocks: [
          options(
            1,
            x('Alimentos orgânicos', 'Organic food'),
            x('Cosméticos naturais', 'Natural cosmetics'),
            x('Casa e decoração', 'Home and decor'),
          ),
          card(
            x('Selo Cruelty Free', 'Cruelty Free seal'),
            x('O produto não foi testado em animais.', 'The product was not tested on animals.'),
          ),
        ],
        action: x('Entendi o selo', 'I get the seal'),
      },
      {
        tell: x(
          'Sem carrinho e sem pagamento: a ideia é entender.',
          'No cart and no payment: the point is to understand.',
        ),
        blocks: [
          done(
            'Você sabe o que comprar e onde descartar',
            'You know what to buy and where to dispose of it',
          ),
        ],
      },
    ],
  },
  rabisco: {
    role: x('Você quer ilustrar um cartaz.', 'You want to illustrate a poster.'),
    planned: true,
    steps: [
      {
        tell: x(
          'Você abre o aplicativo no computador, sem internet.',
          'You open the app on your computer, with no internet.',
        ),
        blocks: [
          card(
            x('Desenho novo', 'New drawing'),
            x('Fica guardado primeiro no seu computador.', 'Kept on your own computer first.'),
          ),
        ],
        action: x('Criar o desenho', 'Create the drawing'),
      },
      {
        tell: x('Você pinta o fundo com um pincel.', 'You paint the background with a brush.'),
        blocks: [
          options(0, x('Pincel', 'Brush'), x('Formas', 'Shapes')),
          card(
            x('Fundo', 'Background'),
            x('Pintura, com a textura do pincel.', 'Paint, with the texture of the brush.'),
          ),
        ],
        action: x('Trocar para formas', 'Switch to shapes'),
      },
      {
        tell: x(
          'No mesmo quadro, desenha o título com formas.',
          'On the same canvas, you draw the title with shapes.',
        ),
        blocks: [
          options(1, x('Pincel', 'Brush'), x('Formas', 'Shapes')),
          card(
            x('Título', 'Title'),
            x(
              'Formas que continuam nítidas em qualquer tamanho.',
              'Shapes that stay sharp at any size.',
            ),
          ),
        ],
        action: x('Continuar desenhando', 'Keep drawing'),
      },
      {
        tell: x('Acaba a luz. E agora?', 'The power goes out. Now what?'),
        blocks: [
          app('Recuperei o seu desenho.', 'I recovered your drawing.'),
          card(
            x('O que se perde', 'What is lost'),
            x('No máximo, o traço que estava sendo feito.', 'At most, the stroke you were making.'),
          ),
        ],
        action: x('Exportar o cartaz', 'Export the poster'),
      },
      {
        tell: x('Um desenho só, em um aplicativo só.', 'One drawing, in one app.'),
        blocks: [done('Cartaz pronto', 'Poster ready')],
      },
    ],
  },
  reciclaki: {
    role: x('Você juntou 8 kg de papelão em casa.', 'You have 8 kg of cardboard at home.'),
    steps: [
      {
        tell: x('Você abre o mapa, sem criar conta.', 'You open the map, without an account.'),
        blocks: [
          app('O que você quer entregar?', 'What do you want to drop off?'),
          options(
            0,
            x('Papel e papelão', 'Paper and cardboard'),
            x('Vidro', 'Glass'),
            x('Metal', 'Metal'),
          ),
        ],
        action: x('Ver no mapa', 'See the map'),
      },
      {
        tell: x('O mapa mostra quem aceita.', 'The map shows who takes it.'),
        blocks: [
          card(
            x('Ecoponto do Aglomerado da Serra', 'Aglomerado da Serra drop-off point'),
            x(
              'Aceita papel e papelão, secos e sem gordura.',
              'Takes paper and cardboard, dry and free of grease.',
            ),
          ),
        ],
        action: x('Levar até lá', 'Take it there'),
      },
      {
        tell: x(
          'Na entrega, você registra o peso na sua conta.',
          'When you drop it off, you log the weight in your account.',
        ),
        blocks: [
          card(
            x('8 kg de papelão', '8 kg of cardboard'),
            x('2 pontos por quilo', '2 points per kilo'),
            x('+16 pontos', '+16 points'),
          ),
        ],
        action: x('Ver as recompensas', 'See the rewards'),
      },
      {
        tell: x('Os pontos já valem uma recompensa.', 'The points are enough for a reward.'),
        blocks: [
          card(
            x('Uma passagem de ônibus', 'One bus fare'),
            x('Você tem 16 pontos e ela custa 15.', 'You have 16 points and it costs 15.'),
            x('15 pontos', '15 points'),
          ),
        ],
        action: x('Trocar os pontos', 'Trade the points'),
      },
      {
        tell: x(
          'Você mostra o código, e um gestor valida.',
          'You show the code, and a manager validates it.',
        ),
        blocks: [
          done('Código RES-2026-00031', 'Code RES-2026-00031'),
          app('Sobrou 1 ponto para a próxima.', 'You have 1 point left for next time.'),
        ],
      },
    ],
  },
  recolhe: {
    role: x(
      'Sua banca na feira fechou e sobraram tomates.',
      'Your market stall has closed and there are tomatoes left.',
    ),
    steps: [
      {
        tell: x('Você diz o que sobrou.', 'You say what is left.'),
        blocks: [
          card(
            x('20 kg de tomate', '20 kg of tomatoes'),
            x('Para buscar hoje, até as 18h.', 'To be collected today, by 6 pm.'),
          ),
        ],
        action: x('Avisar as instituições', 'Tell the institutions'),
      },
      {
        tell: x(
          'Até três instituições próximas recebem o convite.',
          'Up to three nearby institutions get the invite.',
        ),
        blocks: [
          card(
            x('Cozinha comunitária', 'Community kitchen'),
            x('A 2 km', '2 km away'),
            x('Convidada', 'Invited'),
          ),
          card(x('Creche', 'Nursery'), x('A 3 km', '3 km away'), x('Convidada', 'Invited')),
          card(x('Abrigo', 'Shelter'), x('A 5 km', '5 km away'), x('Convidado', 'Invited')),
        ],
        action: x('Esperar a resposta', 'Wait for an answer'),
      },
      {
        tell: x(
          'Elas têm duas horas para responder. Uma aceita logo.',
          'They have two hours to answer. One says yes right away.',
        ),
        blocks: [
          app(
            'A cozinha comunitária confirmou e já tem a rota.',
            'The community kitchen confirmed and has the route.',
          ),
        ],
        action: x('Entregar os tomates', 'Hand over the tomatoes'),
      },
      {
        tell: x(
          'Alguém busca, e a coleta é marcada como feita.',
          'Someone collects it, and the pickup is marked as done.',
        ),
        blocks: [done('Coletado', 'Collected')],
        action: x('Ver o que foi salvo', 'See what was saved'),
      },
      {
        tell: x(
          'O que não foi para o lixo vira número.',
          'What did not go to waste becomes a figure.',
        ),
        blocks: [
          card(x('50 refeições', '50 meals'), x('com 20 kg de tomate', 'from 20 kg of tomatoes')),
          card(
            x('3.600 litros de água', '3,600 litres of water'),
            x('usados para produzir os tomates', 'used to grow the tomatoes'),
          ),
          card(
            x('10 kg de CO₂', '10 kg of CO₂'),
            x('emitidos nessa produção', 'emitted in growing them'),
          ),
        ],
      },
    ],
  },
  sites: {
    role: x(
      'Você tem carteira e tem medo de dirigir.',
      'You have a licence and you are afraid of driving.',
    ),
    steps: [
      {
        tell: x(
          'Você abre no celular o site da Paula Gabriela.',
          'You open Paula Gabriela’s website on your phone.',
        ),
        blocks: [
          card(
            x('Aula avulsa', 'Single lesson'),
            x('50 minutos, em carro automático', '50 minutes, in an automatic car'),
            x('R$ 120', 'R$120'),
          ),
        ],
        action: x('Ver os pacotes', 'See the packages'),
      },
      {
        tell: x(
          'Os preços estão à vista, sem precisar perguntar.',
          'Prices are in plain view, no need to ask.',
        ),
        blocks: [
          options(
            1,
            x('5 aulas: R$ 590', '5 lessons: R$590'),
            x('10 aulas: R$ 1.150', '10 lessons: R$1,150'),
            x('20 aulas: R$ 2.200', '20 lessons: R$2,200'),
          ),
        ],
        action: x('Quero 10 aulas', 'I want 10 lessons'),
      },
      {
        tell: x(
          'O WhatsApp abre com a mensagem já escrita.',
          'WhatsApp opens with the message already written.',
        ),
        blocks: [
          user(
            'Olá, Paula! Tudo bem? Vi no seu site o pacote de 10 aulas de direção (R$ 1.150) e tenho interesse. Podemos combinar os dias e horários?',
            'Hi, Paula! How are you? I saw the package of 10 driving lessons (R$1,150) on your website and I am interested. Can we arrange the days and times?',
          ),
        ],
        action: x('Enviar', 'Send'),
      },
      {
        tell: x(
          'Pronto: a conversa começou, e já com o assunto certo.',
          'Done: the conversation has started, and on the right subject.',
        ),
        blocks: [done('Mensagem enviada', 'Message sent')],
      },
    ],
  },
};
