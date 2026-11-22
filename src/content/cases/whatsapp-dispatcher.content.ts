// GERADO por scripts/migrateCase.test.ts
// Procedência: texto migrado sem mudança de src/pages/case-study/WhatsAppDispatcherPt.tsx e src/pages/case-study/WhatsAppDispatcherEn.tsx, commit dc798c1.
// Depois de gerado, este arquivo é a fonte: edite aqui, não nos componentes antigos.
import type { ContentCase } from '../schema/case';

export const whatsappDispatcherCase: ContentCase = {
  id: 'whatsapp-dispatcher',
  route: 'whatsapp-dispatcher',
  project: 'whatsapp-dispatcher',
  badge: {
    pt: 'Estudo de Caso · Desafio Técnico de Estágio',
    en: 'Case Study · Internship Technical Challenge',
  },
  title: {
    pt: 'WhatsApp Dispatcher',
    en: 'WhatsApp Dispatcher',
  },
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
      label: {
        pt: 'Implementação original',
        en: 'Original implementation',
      },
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
      label: {
        pt: 'Análises posteriores',
        en: 'Later analyses',
      },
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
      label: {
        pt: 'Possíveis evoluções',
        en: 'Possible evolutions',
      },
      text: {
        pt: [
          'Spec-Driven Development, desenvolvimento agêntico ou n8n são caminhos que ',
          {
            strong: 'poderiam',
          },
          ' ser explorados. Nenhum deles foi implementado.',
        ],
        en: [
          'Spec-Driven Development, agentic development or n8n are paths that ',
          {
            strong: 'could',
          },
          ' be explored. None of them has been implemented.',
        ],
      },
    },
  ],
  sections: [
    // Migrado de src/pages/case-study/WhatsAppDispatcherPt.tsx (#contexto) e src/pages/case-study/WhatsAppDispatcherEn.tsx (#context), commit dc798c1.
    {
      id: {
        pt: 'contexto',
        en: 'context',
      },
      role: 'context',
      tocLabel: {
        pt: 'Contexto e Escopo',
        en: 'Context and Scope',
      },
      title: {
        pt: 'Contexto e escopo',
        en: 'Context and scope',
      },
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
        {
          kind: 'p',
          text: {
            pt: [
              'Apesar do tamanho pequeno, o domínio concentra uma complexidade real: muitas mensagens saindo ao mesmo tempo, falhas parciais esperadas como parte normal da operação, e a exigência de que o sistema permaneça consistente mesmo quando alguma parte falha no meio do caminho. São os mesmos tipos de desafio presentes em sistemas de mensageria de escala maior, concentrados numa superfície pequena o suficiente para justificar cada decisão em texto.',
            ],
            en: [
              'Despite the small size, the domain concentrates real complexity: many messages going out at once, partial failures expected as a normal part of operation, and the requirement that the system stay consistent even when some part of it fails along the way. These are the same kinds of challenges present in larger-scale messaging systems, concentrated into a surface small enough to justify each decision in writing.',
            ],
          },
        },
        {
          kind: 'callout',
          text: {
            pt: [
              [
                'O objetivo deste documento é registrar decisões de arquitetura: quais problemas cada uma resolve, quais alternativas foram descartadas e por quê, e onde o escopo foi conscientemente limitado. Não é uma demonstração de sistema funcionando de ponta a ponta.',
              ],
            ],
            en: [
              [
                'The goal of this document is to record architectural decisions: which problems each one solves, which alternatives were discarded and why, and where the scope was deliberately limited. It is not a demonstration of a system working end to end.',
              ],
            ],
          },
        },
        {
          kind: 'tech',
          text: {
            pt: [
              [
                'O planejamento seguiu um plano de nove fases inspirado em ',
                {
                  strong: {
                    em: 'Domain-Driven Design*',
                  },
                },
                ' estratégico e tático: ',
                {
                  strong: {
                    em: 'event storming*',
                  },
                },
                ' e definição de ',
                {
                  strong: {
                    em: 'bounded context*',
                  },
                },
                ' antes de qualquer código, seguidos de modelagem de entidades, definição de contratos entre camadas (',
                {
                  code: 'ports',
                },
                ' e ',
                {
                  code: 'adapters',
                },
                ', no espírito de ',
                {
                  strong: {
                    em: 'arquitetura hexagonal*',
                  },
                },
                '), e só então implementação de infraestrutura. O corte de escopo ocorreu no ponto em que domínio, schema de dados (Prisma/PostgreSQL) e contratos de porta já estavam desenhados e majoritariamente implementados, antes de fechar a integração externa com a API do WhatsApp.',
              ],
            ],
            en: [
              [
                'Planning followed a nine-phase plan inspired by strategic and tactical ',
                {
                  strong: {
                    em: 'Domain-Driven Design*',
                  },
                },
                ': ',
                {
                  strong: {
                    em: 'event storming*',
                  },
                },
                ' and ',
                {
                  strong: {
                    em: 'bounded context*',
                  },
                },
                ' definition before any code, followed by entity modeling, contract definition between layers (',
                {
                  code: 'ports',
                },
                ' and ',
                {
                  code: 'adapters',
                },
                ', in the spirit of ',
                {
                  strong: {
                    em: 'hexagonal architecture*',
                  },
                },
                '), and only then infrastructure implementation. The scope cutoff happened at the point where the domain, the data schema (Prisma/PostgreSQL) and the port contracts were already designed and mostly implemented, before closing the external integration with the WhatsApp API.',
              ],
            ],
          },
        },
      ],
    },
    // Migrado de src/pages/case-study/WhatsAppDispatcherPt.tsx (#problema) e src/pages/case-study/WhatsAppDispatcherEn.tsx (#problem), commit dc798c1.
    {
      id: {
        pt: 'problema',
        en: 'problem',
      },
      role: 'body',
      tocLabel: {
        pt: 'O Problema Real',
        en: 'The Real Problem',
      },
      title: {
        pt: 'O problema real',
        en: 'The real problem',
      },
      blocks: [
        {
          kind: 'p',
          text: {
            pt: [
              'Um sistema de disparo de WhatsApp parece simples de cara: uma lista de contatos, uma mensagem, e envio para todo mundo. Na prática, esse enunciado esconde quatro problemas distintos que exigem solução própria.',
            ],
            en: [
              'A WhatsApp dispatch system sounds simple at first: a list of contacts, a message, sent to everyone. In practice, that statement hides four distinct problems that each require their own solution.',
            ],
          },
        },
        {
          kind: 'p',
          text: {
            pt: [
              'O ',
              {
                strong: 'primeiro',
              },
              ' é o limite de velocidade de envio. Um número que manda milhares de mensagens em poucos minutos pode ser lido como comportamento suspeito e sofrer bloqueio pela própria plataforma, da mesma forma como um cartão de crédito é bloqueado preventivamente ao registrar muitas compras em sequência rápida demais. Isso exige espaçar os envios com pausas variáveis entre mensagens, em vez de disparar tudo de uma vez.',
            ],
            en: [
              'The first is send-rate limiting. A number sending thousands of messages within a few minutes can be read as suspicious behavior and get blocked by the platform itself, the same way a credit card gets flagged and blocked after registering too many purchases in rapid succession. That requires spacing sends out with variable pauses between messages, rather than firing everything at once.',
            ],
          },
        },
        {
          kind: 'p',
          text: {
            pt: [
              'O ',
              {
                strong: 'segundo',
              },
              ' é a existência de sequências automáticas, chamadas aqui de fluxos: uma sequência de boas-vindas com mensagem no dia 1, dica no dia 3, oferta no dia 7. Isso exige que o sistema mantenha, para cada pessoa, o ponto exato da sequência em que ela está, de forma resiliente a reinícios e instabilidades no meio do caminho.',
            ],
            en: [
              "The second is the existence of automatic sequences, called flows here: a welcome sequence with a message on day one, a tip on day three, an offer on day seven. That requires the system to track, for each person, the exact point in the sequence they are at, in a way that's resilient to restarts and instability along the way.",
            ],
          },
        },
        {
          kind: 'p',
          text: {
            pt: [
              'O ',
              {
                strong: 'terceiro',
              },
              ' é a falha parcial como comportamento esperado, não como exceção. Uma campanha para mil contatos tem uma fração de falhas previsível (número inexistente, instabilidade momentânea de rede) enquanto o restante é entregue sem problema. O sistema precisa isolar essas falhas sem travar o que está funcionando normalmente.',
            ],
            en: [
              "The third is partial failure as expected behavior, not an exception. A campaign sent to a thousand contacts has a predictable fraction of failures (a nonexistent number, a momentary network hiccup) while the rest gets delivered without issue. The system needs to isolate those failures without stalling what's working normally.",
            ],
          },
        },
        {
          kind: 'p',
          text: {
            pt: [
              'O ',
              {
                strong: 'quarto',
              },
              ' é o risco de tarefas penduradas: uma mensagem marcada como "processando" no exato momento em que o processo responsável trava ou reinicia, ficando presa nesse estado sem que ninguém a processe de fato.',
            ],
            en: [
              'The fourth is the risk of tasks getting stuck halfway: a message marked "processing" at the exact moment the responsible process crashes or restarts, left stuck in that state with nobody actually processing it.',
            ],
          },
        },
        {
          kind: 'p',
          text: {
            pt: [
              'O núcleo do desafio está em manter o sistema íntegro diante de falhas parciais, reinícios e limites externos impostos pela plataforma de mensageria, não no envio da mensagem em si.',
            ],
            en: [
              'The core of the challenge is keeping the system consistent in the face of partial failures, restarts, and external limits imposed by the messaging platform, not the act of sending a message itself.',
            ],
          },
        },
        {
          kind: 'tech',
          text: {
            pt: [
              [
                'Os quatro problemas descritos correspondem a preocupações clássicas de sistemas distribuídos: ',
                {
                  strong: {
                    em: 'rate limiting*',
                  },
                },
                ' (para evitar bloqueio do número pela própria plataforma), ',
                {
                  strong: 'gerenciamento de estado de longa duração',
                },
                ' em processos assíncronos com delays de dias entre etapas, ',
                {
                  strong: 'tolerância a falhas parciais',
                },
                ' em processamento em lote, e ',
                {
                  strong: 'recuperação de jobs órfãos',
                },
                ' (tarefas presas em estado intermediário por crash de processo). Nenhum desses problemas é resolvido pela integração com o WhatsApp em si; todos são responsabilidade da camada de orquestração.',
              ],
            ],
            en: [
              [
                'The four problems described correspond to classic concerns in distributed systems: ',
                {
                  strong: {
                    em: 'rate limiting*',
                  },
                },
                ' (to avoid the number getting blocked by the platform itself), ',
                {
                  strong: 'long-running state management',
                },
                ' in asynchronous processes with multi-day delays between steps, ',
                {
                  strong: 'partial failure tolerance',
                },
                ' in batch processing, and ',
                {
                  strong: 'orphaned job recovery',
                },
                ' (tasks stuck in an intermediate state due to process crashes). None of these problems is solved by the WhatsApp integration itself; all of them are the responsibility of the orchestration layer.',
              ],
            ],
          },
        },
      ],
    },
    // Migrado de src/pages/case-study/WhatsAppDispatcherPt.tsx (#linguagem) e src/pages/case-study/WhatsAppDispatcherEn.tsx (#language), commit dc798c1.
    {
      id: {
        pt: 'linguagem',
        en: 'language',
      },
      role: 'body',
      tocLabel: {
        pt: 'Linguagem do Domínio',
        en: 'Domain Language',
      },
      title: {
        pt: 'Linguagem do domínio',
        en: 'Domain language',
      },
      blocks: [
        {
          kind: 'p',
          text: {
            pt: [
              'Antes de qualquer decisão técnica, os termos do domínio foram definidos com precisão. O objetivo é evitar que a mesma palavra represente coisas diferentes em partes distintas do sistema, o que gera ambiguidade estrutural e bugs de difícil rastreio.',
            ],
            en: [
              'Before any technical decision, domain terms were defined precisely. The goal is to prevent the same word from meaning different things in different parts of the system, which creates structural ambiguity and bugs that are hard to trace.',
            ],
          },
        },
        {
          kind: 'terms',
          headers: [
            {
              pt: 'Termo',
              en: 'Term',
            },
            {
              pt: 'O que significa aqui',
              en: 'What it means here',
            },
          ],
          rows: [
            {
              term: {
                pt: [
                  {
                    strong: 'Contato',
                  },
                ],
                en: [
                  {
                    strong: 'Contact',
                  },
                ],
              },
              text: {
                pt: [
                  [
                    'Pessoa que recebe as mensagens, identificada pelo número de telefone. A remoção de um contato não o apaga do sistema; ele fica marcado como removido, preservando o histórico do que já foi enviado.',
                  ],
                ],
                en: [
                  [
                    'The person receiving messages, identified by phone number. Removing a contact does not delete it from the system; it gets marked as removed, preserving the history of what was already sent.',
                  ],
                ],
              },
            },
            {
              term: {
                pt: [
                  {
                    strong: 'Campanha',
                  },
                ],
                en: [
                  {
                    strong: 'Campaign',
                  },
                ],
              },
              text: {
                pt: [
                  [
                    'Disparo único de uma mesma mensagem para um grupo de contatos, como uma promoção enviada uma vez só. Após o envio, a campanha está encerrada e não se repete automaticamente.',
                  ],
                ],
                en: [
                  [
                    "A single dispatch of the same message to a group of contacts, like a promotion sent once. After sending, the campaign is closed and doesn't repeat automatically.",
                  ],
                ],
              },
            },
            {
              term: {
                pt: [
                  {
                    strong: 'Fluxo',
                  },
                ],
                en: [
                  {
                    strong: 'Flow',
                  },
                ],
              },
              text: {
                pt: [
                  [
                    'Sequência de mensagens programadas, cada uma com tempo de espera próprio, como uma sequência de boas-vindas. Ao contrário da campanha, um fluxo não acontece de uma vez; cada pessoa avança por ele no próprio ritmo.',
                  ],
                ],
                en: [
                  [
                    "A sequence of scheduled messages, each with its own wait time, like a welcome sequence. Unlike a campaign, a flow doesn't happen all at once; each person moves through it at their own pace.",
                  ],
                ],
              },
            },
            {
              term: {
                pt: [
                  {
                    strong: 'Execução de um fluxo',
                  },
                ],
                en: [
                  {
                    strong: 'Flow execution',
                  },
                ],
              },
              text: {
                pt: [
                  [
                    'Registro de que uma pessoa específica está passando por um fluxo específico, guardando em qual mensagem da sequência ela está e se segue ativa, pausada, ou já concluiu a sequência inteira.',
                  ],
                ],
                en: [
                  [
                    "The record of a specific person going through a specific flow, tracking which message in the sequence they're on and whether it's active, paused, or already completed.",
                  ],
                ],
              },
            },
            {
              term: {
                pt: [
                  {
                    strong: 'Entrega',
                  },
                ],
                en: [
                  {
                    strong: 'Delivery',
                  },
                ],
              },
              text: {
                pt: [
                  [
                    'Registro de uma tentativa de envio de mensagem de campanha para uma pessoa específica, com resultado, número de tentativas e motivo de falha, quando houver.',
                  ],
                ],
                en: [
                  [
                    'The record of an attempt to send a campaign message to a specific person, with the result, the number of attempts, and the failure reason, when applicable.',
                  ],
                ],
              },
            },
          ],
        },
        {
          kind: 'p',
          text: {
            pt: [
              'A separação entre campanha e fluxo importa mais do que parece. Ambos enviam mensagens, o que tornaria tentador tratá-los como a mesma estrutura por baixo dos panos. O comportamento, porém, é distinto: ',
              {
                strong:
                  'uma campanha acontece e termina; um fluxo é contínuo e percorrido de forma individual por cada pessoa.',
              },
              ' Fundir os dois conceitos numa única estrutura seria um erro clássico de modelagem, forçar duas ideias diferentes a caber na mesma caixa porque parecem semelhantes à primeira vista.',
            ],
            en: [
              'The separation between campaign and flow matters more than it looks. Both send messages, which would make it tempting to treat them as the same structure under the hood. The behavior, however, is distinct: a campaign happens and ends; a flow is ongoing and traversed individually by each person. Merging both concepts into a single structure would be a classic modeling mistake, forcing two different concepts into the same box because they look similar at first glance.',
            ],
          },
        },
        {
          kind: 'tech',
          text: {
            pt: [
              [
                'Essa etapa corresponde à construção da ',
                {
                  strong: {
                    em: 'linguagem ubíqua*',
                  },
                },
                ' do domínio, no vocabulário de Eric Evans: termos que valem tanto no código quanto na conversa com quem entende do negócio, sem tradução no meio do caminho. ',
                {
                  code: 'Contato',
                },
                ', ',
                {
                  code: 'Campanha',
                },
                ', ',
                {
                  code: 'Fluxo',
                },
                ', ',
                {
                  code: 'ExecucaoFluxo',
                },
                ' e ',
                {
                  code: 'EntregaCampanha',
                },
                ' são as entidades de domínio centrais, cada uma com suas próprias invariantes. ',
                {
                  code: 'Contato',
                },
                ' e ',
                {
                  code: 'Fluxo',
                },
                ' usam ',
                {
                  strong: {
                    em: 'soft delete*',
                  },
                },
                ' via campo ',
                {
                  code: 'deletado_em',
                },
                ', preservando integridade referencial com o histórico.',
              ],
            ],
            en: [
              [
                "This step corresponds to building the domain's ",
                {
                  strong: {
                    em: 'ubiquitous language*',
                  },
                },
                ", in Eric Evans's vocabulary: terms that hold both in code and in conversation with business stakeholders, with no translation in between. ",
                {
                  code: 'Contact',
                },
                ', ',
                {
                  code: 'Campaign',
                },
                ', ',
                {
                  code: 'Flow',
                },
                ', ',
                {
                  code: 'FlowExecution',
                },
                ', and ',
                {
                  code: 'CampaignDelivery',
                },
                ' are the core domain entities, each with its own invariants. ',
                {
                  code: 'Contact',
                },
                ' and ',
                {
                  code: 'Flow',
                },
                ' use ',
                {
                  strong: {
                    em: 'soft delete*',
                  },
                },
                ' via a ',
                {
                  code: 'deleted_at',
                },
                ' field, preserving referential integrity with history.',
              ],
            ],
          },
        },
      ],
    },
    // Migrado de src/pages/case-study/WhatsAppDispatcherPt.tsx (#modelagem) e src/pages/case-study/WhatsAppDispatcherEn.tsx (#modeling), commit dc798c1.
    {
      id: {
        pt: 'modelagem',
        en: 'modeling',
      },
      role: 'body',
      tocLabel: {
        pt: 'Campanha vs. Fluxo',
        en: 'Campaign vs. Flow',
      },
      title: {
        pt: 'Campanha vs. Fluxo, na prática',
        en: 'Campaign vs. Flow, in practice',
      },
      blocks: [
        {
          kind: 'example',
          label: {
            pt: 'Exemplo de campanha',
            en: 'Campaign example',
          },
          text: {
            pt: [
              [
                'Notificação de mil contatos sobre uma promoção que termina no mesmo dia. A campanha é criada, o envio começa com pausas entre um disparo e outro, e termina em algumas horas. Não roda de novo, a não ser que uma nova campanha seja criada do zero.',
              ],
            ],
            en: [
              [
                "Notifying a thousand contacts about a promotion ending the same day. The campaign is created, sending starts with pauses between dispatches, and it ends within a few hours. It doesn't run again unless a new campaign is created from scratch.",
              ],
            ],
          },
        },
        {
          kind: 'example',
          label: {
            pt: 'Exemplo de fluxo',
            en: 'Flow example',
          },
          text: {
            pt: [
              [
                'Todo cliente novo recebe, ao longo de uma semana, três mensagens: boas-vindas no mesmo dia, dica de uso no terceiro dia, cupom no sétimo. Cada cliente inicia essa jornada no seu próprio momento. Dois clientes podem estar no mesmo fluxo, porém em pontos diferentes dele, e o sistema precisa acompanhar isso individualmente para cada um.',
              ],
            ],
            en: [
              [
                'Every new customer receives, over a week, three messages: welcome the same day, a usage tip on day three, a coupon on day seven. Each customer starts that journey at their own moment. Two customers can be in the same flow, at different points in it, and the system needs to track that individually for each one.',
              ],
            ],
          },
        },
        {
          kind: 'p',
          text: {
            pt: [
              'O detalhe central de modelagem é a ',
              {
                strong:
                  'separação entre o fluxo (o roteiro, as instruções gerais) e a execução do fluxo (o progresso de uma pessoa específica dentro desse roteiro).',
              },
              ' Sem essa separação seria impossível ter cem pessoas na mesma sequência de boas-vindas, cada uma em um ponto diferente, que é exatamente o comportamento esperado na prática.',
            ],
            en: [
              "The central modeling detail is the separation between the flow (the script, the general instructions) and the flow execution (a specific person's progress through that script). Without that separation, it would be impossible to have a hundred people in the same welcome sequence, each at a different point, which is exactly the expected behavior in practice.",
            ],
          },
        },
        {
          kind: 'tech',
          text: {
            pt: [
              [
                'No ',
                {
                  strong: 'modelo relacional',
                },
                ', ',
                {
                  code: 'Contato',
                },
                ' tem cardinalidade um-para-muitos com ',
                {
                  code: 'EntregaCampanha',
                },
                ' e com ',
                {
                  code: 'ExecucaoFluxo',
                },
                '. ',
                {
                  code: 'Fluxo',
                },
                ' contém uma coleção ordenada de ',
                {
                  code: 'PassoFluxo',
                },
                ' (campo ',
                {
                  code: 'ordem',
                },
                '), e cada ',
                {
                  code: 'ExecucaoFluxo',
                },
                ' referencia um ',
                {
                  code: 'Fluxo',
                },
                ' e um ',
                {
                  code: 'Contato',
                },
                ', guardando ',
                {
                  code: 'passo_atual',
                },
                ' como ponteiro de posição. Essa separação entre definição (',
                {
                  code: 'Fluxo',
                },
                ') e instância de execução (',
                {
                  code: 'ExecucaoFluxo',
                },
                ') segue o mesmo princípio de diferenciar uma classe de suas instâncias, ou um template de processo de uma execução concreta dele (BPMN chamaria isso de process definition vs. process instance).',
              ],
            ],
            en: [
              [
                'In the relational model, ',
                {
                  code: 'Contact',
                },
                ' has a one-to-many cardinality with ',
                {
                  code: 'CampaignDelivery',
                },
                ' and with ',
                {
                  code: 'FlowExecution',
                },
                '. ',
                {
                  code: 'Flow',
                },
                ' contains an ordered collection of ',
                {
                  code: 'FlowStep',
                },
                ' (',
                {
                  code: 'order',
                },
                ' field), and each ',
                {
                  code: 'FlowExecution',
                },
                ' references a ',
                {
                  code: 'Flow',
                },
                ' and a ',
                {
                  code: 'Contact',
                },
                ', storing ',
                {
                  code: 'current_step',
                },
                ' as a position pointer. That separation between definition (',
                {
                  code: 'Flow',
                },
                ') and execution instance (',
                {
                  code: 'FlowExecution',
                },
                ') follows the same principle behind distinguishing a class from its instances, or a process template from a concrete execution of it (BPMN would call this process definition vs. process instance).',
              ],
            ],
          },
        },
      ],
    },
    // Migrado de src/pages/case-study/WhatsAppDispatcherPt.tsx (#maquina-estados) e src/pages/case-study/WhatsAppDispatcherEn.tsx (#state-machine), commit dc798c1.
    {
      id: {
        pt: 'maquina-estados',
        en: 'state-machine',
      },
      role: 'body',
      tocLabel: {
        pt: 'Como uma Execução se Comporta',
        en: 'How an Execution Behaves',
      },
      title: {
        pt: 'Como uma execução se comporta',
        en: 'How an execution behaves',
      },
      blocks: [
        {
          kind: 'p',
          text: {
            pt: [
              'O controle de progresso de uma execução de fluxo é a parte mais central do sistema. ',
              {
                strong:
                  'A qualquer momento, é preciso responder: a execução está avançando normalmente? Se parou, por quê? Pode retomar sozinha, ou depende de intervenção manual?',
              },
            ],
            en: [
              "Tracking a flow execution's progress is the most central part of the system. At any moment, it needs to answer: is the execution advancing normally? If it stopped, why? Can it resume on its own, or does it depend on manual intervention?",
            ],
          },
        },
        {
          kind: 'p',
          text: {
            pt: [
              'Isso foi modelado como ',
              {
                strong: 'três estados possíveis.',
              },
              ' Uma execução pode estar ',
              {
                strong: 'ativa',
              },
              ', avançando normalmente de uma mensagem para a próxima conforme o tempo passa; ',
              {
                strong: 'pausada',
              },
              ', quando uma mensagem falhou ao ser enviada ou quando um operador pausou aquela pessoa manualmente, por exemplo a pedido do próprio contato; ou ',
              {
                strong: 'concluída',
              },
              ', quando todas as mensagens da sequência já foram entregues.',
            ],
            en: [
              'This was modeled as three possible states. An execution can be ',
              {
                strong: 'active',
              },
              ', advancing normally from one message to the next as time passes; ',
              {
                strong: 'paused',
              },
              ", when a message failed to send or when an operator paused that person manually, for example at the contact's own request; or ",
              {
                strong: 'completed',
              },
              ', once every message in the sequence has been delivered.',
            ],
          },
        },
        {
          kind: 'p',
          text: {
            pt: [
              'O ponto crítico é o ',
              {
                strong:
                  'motivo registrado junto da pausa: (1) falha técnica no envio, (2) abandono detectado pelo próprio sistema, ou (3) pausa manual solicitada por um operador.',
              },
              ' Essa distinção define o que pode acontecer depois. Uma pausa por falha técnica passageira permite reativação automática após um tempo de espera. Uma pausa manual não deveria ser revertida automaticamente, sob risco de anular uma decisão explícita do operador.',
            ],
            en: [
              "The critical point is the reason recorded alongside the pause: technical failure during sending, abandonment detected by the system itself, or a manual pause requested by an operator. That distinction determines what can happen next. A pause due to a passing technical failure allows automatic reactivation after a wait period. A manual pause should not be reverted automatically, at the risk of overriding an operator's explicit decision.",
            ],
          },
        },
        {
          kind: 'p',
          text: {
            pt: [
              'Essa regra foi colocada no centro da própria definição de execução de fluxo, não em uma camada separada e distante. Na prática, isso torna estruturalmente impossível existir uma execução "pausada" sem motivo registrado, e impossível reativar automaticamente algo que foi pausado manualmente. A restrição fica embutida no modelo de dados, em vez de depender de disciplina de quem escreve o código.',
            ],
            en: [
              'That rule was placed at the core of the flow execution definition itself, not in a separate, distant layer. In practice, that makes it structurally impossible for an execution to exist "paused" without a recorded reason, and impossible to automatically reactivate something that was paused manually. The constraint is embedded in the data model, rather than depending on the discipline of whoever writes the code.',
            ],
          },
        },
        {
          kind: 'tech',
          text: {
            pt: [
              [
                {
                  code: 'ExecucaoFluxo',
                },
                ' é uma ',
                {
                  strong: {
                    em: 'máquina de estados finita*',
                  },
                },
                ' com três estados (',
                {
                  code: 'ATIVO',
                },
                ', ',
                {
                  code: 'PAUSADO',
                },
                ', ',
                {
                  code: 'CONCLUIDO',
                },
                ') e transições controladas por métodos de domínio (',
                {
                  code: 'pausar',
                },
                ', ',
                {
                  code: 'reativar',
                },
                ', ',
                {
                  code: 'avancar_passo',
                },
                ', ',
                {
                  code: 'concluir',
                },
                '), não por atribuição direta de campo. O campo ',
                {
                  code: 'motivo_pausa',
                },
                ' (',
                {
                  code: 'falha',
                },
                ', ',
                {
                  code: 'manual',
                },
                ', ',
                {
                  code: 'abandonado',
                },
                ') é obrigatório sempre que ',
                {
                  code: 'status = PAUSADO',
                },
                ', uma invariante validada no construtor e nos métodos de transição da própria entidade, e não em uma camada de validação externa: a entidade se recusa a existir em estado inconsistente, no espírito de "always-valid domain model" (Vaughn Vernon).',
              ],
            ],
            en: [
              [
                {
                  code: 'FlowExecution',
                },
                ' is a ',
                {
                  strong: {
                    em: 'finite state machine*',
                  },
                },
                ' with three states (',
                {
                  code: 'ACTIVE',
                },
                ', ',
                {
                  code: 'PAUSED',
                },
                ', ',
                {
                  code: 'COMPLETED',
                },
                ') and transitions controlled by domain methods (',
                {
                  code: 'pause',
                },
                ', ',
                {
                  code: 'reactivate',
                },
                ', ',
                {
                  code: 'advance_step',
                },
                ', ',
                {
                  code: 'complete',
                },
                '), not by direct field assignment. The ',
                {
                  code: 'pause_reason',
                },
                ' field (',
                {
                  code: 'failure',
                },
                ', ',
                {
                  code: 'manual',
                },
                ', ',
                {
                  code: 'abandoned',
                },
                ') is required whenever ',
                {
                  code: 'status = PAUSED',
                },
                ', an invariant validated in the entity\'s constructor and transition methods, not in an external validation layer: the entity refuses to exist in an inconsistent state, in the spirit of "always-valid domain model" (Vaughn Vernon).',
              ],
            ],
          },
        },
      ],
    },
    // Migrado de src/pages/case-study/WhatsAppDispatcherPt.tsx (#camadas) e src/pages/case-study/WhatsAppDispatcherEn.tsx (#layers), commit dc798c1.
    {
      id: {
        pt: 'camadas',
        en: 'layers',
      },
      role: 'body',
      tocLabel: {
        pt: 'Separação em Camadas',
        en: 'Why Layered Separation',
      },
      title: {
        pt: 'Por que separar o sistema em camadas',
        en: 'Why split the system into layers',
      },
      blocks: [
        {
          kind: 'p',
          text: {
            pt: [
              'Uma das decisões estruturais mais importantes do projeto foi organizar o código em partes bem separadas, seguindo uma regra simples: ',
              {
                strong:
                  'a camada de regras de negócio não deveria depender de como o sistema está tecnicamente conectado ao mundo externo.',
              },
            ],
            en: [
              'One of the most important structural decisions in the project was organizing the code into clearly separated parts, following a simple rule: the business rules layer should not depend on how the system is technically connected to the outside world.',
            ],
          },
        },
        {
          kind: 'p',
          text: {
            pt: [
              'A analogia é a de uma empresa definindo política de atendimento (regra de negócio) sem se preocupar se o canal é telefone, WhatsApp ou e-mail (infraestrutura). A regra é definida em um nível; a execução concreta dela, em outro. No sistema, a decisão de quando uma campanha deve começar, como um fluxo avança e o que fazer quando um envio falha não depende de saber se, por trás, existe WhatsApp, outra ferramenta de mensageria ou outro banco de dados.',
            ],
            en: [
              "The analogy is a company defining a customer service policy (business rule) without worrying whether the channel is phone, WhatsApp, or email (infrastructure). The rule is defined at one level; its concrete execution, at another. In the system, the decision of when a campaign should start, how a flow advances, and what to do when a send fails does not depend on knowing whether, underneath, there's WhatsApp, another messaging tool, or a different database.",
            ],
          },
        },
        {
          kind: 'p',
          text: {
            pt: ['Os motivos concretos para pagar esse custo de complexidade:'],
            en: ['The concrete reasons for paying that complexity cost:'],
          },
        },
        {
          kind: 'list',
          items: [
            {
              pt: [
                [
                  {
                    strong: 'Testabilidade isolada.',
                  },
                ],
                [
                  'As regras de negócio podem ser verificadas sem enviar uma mensagem real, tornando os testes rápidos e independentes de serviços externos instáveis.',
                ],
              ],
              en: [
                [
                  {
                    strong: 'Isolated testability.',
                  },
                  ' Business rules can be verified without sending a real message, making tests fast and independent of unstable external services.',
                ],
              ],
            },
            {
              pt: [
                [
                  {
                    strong: 'Substituição de infraestrutura sem retrabalho na regra.',
                  },
                ],
                [
                  'Trocar o provedor de mensageria ou o banco de dados fica isolado numa camada específica, sem exigir mudança na lógica de negócio.',
                ],
              ],
              en: [
                [
                  {
                    strong: 'Infrastructure swaps without rule rework.',
                  },
                  ' Changing the messaging provider or the database stays contained in a specific layer, with no change required in business logic.',
                ],
              ],
            },
            {
              pt: [
                [
                  {
                    strong: 'Custo proporcional ao problema.',
                  },
                ],
                [
                  'Para um sistema simples, essa separação seria complicação desnecessária. Ela se justifica quando existe lógica de negócio que precisa ser confiável e testável de forma isolada, que é o caso aqui.',
                ],
              ],
              en: [
                [
                  {
                    strong: 'Cost proportional to the problem.',
                  },
                  " For a simple system, this separation would be unnecessary complication. It's justified when there's business logic that needs to be reliable and testable in isolation, which is the case here.",
                ],
              ],
            },
          ],
        },
        {
          kind: 'tech',
          text: {
            pt: [
              [
                'A estrutura segue ',
                {
                  strong: {
                    em: 'Clean Architecture*',
                  },
                },
                ' / ',
                {
                  strong: 'arquitetura hexagonal',
                },
                ', com regra de dependência única: camadas internas nunca importam de camadas externas. A camada de ',
                {
                  code: 'application',
                },
                ' define ',
                {
                  strong: {
                    em: 'portas de saída*',
                  },
                },
                ' (',
                {
                  code: 'WhatsAppPort',
                },
                ', ',
                {
                  code: 'QueuePort',
                },
                ', ',
                {
                  code: 'CachePort',
                },
                ', ',
                {
                  code: 'DatabasePort',
                },
                ') como interfaces; a camada de ',
                {
                  code: 'infrastructure',
                },
                ' as implementa via ',
                {
                  strong: {
                    em: 'injeção de dependência*',
                  },
                },
                ', nunca o contrário. O plano de trabalho incluía um teste arquitetural automatizado (dependency-cruiser ou equivalente) verificando que a camada de casos de uso não importa nenhum símbolo de framework HTTP ou driver de banco, tornando a regra de dependência verificável em CI, não apenas uma convenção documentada.',
              ],
            ],
            en: [
              [
                'The structure follows ',
                {
                  strong: {
                    em: 'Clean Architecture*',
                  },
                },
                ' / ',
                {
                  strong: 'hexagonal architecture',
                },
                ', with a single dependency rule: inner layers never import from outer layers. The ',
                {
                  code: 'application',
                },
                ' layer defines ',
                {
                  strong: {
                    em: 'output ports*',
                  },
                },
                ' (',
                {
                  code: 'WhatsAppPort',
                },
                ', ',
                {
                  code: 'QueuePort',
                },
                ', ',
                {
                  code: 'CachePort',
                },
                ', ',
                {
                  code: 'DatabasePort',
                },
                ') as interfaces; the ',
                {
                  code: 'infrastructure',
                },
                ' layer implements them via ',
                {
                  strong: {
                    em: 'dependency injection*',
                  },
                },
                ', never the other way around. The work plan included an automated architectural test (dependency-cruiser or equivalent) verifying that the use-case layer imports no symbol from an HTTP framework or database driver, making the dependency rule enforceable in CI rather than just a documented convention.',
              ],
            ],
          },
        },
      ],
    },
    // Migrado de src/pages/case-study/WhatsAppDispatcherPt.tsx (#filas) e src/pages/case-study/WhatsAppDispatcherEn.tsx (#queues), commit dc798c1.
    {
      id: {
        pt: 'filas',
        en: 'queues',
      },
      role: 'body',
      tocLabel: {
        pt: 'Processamento Assíncrono',
        en: 'Async Processing',
      },
      title: {
        pt: 'Por que usar uma fila de processamento',
        en: 'Why use a processing queue',
      },
      blocks: [
        {
          kind: 'p',
          text: {
            pt: [
              'A alternativa mais simples seria checar periodicamente o que precisa ser enviado e processar tudo em sequência, dentro do mesmo programa. Essa abordagem falha em três pontos: (1) não há garantia de saber quais mensagens já saíram caso o processo reinicie no meio da checagem; (2) instabilidades externas exigiriam lógica própria de nova tentativa com espera crescente, escrita do zero; e (3) misturar "decidir quando enviar" com "enviar de fato" no mesmo bloco de código dificulta testar cada parte isoladamente.',
            ],
            en: [
              'The simplest alternative would be checking periodically what needs to be sent and processing everything in sequence inside the same program. That approach fails on three points: there\'s no guarantee of knowing which messages already went out if the process restarts mid-check; external instability would require its own retry logic with increasing wait times, built from scratch; and mixing "deciding when to send" with "actually sending" in the same block of code makes it harder to test each part in isolation.',
            ],
          },
        },
        {
          kind: 'p',
          text: {
            pt: [
              'A ',
              {
                strong: {
                  em: 'fila de processamento*',
                },
              },
              ' resolve os três pontos ao mesmo tempo. Cada mensagem pendente entra numa fila de espera, e um grupo de ',
              {
                strong: {
                  em: 'workers*',
                },
              },
              ' consome essa fila item por item, cada um funcionando como um caixa de banco que atende clientes em ordem, de forma que ter vários workers ao mesmo tempo é o que permite atender mais gente por minuto sem empilhar tudo atrás de uma única pessoa. Se um worker falha, a mensagem permanece na fila para ser retomada por outro, em vez de se perder, do mesmo jeito que a pessoa com a senha 42 continua sendo chamada por outro caixa se o primeiro precisar sair do balcão no meio do atendimento.',
            ],
            en: [
              'A ',
              {
                strong: {
                  em: 'processing queue*',
                },
              },
              ' solves all three points at once. Each pending message enters a waiting queue, and a group of ',
              {
                strong: {
                  em: 'workers*',
                },
              },
              ' consumes that queue item by item, each one acting like a bank teller serving customers in order, so having several workers running at once is what lets the system serve more people per minute instead of stacking everything behind a single person. If a worker fails, the message stays in the queue to be picked up by another, instead of getting lost, the same way the person holding ticket 42 still gets called by a different teller if the first one has to step away mid-service.',
            ],
          },
        },
        {
          kind: 'p',
          text: {
            pt: [
              'Duas outras peças fazem essa engrenagem funcionar sem acidentes. A ',
              {
                strong: {
                  em: 'concorrência*',
                },
              },
              ' de vários workers rodando ao mesmo tempo cria o risco de dois deles chamarem a mesma senha sem querer e atenderem a mesma pessoa duas vezes, risco que só é eliminado com o ',
              {
                strong: {
                  em: 'lock distribuído*',
                },
              },
              ' explicado mais abaixo. Já o ',
              {
                strong: {
                  em: 'backoff exponencial*',
                },
              },
              ' é a lógica por trás de uma nova tentativa após uma falha, aumentando o tempo de espera a cada tentativa sem sucesso em vez de insistir sem parar, o mesmo instinto de quem liga para um número ocupado e espera cada vez mais entre uma redisca e outra para não piorar um problema que talvez seja só temporário.',
            ],
            en: [
              'Two other pieces make that machinery run without accidents. The ',
              {
                strong: {
                  em: 'concurrency*',
                },
              },
              ' of several workers running at the same time creates the risk of two of them calling the same ticket number by accident and serving the same person twice, a risk only eliminated by the ',
              {
                strong: {
                  em: 'distributed lock*',
                },
              },
              ' explained further below. And ',
              {
                strong: {
                  em: 'exponential backoff*',
                },
              },
              ' is the logic behind retrying after a failure, increasing the wait time with each unsuccessful attempt instead of hammering away nonstop, the same instinct as someone calling a busy number who waits longer and longer between redials instead of trying every second, so as not to make a possibly temporary problem worse.',
            ],
          },
        },
        {
          kind: 'tech',
          text: {
            pt: [
              [
                'A fila é implementada com ',
                {
                  strong: 'BullMQ sobre Redis',
                },
                ', escolhida por oferecer retry configurável por job com ',
                {
                  strong: 'backoff exponencial',
                },
                ' nativo, limite de tentativas, e persistência do estado da fila fora do processo que a consome. Isso resolve os três problemas citados: concorrência não seria garantida num loop simples de ',
                {
                  code: 'setInterval',
                },
                ', backoff exigiria implementação manual, e a separação entre produtor (scheduler) e consumidor (worker) desacopla a decisão de agendamento da execução do envio, permitindo escalar e testar cada lado independentemente.',
              ],
            ],
            en: [
              [
                'The queue is implemented with ',
                {
                  strong: 'BullMQ over Redis',
                },
                ', chosen for offering per-job configurable retry with native ',
                {
                  strong: 'exponential backoff',
                },
                ", an attempt limit, and queue-state persistence outside the process consuming it. That solves the three problems above: concurrency wouldn't be guaranteed in a simple ",
                {
                  code: 'setInterval',
                },
                ' loop, backoff would require manual implementation, and the separation between producer (scheduler) and consumer (worker) decouples the scheduling decision from send execution, allowing each side to scale and be tested independently.',
              ],
            ],
          },
        },
      ],
    },
    // Migrado de src/pages/case-study/WhatsAppDispatcherPt.tsx (#workers) e src/pages/case-study/WhatsAppDispatcherEn.tsx (#workers), commit dc798c1.
    {
      id: {
        pt: 'workers',
        en: 'workers',
      },
      role: 'body',
      tocLabel: {
        pt: 'Os Três Workers',
        en: 'The Three Workers',
      },
      title: {
        pt: 'Os três processos que fazem o trabalho pesado',
        en: 'The three processes doing the heavy lifting',
      },
      blocks: [
        {
          kind: 'p',
          text: {
            pt: [
              'O processamento foi dividido em três processos com responsabilidade única cada, seguindo o princípio de ',
              {
                strong: {
                  em: 'separation of concerns*',
                },
              },
              '.',
            ],
            en: [
              'Processing was split into three single-responsibility processes, following the ',
              {
                strong: {
                  em: 'separation of concerns*',
                },
              },
              ' principle.',
            ],
          },
        },
        {
          kind: 'h3',
          text: {
            pt: 'O organizador (scheduler)',
            en: 'The organizer (scheduler)',
          },
        },
        {
          kind: 'p',
          text: {
            pt: [
              'Responsável por checar periodicamente o que está pronto para envio: campanhas a iniciar, pessoas em fluxos que atingiram o momento da próxima mensagem. Processa um lote limitado por vez, evitando sobrecarregar a fila de uma só vez, e marca cada item como "processando" antes de enfileirar.',
            ],
            en: [
              'Responsible for periodically checking what\'s ready to send: campaigns to start, people in flows who\'ve reached the point of their next message. It processes a limited batch at a time, avoiding overloading the queue all at once, and marks each item as "processing" before enqueuing it.',
            ],
          },
        },
        {
          kind: 'p',
          text: {
            pt: [
              'A concorrência entre múltiplas instâncias do organizador é controlada por um ',
              {
                strong: 'lock distribuído',
              },
              ': apenas quem detém o lock processa determinado lote naquele momento, evitando que duas instâncias peguem a mesma tarefa e gerem duplicidade, da mesma forma como uma chave única de banheiro compartilhado garante que só uma pessoa por vez tenha acesso, mesmo que várias tentem entrar ao mesmo tempo.',
            ],
            en: [
              'Concurrency across multiple organizer instances is controlled by a ',
              {
                strong: 'distributed lock',
              },
              ': only whoever holds the lock processes a given batch at that moment, preventing two instances from picking up the same task and creating duplicates, the same way a single shared bathroom key guarantees only one person has access at a time, even if several people try the door at once.',
            ],
          },
        },
        {
          kind: 'tech',
          text: {
            pt: [
              [
                'O scheduler roda em loop contínuo com ',
                {
                  strong: 'distributed lock via Redis',
                },
                ' (padrão semelhante a ',
                {
                  strong: {
                    em: 'Redlock*',
                  },
                },
                '), garantindo exclusão mútua entre múltiplas instâncias do worker. Respeita um ',
                {
                  code: 'BATCH_SIZE',
                },
                ' máximo por ciclo e marca os itens selecionados como ',
                {
                  code: 'processando',
                },
                ' antes de enfileirar, criando uma janela de estado intermediário que o worker de reconciliação audita posteriormente.',
              ],
            ],
            en: [
              [
                'The scheduler runs in a continuous loop with a ',
                {
                  strong: 'Redis-based distributed lock',
                },
                ' (a pattern similar to ',
                {
                  strong: {
                    em: 'Redlock*',
                  },
                },
                '), guaranteeing mutual exclusion across multiple worker instances. It respects a maximum ',
                {
                  code: 'BATCH_SIZE',
                },
                ' per cycle and marks selected items as ',
                {
                  code: 'processing',
                },
                ' before enqueuing them, creating an intermediate state window that the reconciliation worker later audits.',
              ],
            ],
          },
        },
        {
          kind: 'h3',
          text: {
            pt: 'O remetente (sender)',
            en: 'The sender',
          },
        },
        {
          kind: 'p',
          text: {
            pt: [
              'Consome a fila e executa o envio real via WhatsApp. O comportamento pós-envio difere por tipo: em campanha, apenas marca a entrega como concluída; em fluxo, também avança a execução para o próximo passo e agenda o próximo envio.',
            ],
            en: [
              'Consumes the queue and performs the actual send through WhatsApp. Post-send behavior differs by type: for a campaign, it just marks the delivery as completed; for a flow, it also advances the execution to the next step and schedules the next send.',
            ],
          },
        },
        {
          kind: 'p',
          text: {
            pt: [
              'Para não espalhar "se for campanha, faça isso; se for fluxo, faça aquilo" pelo código inteiro, o sender usa o ',
              {
                strong: {
                  em: 'Strategy Pattern*',
                },
              },
              ': existe um único ponto que aciona "o que fazer depois do envio", e o que acontece de fato depende de qual comportamento foi encaixado ali para aquele tipo de tarefa, parecido com uma tomada de energia universal cujo formato de encaixe é sempre o mesmo, mas o aparelho ligado do outro lado é que decide o que vai acontecer quando a energia passar.',
            ],
            en: [
              'To avoid scattering "if it\'s a campaign do this, if it\'s a flow do that" across the codebase, the sender uses the ',
              {
                strong: {
                  em: 'Strategy Pattern*',
                },
              },
              ': there\'s a single point that triggers "what to do after sending", and what actually happens depends on which behavior was plugged in for that type of task, similar to a universal power outlet whose socket shape is always the same, while the appliance plugged into it decides what happens once the power flows.',
            ],
          },
        },
        {
          kind: 'tech',
          text: {
            pt: [
              [
                'O sender usa ',
                {
                  strong: 'Strategy Pattern',
                },
                ' para diferenciar o handler de ',
                {
                  code: 'Campanha',
                },
                ' do handler de ',
                {
                  code: 'Fluxo',
                },
                ': mesma interface de execução, comportamento pós-envio diferente injetado em tempo de execução, evitando condicionais espalhados pelo código do worker.',
              ],
            ],
            en: [
              [
                'The sender uses the ',
                {
                  strong: 'Strategy Pattern',
                },
                ' to differentiate the ',
                {
                  code: 'Campaign',
                },
                ' handler from the ',
                {
                  code: 'Flow',
                },
                " handler: the same execution interface, with different post-send behavior injected at runtime, avoiding conditionals scattered across the worker's code.",
              ],
            ],
          },
        },
        {
          kind: 'h3',
          text: {
            pt: 'O corretor (reconciliation)',
            en: 'The reconciler',
          },
        },
        {
          kind: 'p',
          text: {
            pt: [
              'Roda periodicamente à procura de falhas silenciosas: tarefas presas em "processando" por tempo além do esperado, sinal de travamento em algum ponto do fluxo de execução, que são recolocadas em estado de nova tentativa. Também identifica execuções de fluxo aparentemente abandonadas, pausando-as, e reativa automaticamente apenas as que foram pausadas por falha técnica, nunca as pausadas manualmente, após um intervalo de espera. Esse jeito de rodar em intervalos fixos, o chamado ',
              {
                strong: {
                  em: 'polling periódico*',
                },
              },
              ', é bem diferente de reagir a um aviso em tempo real: é a diferença entre alguém que passa de hora em hora conferindo se algum prato ficou esquecido no fogão e uma cozinha com um alarme que dispara sozinho assim que um prato queima (esse segundo caso é o que se chama de event-driven, "guiado por evento"); a segunda opção reage mais rápido, mas exige instalar e manter o alarme, enquanto a primeira é mais simples de montar ao custo de um atraso entre o problema acontecer e alguém perceber.',
            ],
            en: [
              'Runs periodically looking for silent failures: tasks stuck "processing" longer than expected, a sign something got stuck along the way, which get put back into a retryable state. It also identifies apparently abandoned flow executions, pausing them, and automatically reactivates only the ones paused due to a technical failure, never the manually paused ones, after a wait interval. Running at fixed intervals like this, known as ',
              {
                strong: {
                  em: 'periodic polling*',
                },
              },
              ", is quite different from reacting to a real-time alert: it's the difference between someone walking by every hour to check if a pot was left on the stove and a kitchen with an alarm that goes off the moment something burns (that second case is what's called event-driven); the second option reacts faster but requires installing and maintaining the alarm, while the first is simpler to set up at the cost of a delay between the problem happening and someone noticing.",
            ],
          },
        },
        {
          kind: 'tech',
          text: {
            pt: [
              [
                'Reconciliação por ',
                {
                  strong: 'polling periódico',
                },
                ' (não event-driven), varrendo por ',
                {
                  code: 'updated_at',
                },
                ' mais antigo que um ',
                {
                  code: 'TIMEOUT_THRESHOLD',
                },
                ' configurável. É uma escolha simples de propósito: um listener event-driven reagiria mais rápido, mas exigiria infraestrutura adicional como ',
                {
                  strong: {
                    em: 'dead letter exchange*',
                  },
                },
                ' (uma "central de triagem" que o próprio message broker usa para redirecionar sozinho mensagens problemáticas, sem intervenção manual) e ',
                {
                  strong: {
                    em: 'TTL de fila*',
                  },
                },
                ' (um prazo de validade automático: se um item fica tempo demais parado ali, ele expira e é removido ou redirecionado sozinho, do mesmo jeito que um alimento vencido é retirado da prateleira), infraestrutura que não se justificava no estágio atual do projeto.',
              ],
            ],
            en: [
              [
                'Reconciliation via ',
                {
                  strong: 'periodic polling',
                },
                ' (not event-driven), scanning by ',
                {
                  code: 'updated_at',
                },
                ' older than a configurable ',
                {
                  code: 'TIMEOUT_THRESHOLD',
                },
                ". It's a deliberately simple choice: an event-driven listener would react faster, but would require additional infrastructure such as a ",
                {
                  strong: {
                    em: 'dead letter exchange*',
                  },
                },
                ' (a kind of "sorting center" that the message broker itself uses to automatically redirect problematic messages, without manual intervention) and a ',
                {
                  strong: {
                    em: 'queue TTL*',
                  },
                },
                " (an automatic expiration date: if an item sits there too long, it expires and gets removed or redirected on its own, the same way an expired product gets pulled off a store shelf), infrastructure that wasn't justified at this stage of the project.",
              ],
            ],
          },
        },
        {
          kind: 'callout',
          text: {
            pt: [
              [
                'O corretor existe porque, em sistemas que processam tarefas em volume, é ingênuo assumir que toda operação termina de forma limpa, com sucesso ou erro explícito. Processos travam, redes caem, servidores reiniciam no meio de uma operação. O corretor é o mecanismo de autocorreção do sistema diante desse tipo de falha silenciosa.',
              ],
            ],
            en: [
              [
                "The reconciler exists because, in systems processing tasks at volume, it's naive to assume every operation finishes cleanly, with either success or an explicit error. Processes crash, networks drop, servers restart mid-operation. The reconciler is the system's self-correction mechanism for that kind of silent failure.",
              ],
            ],
          },
        },
      ],
    },
    // Migrado de src/pages/case-study/WhatsAppDispatcherPt.tsx (#idempotencia) e src/pages/case-study/WhatsAppDispatcherEn.tsx (#idempotency), commit dc798c1.
    {
      id: {
        pt: 'idempotencia',
        en: 'idempotency',
      },
      role: 'body',
      tocLabel: {
        pt: 'Idempotência e Entrega',
        en: 'Idempotency and Delivery',
      },
      title: {
        pt: 'Garantindo que ninguém recebe a mesma mensagem duas vezes',
        en: 'Making sure nobody gets the same message twice',
      },
      blocks: [
        {
          kind: 'p',
          text: {
            pt: [
              'A garantia de ',
              {
                strong: {
                  em: 'idempotência*',
                },
              },
              ' na entrega é tratada como não negociável, resolvida em duas camadas complementares.',
            ],
            en: [
              {
                strong: {
                  em: 'Idempotency*',
                },
              },
              ' in delivery is treated as non-negotiable, resolved through two complementary layers.',
            ],
          },
        },
        {
          kind: 'p',
          text: {
            pt: [
              'A ',
              {
                strong: 'primeira',
              },
              ' é uma restrição no próprio banco de dados: a existência de dois registros de entrega para a mesma combinação de campanha e contato é estruturalmente impossível, garantida pelo modelo de dados, não por disciplina de código.',
            ],
            en: [
              'The first is a constraint in the database itself: the existence of two delivery records for the same campaign-and-contact combination is structurally impossible, guaranteed by the data model, not by code discipline.',
            ],
          },
        },
        {
          kind: 'p',
          text: {
            pt: [
              'A ',
              {
                strong: 'segunda',
              },
              ' ocorre no momento do envio: antes de enviar, o remetente verifica se aquela entrega já foi marcada como enviada, descartando a tentativa como duplicata caso positivo. Isso cobre o cenário de uma mesma tarefa entrar duas vezes na fila por falha técnica.',
            ],
            en: [
              'The second happens at send time: before sending, the sender checks whether that delivery was already marked as sent, discarding the attempt as a duplicate if so. That covers the scenario of the same task entering the queue twice due to a technical failure.',
            ],
          },
        },
        {
          kind: 'p',
          text: {
            pt: [
              {
                strong: 'Cada tentativa',
              },
              ' de envio também registra quantidade de tentativas e motivo de falha, permitindo distinguir falhas permanentes (número inexistente) de falhas transitórias (instabilidade de rede), evitando desperdiçar novas tentativas em casos que claramente não vão se resolver.',
            ],
            en: [
              "Every send attempt also records how many times it's been tried and the failure reason, allowing permanent failures (a nonexistent number) to be distinguished from transient ones (network instability), avoiding wasted retries on cases that clearly won't resolve.",
            ],
          },
        },
        {
          kind: 'tech',
          text: {
            pt: [
              [
                {
                  strong: 'Idempotência garantida em duas camadas: uma constraint',
                },
                ' ',
                {
                  code: '@@unique([campanha_id, contato_id])',
                },
                ' no schema (e equivalente para ',
                {
                  code: 'ExecucaoFluxo',
                },
                '), que torna a duplicidade estruturalmente impossível a nível de banco, e uma checagem de status no worker antes de processar (',
                {
                  strong: 'idempotency check',
                },
                ' em nível de aplicação) para cobrir o caso de mensagens duplicadas na fila em cenários de retry. Os campos ',
                {
                  code: 'tentativas',
                },
                ' e ',
                {
                  code: 'ultimo_erro',
                },
                ' em ',
                {
                  code: 'EntregaCampanha',
                },
                ' permitem diferenciar falha permanente de falha transiente, evitando retry cego.',
              ],
            ],
            en: [
              [
                'Idempotency is guaranteed at two layers: a ',
                {
                  code: '@@unique([campaign_id, contact_id])',
                },
                ' constraint in the schema (and equivalent for ',
                {
                  code: 'FlowExecution',
                },
                '), making duplication structurally impossible at the database level, and a status check in the worker before processing (an application-level ',
                {
                  strong: 'idempotency check',
                },
                ') to cover duplicate messages in the queue under retry scenarios. The ',
                {
                  code: 'attempts',
                },
                ' and ',
                {
                  code: 'last_error',
                },
                ' fields on ',
                {
                  code: 'CampaignDelivery',
                },
                ' allow distinguishing permanent from transient failure, avoiding blind retries.',
              ],
            ],
          },
        },
      ],
    },
    // Migrado de src/pages/case-study/WhatsAppDispatcherPt.tsx (#cache-lock) e src/pages/case-study/WhatsAppDispatcherEn.tsx (#cache-lock), commit dc798c1.
    {
      id: {
        pt: 'cache-lock',
        en: 'cache-lock',
      },
      role: 'body',
      tocLabel: {
        pt: 'Redis: Cache e Lock',
        en: 'Redis: Cache and Lock',
      },
      title: {
        pt: 'Duas outras funções de uma mesma ferramenta',
        en: 'Two different jobs for the same tool',
      },
      blocks: [
        {
          kind: 'p',
          text: {
            pt: [
              'O Redis cumpre ',
              {
                strong: 'dois papéis distintos',
              },
              ' no sistema, que vale explicar separadamente para não sugerir uma solução mágica única.',
            ],
            en: [
              "Redis fills two distinct roles in the system, worth explaining separately so it doesn't come across as a single magic solution.",
            ],
          },
        },
        {
          kind: 'p',
          text: {
            pt: [
              'O ',
              {
                strong: 'primeiro',
              },
              ' é cache de leitura para números caros de recalcular a cada consulta, como contagem de mensagens enviadas e falhas por campanha. Sem cache, um painel de acompanhamento geraria consultas repetidas ao banco a cada atualização de tela. O valor fica armazenado por um período curto e é invalidado quando algo muda de fato, como fazer uma conta de cabeça complicada uma vez e anotar o resultado num post-it: da próxima vez que alguém perguntar, basta olhar o post-it em vez de refazer a conta inteira do zero, e o post-it só é jogado fora e refeito quando algo realmente muda.',
            ],
            en: [
              'The first is a read cache for numbers that are expensive to recalculate on every query, such as counts of sent and failed messages per campaign. Without caching, a monitoring dashboard would generate repeated database queries on every screen refresh. The value stays cached for a short period and is invalidated when something actually changes, like doing a tricky mental calculation once and writing the answer on a sticky note: next time someone asks, you just glance at the sticky note instead of redoing the whole calculation, and the note only gets thrown out and redone when something actually changes.',
            ],
          },
        },
        {
          kind: 'p',
          text: {
            pt: [
              'O ',
              {
                strong: 'segundo',
              },
              ' é o ',
              {
                strong: 'lock distribuído',
              },
              ' usado pelo organizador, garantindo que apenas uma instância processe cada lote de tarefas por vez, mesmo em cenário de múltiplas instâncias rodando simultaneamente, a mesma ideia da chave única de um banheiro compartilhado por várias lojas citada mais acima: só quem está com a chave pode agir, e todo o resto espera a devolução dela antes de tentar. Sem esse mecanismo, escalar o sistema horizontalmente introduziria risco real de processamento duplicado, justamente o problema que a garantia de idempotência tenta eliminar.',
            ],
            en: [
              'The second is the ',
              {
                strong: 'distributed lock',
              },
              ' used by the organizer, guaranteeing that only one instance processes each batch of tasks at a time, even with multiple instances running simultaneously, the same idea as the single shared bathroom key mentioned earlier: only whoever holds the key can act, and everyone else waits for it to be returned before trying. Without this mechanism, scaling the system horizontally would introduce a real risk of duplicate processing, exactly the problem the idempotency guarantee tries to eliminate.',
            ],
          },
        },
        {
          kind: 'p',
          text: {
            pt: [
              'São dois usos independentes da mesma ferramenta, como uma mesma faca usada tanto para cortar legumes quanto para abrir uma caixa: o Redis aqui não é uma solução mágica única, é só um banco de dados rápido o bastante para servir dois propósitos diferentes dentro do sistema.',
            ],
            en: [
              "These are two independent uses of the same tool, like a single knife used both to chop vegetables and to open a box: Redis here isn't a single magic solution, it's just a database fast enough to serve two different purposes within the system.",
            ],
          },
        },
        {
          kind: 'tech',
          text: {
            pt: [
              [
                'Cache de leitura com ',
                {
                  strong: 'invalidação explícita',
                },
                ' (não TTL cego) via endpoint dedicado, para contagens agregadas de status por campanha. O lock distribuído é um ',
                {
                  strong: {
                    em: 'mutex*',
                  },
                },
                ' baseado em Redis com TTL de segurança; implementação simples, sem ',
                {
                  strong: {
                    em: 'fencing tokens*',
                  },
                },
                ', limitação conhecida e documentada na seção de produção mais abaixo.',
              ],
            ],
            en: [
              [
                'Read cache with ',
                {
                  strong: 'explicit invalidation',
                },
                ' (not blind TTL) via a dedicated endpoint, for aggregated status counts per campaign. The distributed lock is a ',
                {
                  strong: {
                    em: 'Redis-based mutex*',
                  },
                },
                ' with a safety TTL; a simple implementation, without ',
                {
                  strong: {
                    em: 'fencing tokens*',
                  },
                },
                ', a known limitation documented in the production section below.',
              ],
            ],
          },
        },
      ],
    },
    // Migrado de src/pages/case-study/WhatsAppDispatcherPt.tsx (#persistencia) e src/pages/case-study/WhatsAppDispatcherEn.tsx (#persistence), commit dc798c1.
    {
      id: {
        pt: 'persistencia',
        en: 'persistence',
      },
      role: 'body',
      tocLabel: {
        pt: 'Persistência e Auditoria',
        en: 'Persistence and Auditing',
      },
      title: {
        pt: 'Como os dados são guardados e o histórico é mantido',
        en: 'How data is stored and history is kept',
      },
      blocks: [
        {
          kind: 'p',
          text: {
            pt: [
              'Remoção de contato ou fluxo é implementada como ',
              {
                strong: 'soft delete',
              },
              ': o registro é marcado como removido, não apagado fisicamente. A justificativa é a necessidade de manter histórico de campanhas e sequências concluídas; exclusão física quebraria a possibilidade de auditar o que foi enviado a um contato no passado. Ações específicas cuidam de marcar algo como removido e de restaurá-lo depois, se necessário, em vez de deixar essa checagem espalhada de forma implícita em várias partes do sistema.',
            ],
            en: [
              'Removing a contact or a flow is implemented as ',
              {
                strong: 'soft delete',
              },
              ': the record is marked removed, not physically deleted. The justification is the need to keep history of past campaigns and completed sequences; physical deletion would break the ability to audit what was sent to a contact in the past. Specific actions handle marking something removed and restoring it later if needed, instead of leaving that check scattered implicitly across different parts of the system.',
            ],
          },
        },
        {
          kind: 'p',
          text: {
            pt: [
              'Existe também um ',
              {
                strong: {
                  em: 'audit log*',
                },
              },
              ', registrando cada mudança relevante de estado (envio, início de campanha, pausa de fluxo) com os detalhes daquele momento. A decisão de projeto foi manter um único formato de registro para todo tipo de evento, em vez de um sistema de log distinto por tipo de informação. O volume de eventos, na fase atual do projeto, não justifica essa complexidade adicional.',
            ],
            en: [
              "There's also an ",
              {
                strong: {
                  em: 'audit log*',
                },
              },
              ", recording every relevant state change (a send, a campaign starting, a flow being paused) along with the details of that moment. The design decision was to keep a single record format for every kind of event, instead of a separate logging system per type of information. Event volume, at the current stage of the project, doesn't justify that additional complexity.",
            ],
          },
        },
        {
          kind: 'tech',
          text: {
            pt: [
              [
                'Soft delete via campo ',
                {
                  code: 'deletado_em',
                },
                ' (nullable datetime), com métodos de domínio explícitos ',
                {
                  code: 'soft_delete()',
                },
                ' e ',
                {
                  code: 'restaurar()',
                },
                ' na entidade, em vez de filtro implícito ',
                {
                  code: 'WHERE deletado_em IS NULL',
                },
                ' espalhado em queries. A tabela ',
                {
                  code: 'Auditoria',
                },
                ' é ',
                {
                  strong: {
                    em: 'append-only*',
                  },
                },
                ', com um payload ',
                {
                  code: 'JSON',
                },
                ' genérico por evento, uma escolha deliberada de não normalizar em tabelas de log por entidade neste estágio, priorizando simplicidade de schema sobre performance de consulta de auditoria.',
              ],
            ],
            en: [
              [
                'Soft delete via a ',
                {
                  code: 'deleted_at',
                },
                ' field (nullable datetime), with explicit domain methods ',
                {
                  code: 'soft_delete()',
                },
                ' and ',
                {
                  code: 'restore()',
                },
                ' on the entity, instead of an implicit ',
                {
                  code: 'WHERE deleted_at IS NULL',
                },
                ' filter scattered across queries. The ',
                {
                  code: 'AuditLog',
                },
                ' table is ',
                {
                  strong: {
                    em: 'append-only*',
                  },
                },
                ', with a generic ',
                {
                  code: 'JSON',
                },
                ' payload per event, a deliberate choice not to normalize into per-entity log tables at this stage, prioritizing schema simplicity over audit query performance.',
              ],
            ],
          },
        },
      ],
    },
    // Migrado de src/pages/case-study/WhatsAppDispatcherPt.tsx (#trade-offs) e src/pages/case-study/WhatsAppDispatcherEn.tsx (#trade-offs), commit dc798c1.
    {
      id: {
        pt: 'trade-offs',
        en: 'trade-offs',
      },
      role: 'decisions',
      tocLabel: {
        pt: 'Trade-offs Assumidos',
        en: 'Trade-offs Accepted',
      },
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
    // Migrado de src/pages/case-study/WhatsAppDispatcherPt.tsx (#producao) e src/pages/case-study/WhatsAppDispatcherEn.tsx (#production), commit dc798c1.
    {
      id: {
        pt: 'producao',
        en: 'production',
      },
      role: 'outcome',
      tocLabel: {
        pt: 'Rumo à Produção Real',
        en: 'Toward Real Production',
      },
      title: {
        pt: 'O que mudaria para um cenário real de produção',
        en: 'What would change for a real production scenario',
      },
      blocks: [
        {
          kind: 'p',
          text: {
            pt: [
              'Registrar o que mudaria em produção real é tão relevante quanto registrar o que já foi decidido: evidencia que o escopo atual foi delimitado de propósito para um projeto de estudo, não confundido com um sistema pronto para milhares de clientes reais.',
            ],
            en: [
              "Recording what would change in real production matters just as much as recording what's already been decided: it shows the current scope was deliberately limited for a study project, not confused with a system ready to serve thousands of real customers.",
            ],
          },
        },
        {
          kind: 'list',
          items: [
            {
              pt: [
                [
                  {
                    strong: 'Independência total entre os três processos.',
                  },
                ],
                [
                  'Hoje o organizador, o remetente e o corretor rodam juntos, de propósito, dentro do mesmo projeto, evitando complexidade ainda desnecessária. Em produção, cada processo escalaria conforme sua própria demanda: se o volume de campanhas aumentar muito, é possível rodar mais cópias do remetente sem precisar duplicar o organizador ou o corretor junto, algo parecido com uma cozinha que aumenta o número de cozinheiros na hora de finalizar pratos sem precisar contratar mais gente para receber pedidos.',
                ],
              ],
              en: [
                [
                  {
                    strong: 'Full independence between the three processes.',
                  },
                  ' The organizer, sender, and reconciler currently run together, on purpose, inside the same project, avoiding unnecessary complexity. In production, each process would scale according to its own demand: if campaign volume grows a lot, it becomes possible to run more copies of the sender without needing to duplicate the organizer or reconciler alongside it, similar to a kitchen adding more line cooks for plating during a rush without needing to hire more staff to take orders.',
                ],
              ],
            },
            {
              pt: [
                [
                  {
                    strong: 'Lock distribuído mais resiliente.',
                  },
                ],
                [
                  'Existe um cenário raro em que instabilidade de rede prolongada permite que um lock seja "roubado" indevidamente: um processo demora tanto para responder que o sistema assume que ele caiu, libera a trava para outro processo, e depois o primeiro processo "acorda" achando que ainda está com a posse dela. É como duas pessoas acharem que estão com a mesma chave de um cofre ao mesmo tempo. Técnicas como ',
                  {
                    strong: 'fencing tokens',
                  },
                  ' resolveriam isso antes de uso real, adicionando um número sequencial que invalida qualquer ação de quem perdeu a posse da chave sem perceber.',
                ],
              ],
              en: [
                [
                  {
                    strong: 'A more resilient distributed lock.',
                  },
                  ' There\'s a rare scenario where prolonged network instability allows a lock to be improperly "stolen": a process takes so long to respond that the system assumes it crashed, releases the lock to another process, and then the first process "wakes up" still believing it holds it. It\'s like two people both thinking they hold the only key to the same safe. Techniques like ',
                  {
                    strong: 'fencing tokens',
                  },
                  ' would address that before real-world use, by adding a sequential number that invalidates any action from whoever lost lock ownership without realizing it.',
                ],
              ],
            },
            {
              pt: [
                [
                  {
                    strong: [
                      {
                        strong: {
                          em: 'Circuit breaker*',
                        },
                      },
                      ' para indisponibilidade prolongada do WhatsApp.',
                    ],
                  },
                ],
                [
                  'Hoje, cada mensagem esgota tentativas individualmente, sem que o sistema perceba um padrão maior por trás das falhas. Se o WhatsApp cair por completo, o sistema continuaria tentando enviar milhares de mensagens que, sozinhas, não têm nenhuma chance de sucesso, desperdiçando tempo e recurso. Uma versão madura detectaria esse tipo de indisponibilidade sistêmica, de forma parecida com um disjuntor elétrico que desliga um circuito inteiro ao notar sobrecarga, e pausaria novas tentativas por um tempo, testando esporadicamente se o serviço já voltou antes de retomar o fluxo normal.',
                ],
              ],
              en: [
                [
                  {
                    strong: {
                      em: 'Circuit breaker*',
                    },
                  },
                  ' for prolonged WhatsApp unavailability. Currently, each message exhausts its attempts individually, with the system never noticing a larger pattern behind the failures. If WhatsApp went down entirely, the system would keep trying to send thousands of messages that, individually, have zero chance of success, wasting time and resources. A more mature version would detect that kind of systemic unavailability, similar to an electrical circuit breaker that shuts down an entire circuit upon sensing overload, and pause new attempts for a while, occasionally testing whether the service is back before resuming the normal flow.',
                ],
              ],
            },
            {
              pt: [
                [
                  {
                    strong: [
                      'Fila de revisão manual (',
                      {
                        strong: {
                          em: 'dead-letter queue*',
                        },
                      },
                      ').',
                    ],
                  },
                ],
                [
                  'Hoje, uma mensagem que esgota tentativas fica apenas marcada como "falhou" no banco de dados, misturada com o restante do histórico. Uma versão madura teria uma fila separada, dedicada só a essas falhas terminais, funcionando como uma caixa de correspondência devolvida pelos Correios: em vez de descartar a carta, ela vai para um lugar específico onde alguém pode abrir, entender o motivo e decidir se tenta reenviar manualmente ou não.',
                ],
              ],
              en: [
                [
                  {
                    strong: [
                      'Manual review queue (',
                      {
                        em: 'dead-letter queue*',
                      },
                      ').',
                    ],
                  },
                  ' Currently, a message that exhausts its attempts is just marked "failed" in the database, mixed in with the rest of the history. A more mature version would have a separate queue dedicated solely to those terminal failures, working like undeliverable mail returned by the post office: instead of throwing the letter away, it goes to a specific place where someone can open it, understand why, and decide whether to resend it manually or not.',
                ],
              ],
            },
          ],
        },
        {
          kind: 'tech',
          text: {
            pt: [
              [
                'Em ordem: ',
                {
                  strong: 'fencing tokens',
                },
                ' no lock distribuído (contador monotônico validado no momento da escrita, não apenas posse da chave), ',
                {
                  strong: 'circuit breaker',
                },
                ' na integração com a API do WhatsApp (padrão open/half-open/closed, evitando esgotar retries individuais quando o provedor está sistematicamente indisponível), e uma ',
                {
                  strong: 'dead-letter queue',
                },
                ' explícita no BullMQ para jobs que excedem ',
                {
                  code: 'maxAttempts',
                },
                ', com fila separada de revisão em vez de status terminal silencioso no banco.',
              ],
            ],
            en: [
              [
                'In order: ',
                {
                  strong: 'fencing tokens',
                },
                ' on the distributed lock (a monotonic counter validated at write time, not just key possession), a ',
                {
                  strong: 'circuit breaker',
                },
                ' on the WhatsApp API integration (open/half-open/closed pattern, avoiding exhausting individual retries when the provider is systemically unavailable), and an explicit ',
                {
                  strong: 'dead-letter queue',
                },
                ' in BullMQ for jobs exceeding ',
                {
                  code: 'maxAttempts',
                },
                ', with a separate review queue instead of a silent terminal status in the database.',
              ],
            ],
          },
        },
      ],
    },
    // Migrado de src/pages/case-study/WhatsAppDispatcherPt.tsx (#glossario) e src/pages/case-study/WhatsAppDispatcherEn.tsx (#glossary), commit dc798c1.
    {
      id: {
        pt: 'glossario',
        en: 'glossary',
      },
      role: 'glossary',
      tocLabel: {
        pt: 'Glossário',
        en: 'Glossary',
      },
      title: {
        pt: 'Glossário',
        en: 'Glossary',
      },
      blocks: [
        {
          kind: 'p',
          text: {
            pt: [
              'Termos técnicos citados ao longo do documento, com um exemplo prático para cada um.',
            ],
            en: [
              'Technical terms referenced throughout the document, with a practical example for each.',
            ],
          },
        },
        {
          kind: 'terms',
          headers: [
            {
              pt: 'Termo',
              en: 'Term',
            },
            {
              pt: 'Definição e exemplo',
              en: 'Definition and example',
            },
          ],
          rows: [
            {
              term: {
                pt: [
                  {
                    strong: 'Event Storming',
                  },
                ],
                en: [
                  {
                    strong: 'Event Storming',
                  },
                ],
              },
              text: {
                pt: [
                  [
                    'Técnica de modelagem colaborativa em que eventos de domínio (fatos relevantes que acontecem no sistema) são mapeados para descobrir processos, regras e limites antes de qualquer código ser escrito.',
                  ],
                  [
                    {
                      strong: 'Exemplo:',
                    },
                    ' reunir post-its com frases como "Campanha foi criada", "Mensagem falhou ao enviar", "Fluxo foi pausado" numa linha do tempo, para enxergar todo o ciclo de vida de uma campanha antes de desenhar qualquer tabela de banco de dados.',
                  ],
                ],
                en: [
                  [
                    'A collaborative modeling technique where domain events (relevant facts happening in the system) are mapped out to discover processes, rules, and boundaries before any code is written. Example: gathering sticky notes with phrases like "Campaign was created", "Message failed to send", "Flow was paused" on a timeline, to see the entire lifecycle of a campaign before designing a single database table.',
                  ],
                ],
              },
            },
            {
              term: {
                pt: [
                  {
                    strong: 'Linguagem ubíqua',
                  },
                ],
                en: [
                  {
                    strong: 'Ubiquitous language',
                  },
                ],
              },
              text: {
                pt: [
                  [
                    'Vocabulário comum e preciso, compartilhado entre código e negócio, usado para eliminar ambiguidade sobre o significado de cada termo do domínio.',
                  ],
                  [
                    {
                      strong: 'Exemplo:',
                    },
                    ' se o time de negócio chama de "disparo" o que o código chama de "job", toda conversa exige tradução mental; ao adotar "Campanha" e "Fluxo" como termos únicos, uma reunião de negócio e uma revisão de código passam a falar exatamente a mesma língua.',
                  ],
                ],
                en: [
                  [
                    'A common, precise vocabulary shared between code and business, used to eliminate ambiguity about the meaning of each domain term. Example: if the business team calls something a "blast" while the code calls it a "job", every conversation requires mental translation; adopting "Campaign" and "Flow" as single terms means a business meeting and a code review end up speaking exactly the same language.',
                  ],
                ],
              },
            },
            {
              term: {
                pt: [
                  {
                    strong: 'Bounded Context',
                  },
                ],
                en: [
                  {
                    strong: 'Bounded Context',
                  },
                ],
              },
              text: {
                pt: [
                  [
                    'Fronteira explícita dentro da qual um modelo de domínio e sua linguagem são válidos e consistentes. Fora dela, o mesmo termo pode significar algo diferente.',
                  ],
                  [
                    {
                      strong: 'Exemplo:',
                    },
                    ' a palavra "Cliente" no contexto de disparo de mensagens significa apenas um número de telefone com preferências de contato; no contexto de faturamento de uma empresa, a mesma palavra "Cliente" carregaria CPF, endereço e histórico de pagamento, um modelo completamente diferente.',
                  ],
                ],
                en: [
                  [
                    'An explicit boundary within which a domain model and its language are valid and consistent. Outside it, the same term can mean something different. Example: the word "Customer" in a message-dispatch context means just a phone number with contact preferences; in a billing context, the same word "Customer" would carry a tax ID, an address, and payment history, an entirely different model.',
                  ],
                ],
              },
            },
            {
              term: {
                pt: [
                  {
                    strong: 'Domain-Driven Design (DDD)',
                  },
                ],
                en: [
                  {
                    strong: 'Domain-Driven Design (DDD)',
                  },
                ],
              },
              text: {
                pt: [
                  [
                    'Abordagem de design que estrutura o software em torno do domínio de negócio e sua linguagem, priorizando modelagem cuidadosa sobre detalhes técnicos de implementação.',
                  ],
                  [
                    {
                      strong: 'Exemplo:',
                    },
                    ' antes de decidir qual banco de dados usar, o esforço vai para entender e nomear corretamente o que é uma "Campanha", um "Fluxo" e uma "Execução de Fluxo", e só depois disso desenhar tabelas e endpoints.',
                  ],
                ],
                en: [
                  [
                    'A design approach that structures software around the business domain and its language, prioritizing careful modeling over implementation-level technical details. Example: before deciding which database to use, effort goes into correctly understanding and naming what a "Campaign", a "Flow", and a "Flow Execution" are, and only after that are tables and endpoints designed.',
                  ],
                ],
              },
            },
            {
              term: {
                pt: [
                  {
                    strong: 'Arquitetura hexagonal',
                  },
                ],
                en: [
                  {
                    strong: 'Hexagonal architecture',
                  },
                ],
              },
              text: {
                pt: [
                  [
                    'Estilo de arquitetura em que o núcleo de regras de negócio fica no centro, isolado, e se comunica com o mundo externo (banco de dados, APIs, fila) apenas através de portas e adaptadores bem definidos, próximo ao espírito de Clean Architecture.',
                  ],
                  [
                    {
                      strong: 'Exemplo:',
                    },
                    ' o miolo do sistema não sabe se está falando com o WhatsApp de verdade ou com uma versão de teste; ele só conhece uma "porta de envio de mensagem" genérica, e quem está plugado nessa porta pode ser trocado sem que o miolo perceba.',
                  ],
                ],
                en: [
                  [
                    "An architecture style where the core business rules sit in the center, isolated, and communicate with the outside world (database, APIs, queue) only through well-defined ports and adapters, close in spirit to Clean Architecture. Example: the core of the system doesn't know whether it's talking to the real WhatsApp or a test double; it only knows a generic \"send message\" port, and whatever's plugged into that port can be swapped out without the core noticing.",
                  ],
                ],
              },
            },
            {
              term: {
                pt: [
                  {
                    strong: 'Portas de saída (output ports)',
                  },
                ],
                en: [
                  {
                    strong: 'Output ports',
                  },
                ],
              },
              text: {
                pt: [
                  [
                    'Interfaces que a camada de regras de negócio define para descrever o que precisa do mundo externo, sem dizer como isso é feito. Quem implementa a interface fica numa camada separada, de infraestrutura.',
                  ],
                  [
                    {
                      strong: 'Exemplo:',
                    },
                    ' a regra de negócio define uma porta chamada "enviar mensagem", como uma tomada de parede esperando um encaixe padrão; não importa se do outro lado está o WhatsApp de verdade ou uma versão falsa usada em teste, contanto que o encaixe seja respeitado.',
                  ],
                ],
                en: [
                  [
                    'Interfaces that the business-rules layer defines to describe what it needs from the outside world, without saying how that\'s done. Whoever implements the interface lives in a separate infrastructure layer. Example: the business rule defines a port called "send message", like a wall outlet waiting for a standard plug; it doesn\'t matter whether the real WhatsApp or a fake test version is on the other end, as long as the plug shape is respected.',
                  ],
                ],
              },
            },
            {
              term: {
                pt: [
                  {
                    strong: 'Injeção de dependência',
                  },
                ],
                en: [
                  {
                    strong: 'Dependency injection',
                  },
                ],
              },
              text: {
                pt: [
                  [
                    'Técnica em que um componente recebe de fora aquilo de que depende para funcionar, em vez de criar essa dependência internamente, facilitando trocar a peça por outra (inclusive uma versão de teste).',
                  ],
                  [
                    {
                      strong: 'Exemplo:',
                    },
                    ' em vez de uma pessoa fazer sua própria xícara de café do zero toda vez, alguém entrega a xícara pronta na mesa; se amanhã o café for trocado por chá, a pessoa nem precisa saber, só recebe o que foi entregue.',
                  ],
                ],
                en: [
                  [
                    "A technique where a component receives what it depends on from the outside, instead of creating that dependency internally, making it easy to swap the piece out (including for a test version). Example: instead of someone brewing their own cup of coffee from scratch every time, someone else hands them a ready cup at the table; if tomorrow the coffee gets swapped for tea, the person doesn't even need to know, they just get handed whatever's delivered.",
                  ],
                ],
              },
            },
            {
              term: {
                pt: [
                  {
                    strong: 'Redlock',
                  },
                ],
                en: [
                  {
                    strong: 'Redlock',
                  },
                ],
              },
              text: {
                pt: [
                  [
                    'Algoritmo específico para implementar lock distribuído usando múltiplas instâncias independentes de Redis ao mesmo tempo, reduzindo o risco de o lock falhar por causa de uma única instância de Redis fora do ar.',
                  ],
                  [
                    {
                      strong: 'Exemplo:',
                    },
                    ' em vez de confiar numa única chave física de banheiro compartilhado, o sistema pede a posse da chave a várias cópias independentes da fechadura ao mesmo tempo, e só considera a chave válida se a maioria delas concordar.',
                  ],
                ],
                en: [
                  [
                    'A specific algorithm for implementing a distributed lock using multiple independent Redis instances at once, reducing the risk of the lock failing because a single Redis instance went down. Example: instead of trusting a single physical key to a shared bathroom, the system asks several independent copies of the lock for ownership of the key at the same time, and only considers the key valid if the majority agree.',
                  ],
                ],
              },
            },
            {
              term: {
                pt: [
                  {
                    strong: 'Mutex',
                  },
                ],
                en: [
                  {
                    strong: 'Mutex',
                  },
                ],
              },
              text: {
                pt: [
                  [
                    'Abreviação de "mutual exclusion" (exclusão mútua): um mecanismo que garante que apenas um processo por vez execute um trecho específico de código ou acesse um recurso específico.',
                  ],
                  [
                    {
                      strong: 'Exemplo:',
                    },
                    ' o próprio lock distribuído citado acima é um tipo de mutex; a chave única do banheiro compartilhado garante exclusão mútua entre as lojas que a disputam.',
                  ],
                ],
                en: [
                  [
                    'Short for "mutual exclusion": a mechanism that guarantees only one process at a time executes a specific piece of code or accesses a specific resource. Example: the distributed lock mentioned above is itself a type of mutex; the single shared bathroom key guarantees mutual exclusion among the stores competing for it.',
                  ],
                ],
              },
            },
            {
              term: {
                pt: [
                  {
                    strong: 'Clean Architecture',
                  },
                ],
                en: [
                  {
                    strong: 'Clean Architecture',
                  },
                ],
              },
              text: {
                pt: [
                  [
                    'Estilo de arquitetura em camadas onde regras de negócio ficam isoladas de detalhes de infraestrutura (banco de dados, frameworks, APIs externas), permitindo testar e substituir cada parte de forma independente.',
                  ],
                  [
                    {
                      strong: 'Exemplo:',
                    },
                    ' trocar o WhatsApp por outro provedor de mensageria, ou trocar PostgreSQL por outro banco, sem alterar uma linha sequer da regra "uma campanha não pode começar sem pelo menos um contato".',
                  ],
                ],
                en: [
                  [
                    'A layered architecture style where business rules are isolated from infrastructure details (databases, frameworks, external APIs), allowing each part to be tested and replaced independently. Example: swapping WhatsApp for another messaging provider, or swapping PostgreSQL for another database, without touching a single line of the rule "a campaign can\'t start without at least one contact".',
                  ],
                ],
              },
            },
            {
              term: {
                pt: [
                  {
                    strong: 'Rate limiting',
                  },
                ],
                en: [
                  {
                    strong: 'Rate limiting',
                  },
                ],
              },
              text: {
                pt: [
                  [
                    'Controle da taxa de operações permitidas em um intervalo de tempo, usado aqui para evitar bloqueio por parte da plataforma de mensageria diante de envio em volume.',
                  ],
                  [
                    {
                      strong: 'Exemplo:',
                    },
                    ' em vez de mandar mil mensagens em um segundo, o sistema limita o envio a, por exemplo, uma mensagem a cada dois ou três segundos por número, do mesmo jeito que um pedágio libera um carro por vez em vez de deixar todos passarem ao mesmo tempo.',
                  ],
                ],
                en: [
                  [
                    'Controlling the rate of operations allowed within a time window, used here to avoid the messaging platform blocking a number under high-volume sending. Example: instead of sending a thousand messages in one second, the system caps sending at, say, one message every two or three seconds per number, the same way a tollbooth lets one car through at a time instead of letting them all pass at once.',
                  ],
                ],
              },
            },
            {
              term: {
                pt: [
                  {
                    strong: 'Job / Worker',
                  },
                ],
                en: [
                  {
                    strong: 'Job / Worker',
                  },
                ],
              },
              text: {
                pt: [
                  [
                    'Job é uma unidade de trabalho a ser processada (por exemplo, "enviar esta mensagem"). Worker é o processo que consome jobs de uma fila e os executa.',
                  ],
                  [
                    {
                      strong: 'Exemplo:',
                    },
                    ' um job é a ficha de um pedido específico numa cozinha; o worker é o cozinheiro que pega essa ficha e prepara o prato descrito nela.',
                  ],
                ],
                en: [
                  [
                    'A job is a unit of work to be processed (for example, "send this message"). A worker is the process that consumes jobs from a queue and executes them. Example: a job is the order slip for one specific dish in a kitchen; the worker is the cook who picks up that slip and prepares the dish described on it.',
                  ],
                ],
              },
            },
            {
              term: {
                pt: [
                  {
                    strong: 'Fila de processamento (message queue)',
                  },
                ],
                en: [
                  {
                    strong: 'Processing queue (message queue)',
                  },
                ],
              },
              text: {
                pt: [
                  [
                    'Estrutura que armazena tarefas pendentes em ordem, permitindo que sejam processadas de forma assíncrona e resiliente a falhas, sem exigir que quem cria a tarefa espere o processamento terminar.',
                  ],
                  [
                    {
                      strong: 'Exemplo:',
                    },
                    ' uma fila de banco em que cada cliente pega uma senha e continua sua vida normalmente, sabendo que será atendido em ordem, em vez de ficar parado exatamente na frente do caixa esperando.',
                  ],
                ],
                en: [
                  [
                    "A structure that stores pending tasks in order, allowing them to be processed asynchronously and resiliently to failure, without requiring whoever created the task to wait for processing to finish. Example: a bank line where each customer takes a number and goes about their business, knowing they'll be served in order, instead of standing right in front of the counter waiting.",
                  ],
                ],
              },
            },
            {
              term: {
                pt: [
                  {
                    strong: 'Concorrência',
                  },
                ],
                en: [
                  {
                    strong: 'Concurrency',
                  },
                ],
              },
              text: {
                pt: [
                  [
                    'Situação em que múltiplos processos ou instâncias executam ao mesmo tempo e podem, sem controle, acessar ou modificar o mesmo recurso simultaneamente.',
                  ],
                  [
                    {
                      strong: 'Exemplo:',
                    },
                    ' dois caixas de banco chamando a mesma senha ao mesmo tempo sem perceber e atendendo a mesma pessoa duas vezes, por falta de um controle que garanta que só um caixa por vez trate daquela senha.',
                  ],
                ],
                en: [
                  [
                    'A situation where multiple processes or instances run at the same time and, without proper control, could access or change the same resource simultaneously. Example: two bank tellers calling the same ticket number at once without noticing and serving the same person twice, for lack of a control guaranteeing only one teller handles that ticket at a time.',
                  ],
                ],
              },
            },
            {
              term: {
                pt: [
                  {
                    strong: 'Backoff exponencial',
                  },
                ],
                en: [
                  {
                    strong: 'Exponential backoff',
                  },
                ],
              },
              text: {
                pt: [
                  [
                    'Estratégia de nova tentativa após falha em que o tempo de espera entre uma tentativa e outra aumenta a cada insucesso, em vez de tentar de novo imediatamente e sem parar.',
                  ],
                  [
                    {
                      strong: 'Exemplo:',
                    },
                    ' quem liga para um número ocupado não redisca a cada segundo; espera um pouco, tenta de novo, e se continuar ocupado, espera ainda mais na tentativa seguinte.',
                  ],
                ],
                en: [
                  [
                    "A retry strategy where the wait time between attempts grows with each failed try, instead of retrying immediately and endlessly. Example: someone calling a busy number doesn't redial every second; they wait a bit, try again, and if it's still busy, wait even longer on the next attempt.",
                  ],
                ],
              },
            },
            {
              term: {
                pt: [
                  {
                    strong: 'Strategy Pattern',
                  },
                ],
                en: [
                  {
                    strong: 'Strategy Pattern',
                  },
                ],
              },
              text: {
                pt: [
                  [
                    'Padrão de projeto em que um mesmo ponto de execução aciona comportamentos diferentes dependendo do que foi encaixado ali, sem precisar de condicionais espalhados pelo código.',
                  ],
                  [
                    {
                      strong: 'Exemplo:',
                    },
                    ' uma tomada de energia universal cujo formato de encaixe é sempre o mesmo, mas o aparelho ligado do outro lado é que decide o que vai acontecer quando a energia passar.',
                  ],
                ],
                en: [
                  [
                    "A design pattern where a single execution point triggers different behaviors depending on what's been plugged into it, without needing conditionals scattered throughout the code. Example: a universal power outlet whose socket shape is always the same, while the appliance plugged into it decides what happens once the power flows.",
                  ],
                ],
              },
            },
            {
              term: {
                pt: [
                  {
                    strong: 'Polling periódico',
                  },
                ],
                en: [
                  {
                    strong: 'Periodic polling',
                  },
                ],
              },
              text: {
                pt: [
                  [
                    'Técnica de checagem em intervalos fixos de tempo, em vez de reagir a um aviso em tempo real assim que algo acontece.',
                  ],
                  [
                    {
                      strong: 'Exemplo:',
                    },
                    ' alguém que passa de hora em hora conferindo se algum prato ficou esquecido no fogão, em vez de esperar um alarme tocar avisando na hora exata em que o prato queima.',
                  ],
                ],
                en: [
                  [
                    'A checking technique that runs at fixed time intervals, instead of reacting to a real-time alert the moment something happens. Example: someone walking by every hour to check if a pot was left on the stove, instead of waiting for an alarm to go off the exact moment the pot burns.',
                  ],
                ],
              },
            },
            {
              term: {
                pt: [
                  {
                    strong: 'TTL de fila',
                  },
                ],
                en: [
                  {
                    strong: 'Queue TTL',
                  },
                ],
              },
              text: {
                pt: [
                  [
                    'Prazo de validade automático configurado numa fila ou item de fila; passado esse tempo, o item expira e é removido ou redirecionado sozinho, sem intervenção manual.',
                  ],
                  [
                    {
                      strong: 'Exemplo:',
                    },
                    ' um alimento com data de validade vencida sendo retirado sozinho da prateleira, sem que alguém precise checar item por item todo dia.',
                  ],
                ],
                en: [
                  [
                    'An automatic expiration date set on a queue or queue item; once that time passes, the item expires and gets removed or redirected on its own, with no manual intervention. Example: an expired product being pulled off a store shelf automatically, without someone having to check every item by hand every day.',
                  ],
                ],
              },
            },
            {
              term: {
                pt: [
                  {
                    strong: 'Dead letter exchange',
                  },
                ],
                en: [
                  {
                    strong: 'Dead letter exchange',
                  },
                ],
              },
              text: {
                pt: [
                  [
                    'Mecanismo do próprio message broker que redireciona automaticamente mensagens problemáticas para um destino separado, sem que a aplicação precise implementar essa lógica manualmente.',
                  ],
                  [
                    {
                      strong: 'Exemplo:',
                    },
                    ' uma central de triagem dos Correios que já separa automaticamente as cartas com endereço inválido, em vez de deixar cada carteiro decidir por conta própria o que fazer com elas.',
                  ],
                ],
                en: [
                  [
                    'A mechanism built into the message broker itself that automatically redirects problematic messages to a separate destination, without the application needing to implement that logic manually. Example: a postal sorting center that already separates out letters with invalid addresses automatically, instead of leaving it up to each mail carrier to decide what to do with them.',
                  ],
                ],
              },
            },
            {
              term: {
                pt: [
                  {
                    strong: 'Idempotência',
                  },
                ],
                en: [
                  {
                    strong: 'Idempotency',
                  },
                ],
              },
              text: {
                pt: [
                  [
                    'Propriedade de uma operação que produz o mesmo resultado final mesmo se executada mais de uma vez, usada aqui para garantir que reprocessar uma tarefa não gere entrega duplicada.',
                  ],
                  [
                    {
                      strong: 'Exemplo:',
                    },
                    ' apertar um botão de elevador que já está aceso não chama o elevador duas vezes; apertar de novo não muda o resultado final.',
                  ],
                ],
                en: [
                  [
                    "A property of an operation that produces the same final result even if executed more than once, used here to guarantee that reprocessing a task doesn't cause a duplicate delivery. Example: pressing an elevator button that's already lit doesn't call the elevator twice; pressing it again doesn't change the final outcome.",
                  ],
                ],
              },
            },
            {
              term: {
                pt: [
                  {
                    strong: 'Lock distribuído',
                  },
                ],
                en: [
                  {
                    strong: 'Distributed lock',
                  },
                ],
              },
              text: {
                pt: [
                  [
                    'Mecanismo de exclusão mútua entre múltiplos processos ou instâncias, garantindo que apenas um deles execute determinada operação por vez.',
                  ],
                  [
                    {
                      strong: 'Exemplo:',
                    },
                    ' a chave única de um banheiro público compartilhado por várias lojas; quem está com a chave física é a única pessoa que pode usar o banheiro naquele momento, todo o resto espera a devolução da chave.',
                  ],
                ],
                en: [
                  [
                    'A mutual exclusion mechanism across multiple processes or instances, guaranteeing only one of them executes a given operation at a time. Example: the single key to a bathroom shared by several stores; whoever holds the physical key is the only one who can use the bathroom at that moment, and everyone else waits for the key to be returned.',
                  ],
                ],
              },
            },
            {
              term: {
                pt: [
                  {
                    strong: 'Fencing token',
                  },
                ],
                en: [
                  {
                    strong: 'Fencing token',
                  },
                ],
              },
              text: {
                pt: [
                  [
                    'Contador monotônico usado junto de um lock distribuído para invalidar ações de um processo que perdeu a posse do lock sem perceber, evitando execução indevida mesmo em cenários de falha de rede.',
                  ],
                  [
                    {
                      strong: 'Exemplo:',
                    },
                    ' um número de senha sequencial emitido junto com a posse da chave; se alguém aparece tentando agir com a senha "12" depois de a senha "13" já ter sido emitida para outra pessoa, o sistema sabe que aquela posse antiga não vale mais.',
                  ],
                ],
                en: [
                  [
                    'A monotonic counter used alongside a distributed lock to invalidate actions from a process that lost lock ownership without noticing, preventing improper execution even under network failure scenarios. Example: a sequential ticket number issued along with lock ownership; if someone shows up trying to act with ticket "12" after ticket "13" has already been issued to someone else, the system knows that old ownership no longer counts.',
                  ],
                ],
              },
            },
            {
              term: {
                pt: [
                  {
                    strong: 'Circuit breaker',
                  },
                ],
                en: [
                  {
                    strong: 'Circuit breaker',
                  },
                ],
              },
              text: {
                pt: [
                  [
                    'Padrão que interrompe temporariamente chamadas a um serviço externo detectado como indisponível, evitando desperdício de tentativas e permitindo recuperação gradual quando o serviço volta ao normal.',
                  ],
                  [
                    {
                      strong: 'Exemplo:',
                    },
                    ' um disjuntor elétrico de uma casa que desarma sozinho diante de uma sobrecarga, interrompendo o circuito antes que o problema se espalhe, em vez de deixar a fiação inteira queimar.',
                  ],
                ],
                en: [
                  [
                    "A pattern that temporarily stops calls to an external service detected as unavailable, avoiding wasted attempts and allowing gradual recovery once the service returns to normal. Example: a home's electrical circuit breaker that trips on its own when it senses an overload, cutting off the circuit before the problem spreads, instead of letting the entire wiring burn out.",
                  ],
                ],
              },
            },
            {
              term: {
                pt: [
                  {
                    strong: 'Dead-letter queue',
                  },
                ],
                en: [
                  {
                    strong: 'Dead-letter queue',
                  },
                ],
              },
              text: {
                pt: [
                  [
                    'Fila secundária para onde vão tarefas que falharam repetidamente e esgotaram suas tentativas automáticas, permitindo revisão manual em vez de descarte silencioso.',
                  ],
                  [
                    {
                      strong: 'Exemplo:',
                    },
                    ' uma carta que os Correios não conseguem entregar depois de várias tentativas não é jogada fora, ela vai parar numa central de correspondências não entregues, para alguém decidir o que fazer com ela.',
                  ],
                ],
                en: [
                  [
                    "A secondary queue where tasks that failed repeatedly and exhausted their automatic attempts get routed, allowing manual review instead of silent discard. Example: a letter the post office can't deliver after several attempts isn't thrown away, it ends up in an undeliverable-mail facility for someone to decide what to do with it.",
                  ],
                ],
              },
            },
            {
              term: {
                pt: [
                  {
                    strong: 'Soft delete',
                  },
                ],
                en: [
                  {
                    strong: 'Soft delete',
                  },
                ],
              },
              text: {
                pt: [
                  [
                    'Estratégia de remoção lógica em que um registro é marcado como removido, sem exclusão física do banco de dados, preservando histórico e auditoria.',
                  ],
                  [
                    {
                      strong: 'Exemplo:',
                    },
                    ' arquivar um e-mail em vez de excluí-lo, o e-mail some da caixa de entrada, mas continua existindo e pode ser recuperado depois, se necessário.',
                  ],
                ],
                en: [
                  [
                    'A logical deletion strategy where a record is marked removed without physical deletion from the database, preserving history and auditability. Example: archiving an email instead of deleting it, the email disappears from the inbox but still exists and can be recovered later if needed.',
                  ],
                ],
              },
            },
            {
              term: {
                pt: [
                  {
                    strong: 'Audit log',
                  },
                ],
                en: [
                  {
                    strong: 'Audit log',
                  },
                ],
              },
              text: {
                pt: [
                  [
                    'Registro histórico e imutável de eventos relevantes do sistema, usado para reconstrução de histórico e auditoria.',
                  ],
                  [
                    {
                      strong: 'Exemplo:',
                    },
                    ' o extrato bancário de uma conta, que mostra cada depósito e saque em ordem cronológica, sem que uma linha antiga possa ser apagada ou reescrita depois.',
                  ],
                ],
                en: [
                  [
                    'An immutable historical record of relevant system events, used for history reconstruction and auditing. Example: a bank account statement, showing every deposit and withdrawal in chronological order, where no old line can be erased or rewritten afterward.',
                  ],
                ],
              },
            },
            {
              term: {
                pt: [
                  {
                    strong: 'Append-only',
                  },
                ],
                en: [
                  {
                    strong: 'Append-only',
                  },
                ],
              },
              text: {
                pt: [
                  [
                    'Característica de uma estrutura de dados ou tabela que só permite adicionar novas linhas ao final, nunca alterar ou apagar linhas já existentes.',
                  ],
                  [
                    {
                      strong: 'Exemplo:',
                    },
                    ' um diário físico em que só se escreve páginas novas para frente; ninguém arranca ou reescreve uma página antiga, mesmo que o que foi escrito ali estivesse errado, a correção vira uma nova entrada.',
                  ],
                ],
                en: [
                  [
                    'A property of a data structure or table that only allows new rows to be added at the end, never altering or deleting existing ones. Example: a physical diary where you only ever write new pages going forward; nobody tears out or rewrites an old page, even if what was written there turns out to be wrong, the correction becomes a new entry instead.',
                  ],
                ],
              },
            },
            {
              term: {
                pt: [
                  {
                    strong: 'Separation of concerns',
                  },
                ],
                en: [
                  {
                    strong: 'Separation of concerns',
                  },
                ],
              },
              text: {
                pt: [
                  [
                    'Princípio de design que distribui responsabilidades distintas entre partes diferentes do sistema, reduzindo acoplamento e facilitando manutenção e testes.',
                  ],
                  [
                    {
                      strong: 'Exemplo:',
                    },
                    ' numa cozinha profissional, quem corta os ingredientes não é a mesma pessoa que finaliza o prato no fogo; cada estação tem uma responsabilidade clara, e um problema numa estação não trava as outras.',
                  ],
                ],
                en: [
                  [
                    "A design principle that distributes distinct responsibilities across different parts of a system, reducing coupling and easing maintenance and testing. Example: in a professional kitchen, the person cutting ingredients isn't the same person finishing the dish on the stove; each station has a clear responsibility, and a problem at one station doesn't stall the others.",
                  ],
                ],
              },
            },
            {
              term: {
                pt: [
                  {
                    strong: 'Máquina de estados finita',
                  },
                ],
                en: [
                  {
                    strong: 'Finite state machine',
                  },
                ],
              },
              text: {
                pt: [
                  [
                    'Modelo computacional composto por um conjunto finito de estados e regras de transição entre eles, usado para garantir que uma entidade só assuma combinações válidas de estado e contexto.',
                  ],
                  [
                    {
                      strong: 'Exemplo:',
                    },
                    ' um semáforo só pode estar em vermelho, amarelo ou verde, nunca em dois ao mesmo tempo, e a transição entre eles segue sempre a mesma ordem, nunca pulando direto de vermelho para amarelo sem passar pelo verde antes.',
                  ],
                ],
                en: [
                  [
                    'A computational model made up of a finite set of states and transition rules between them, used to guarantee that an entity only assumes valid combinations of state and context. Example: a traffic light can only be red, yellow, or green, never two at once, and it always transitions in the same order, never jumping straight from red to yellow without passing through green first.',
                  ],
                ],
              },
            },
          ],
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
