// PROVISÓRIO (spec 006, T2.3): só o necessário para o teste de consistência com o projeto e a rota.
// Todo texto abaixo foi copiado dos componentes antigos (`WhatsAppDispatcherPt.tsx` e `...En.tsx`,
// commit 0dc4a02); nada foi escrito de novo. A T3.2 substitui este arquivo pelo caso inteiro.
import type { ContentCase } from '../schema/case';

export const whatsappDispatcherCase: ContentCase = {
  id: 'whatsapp-dispatcher',
  route: 'whatsapp-dispatcher',
  project: 'whatsapp-dispatcher',
  badge: {
    pt: 'Estudo de Caso · Desafio Técnico de Estágio',
    en: 'Case Study · Internship Technical Challenge',
  },
  title: { pt: 'WhatsApp Dispatcher', en: 'WhatsApp Dispatcher' },
  summary: {
    pt: [
      'Registro do raciocínio de arquitetura por trás de um sistema de disparo de mensagens no WhatsApp, campanhas e fluxos automatizados. O foco está nas decisões: por que cada parte do sistema existe, o problema específico que resolve e o que foi deixado de fora de propósito, e não na implementação em si, que é parcial. Cada seção traz uma explicação em linguagem simples, seguida de um bloco técnico com os termos e padrões formais por trás da decisão.',
    ],
    en: [
      'Record of the architectural reasoning behind a WhatsApp message dispatch system, campaigns and automated flows. The focus is on decisions: why each part of the system exists, the specific problem it solves, and what was deliberately left out, not on the implementation itself, which is partial. Each section pairs a plain-language explanation with a technical block covering the formal terms and patterns behind the decision.',
    ],
  },
  scope: [
    {
      label: { pt: 'Implementação original', en: 'Original implementation' },
      text: {
        pt: [
          'Resposta a um desafio técnico de estágio. A implementação é parcial e é a única parte que existe como código.',
        ],
        en: [
          'A response to an internship technical challenge. The implementation is partial and is the only part that exists as code.',
        ],
      },
    },
    {
      label: { pt: 'Análises posteriores', en: 'Later analyses' },
      text: {
        pt: [
          'O raciocínio de arquitetura documentado nesta página foi escrito depois, sobre o que foi feito e o que ficou de fora.',
        ],
        en: [
          'The architectural reasoning documented on this page was written afterwards, about what was built and what was left out.',
        ],
      },
    },
    {
      label: { pt: 'Possíveis evoluções', en: 'Possible evolutions' },
      text: {
        pt: [
          'Spec-Driven Development, desenvolvimento agêntico ou n8n são caminhos que ',
          { strong: 'poderiam' },
          ' ser explorados. Nenhum deles foi implementado.',
        ],
        en: [
          'Spec-Driven Development, agentic development or n8n are paths that ',
          { strong: 'could' },
          ' be explored. None of them has been implemented.',
        ],
      },
    },
  ],
  sections: [
    {
      id: { pt: 'contexto', en: 'context' },
      role: 'context',
      tocLabel: { pt: 'Contexto e Escopo', en: 'Context and Scope' },
      title: { pt: 'Contexto e escopo', en: 'Context and scope' },
      blocks: [
        {
          kind: 'p',
          text: {
            pt: [
              'O projeto parte de um problema deliberadamente pequeno: um disparador de mensagens no WhatsApp, do tipo usado para campanhas de marketing ou sequências automáticas de mensagens, como um lembrete de pagamento ou um "sentimos sua falta" alguns dias depois de um cliente sumir. O escopo reduzido permite desenhar a arquitetura inteira com cuidado, sem que o volume de detalhes de produto atrapalhe a análise das decisões estruturais.',
            ],
            en: [
              'The project starts from a deliberately small problem: a WhatsApp message dispatcher, the kind used for marketing campaigns or automatic message sequences, such as a payment reminder or a "we miss you" message a few days after a customer goes quiet. The reduced scope makes it possible to design the entire architecture carefully, without the volume of product detail getting in the way of the structural decisions.',
            ],
          },
        },
      ],
    },
    {
      id: { pt: 'trade-offs', en: 'trade-offs' },
      role: 'decisions',
      tocLabel: { pt: 'Trade-offs Assumidos', en: 'Trade-offs Accepted' },
      title: {
        pt: 'O que foi ganho e o que foi cedido em cada escolha',
        en: 'What was gained and what was given up in each choice',
      },
      blocks: [
        {
          kind: 'p',
          text: {
            pt: [
              'Nenhuma decisão de arquitetura é gratuita: toda escolha resolve um problema e introduz outro, geralmente menor. Registrar esse trade-off junto da decisão é tão relevante quanto registrar a decisão em si.',
            ],
            en: [
              'No architectural decision is free: every choice solves one problem and introduces another, usually smaller one. Recording that trade-off alongside the decision matters just as much as recording the decision itself.',
            ],
          },
        },
      ],
    },
  ],
  decisions: [
    {
      decision: {
        pt: 'Separar o sistema em camadas',
        en: 'Splitting the system into layers',
      },
      gain: {
        pt: 'Testabilidade isolada das regras de negócio e substituição de ferramentas técnicas sem afetá-las',
        en: 'Isolated testability of business rules and swapping technical tools without affecting them',
      },
      cost: {
        pt: 'Mais partes e mais organização do que um sistema simples exigiria',
        en: 'More parts and more organization than a simple system would need',
      },
    },
    {
      decision: {
        pt: 'Os três processos rodam juntos, no mesmo projeto',
        en: 'The three processes run together, in the same project',
      },
      gain: {
        pt: 'Menos custo e complexidade de manutenção nesta fase',
        en: 'Lower cost and maintenance complexity at this stage',
      },
      cost: {
        pt: 'Cada processo ainda não escala de forma totalmente independente dos outros',
        en: "Each process can't yet scale fully independently of the others",
      },
    },
    {
      decision: {
        pt: 'O corretor verifica problemas em intervalos, não em tempo real',
        en: 'The reconciler checks for problems at intervals, not in real time',
      },
      gain: {
        pt: 'Mais simples de construir e de entender',
        en: 'Simpler to build and to understand',
      },
      cost: {
        pt: 'Um problema pode demorar um pouco para ser percebido e corrigido, em vez de instantâneo',
        en: 'A problem may take a while to be noticed and fixed, instead of instantly',
      },
    },
    {
      decision: {
        pt: 'Formato único de registro de auditoria para todo tipo de evento',
        en: 'Single audit-log format for every kind of event',
      },
      gain: {
        pt: 'Menos estrutura para manter',
        en: 'Less structure to maintain',
      },
      cost: {
        pt: 'Consulta ao histórico de um tipo específico de evento é um pouco menos otimizada',
        en: 'Querying the history of a specific event type is slightly less optimized',
      },
    },
  ],
};
