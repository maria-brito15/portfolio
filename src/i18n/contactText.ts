// Textos de interface do contato e do formulário (spec 007, T1.2, T2.4, T2.5). Ficam fora de `ui.ts` de
// propósito (mesma razão do `catalogText.ts` da 005): `ui.ts` está no chunk de entrada e este bloco só é
// preciso na página de contato. Os números dos limites vêm de `CONTACT_LIMITS` por interpolação; nenhum
// limite é digitado aqui. A paridade PT/EN é testada em `contactText.test.ts`.
import type { Lang } from '../types';
import { CONTACT_LIMITS } from '../utils/validateContact';

const { name, message } = CONTACT_LIMITS;

export const contactText = {
  pt: {
    // Rótulo e título de `/contato`: o texto que o site já mostrava (`contact.label` e `contact.title` de
    // `src/data/portfolio.tsx`), migrado sem alteração de palavras. O destaque (`<em>`) é a parte do meio; o "?" fica fora do itálico nos dois idiomas.
    label: 'Contato',
    titlePre: 'Vamos ',
    titleEm: 'conversar',
    titlePost: '?',
    // Frase de abertura de `/contato`: texto de interface que o site já mostrava (`contact.text` de
    // `src/data/portfolio.tsx`), migrado sem alteração (design v1.2, G-02c).
    intro:
      'Se tiver alguma oportunidade, colaboração ou projeto que ache que combina comigo, me chama.',
    channelsTitle: 'Canais diretos',
    replyNote: 'Respondo por e-mail.',
    channels: { email: 'E-mail', linkedin: 'LinkedIn', github: 'GitHub' },
    form: {
      title: 'Ou mande uma mensagem por aqui',
      name: 'Nome',
      email: 'E-mail',
      message: 'Mensagem',
      namePlaceholder: 'Seu nome',
      emailPlaceholder: 'voce@exemplo.com',
      messagePlaceholder: 'Escreva sua mensagem',
      send: 'Enviar mensagem',
      sending: 'Enviando…',
      counter: (used: number) => `${used} / ${message.max}`,
      errors: {
        nameRequired: 'Informe seu nome.',
        nameShort: `O nome deve ter pelo menos ${name.min} caracteres.`,
        nameLong: (over: number) => `Passou do limite em ${over} caracteres.`,
        emailRequired: 'Informe seu e-mail.',
        emailInvalid: 'Informe um e-mail válido, como nome@exemplo.com.',
        emailLong: (over: number) => `Passou do limite em ${over} caracteres.`,
        messageRequired: 'Escreva uma mensagem.',
        messageShort: `A mensagem deve ter pelo menos ${message.min} caracteres.`,
        messageLong: (over: number) => `Passou do limite em ${over} caracteres.`,
      },
      success: 'Mensagem enviada! Obrigada pelo contato, respondo assim que puder.',
      failure:
        'Não foi possível enviar a mensagem agora. Tente de novo em instantes ou escreva para',
      network:
        'Sem conexão com a internet ou com o serviço de e-mail. Verifique sua rede e tente de novo, ou escreva para',
      rateLimited:
        'Você acabou de enviar uma mensagem. Aguarde alguns segundos para enviar outra, ou escreva para',
      notConfigured:
        'O envio pelo formulário ainda não está ativo neste site. Enquanto isso, escreva diretamente para',
      fallback: 'O formulário precisa de JavaScript. Escreva direto para',
    },
  },
  en: {
    label: 'Contact',
    titlePre: "Let's ",
    titleEm: 'talk',
    titlePost: '?',
    intro:
      "If you've got an opportunity, a collaboration, or a project that seems like a fit, reach out.",
    channelsTitle: 'Direct channels',
    replyNote: 'I reply by email.',
    channels: { email: 'Email', linkedin: 'LinkedIn', github: 'GitHub' },
    form: {
      title: 'Or send a message here',
      name: 'Name',
      email: 'Email',
      message: 'Message',
      namePlaceholder: 'Your name',
      emailPlaceholder: 'you@example.com',
      messagePlaceholder: 'Write your message',
      send: 'Send message',
      sending: 'Sending…',
      counter: (used: number) => `${used} / ${message.max}`,
      errors: {
        nameRequired: 'Please enter your name.',
        nameShort: `Your name must have at least ${name.min} characters.`,
        nameLong: (over: number) => `Over the limit by ${over} characters.`,
        emailRequired: 'Please enter your email.',
        emailInvalid: 'Please enter a valid email, like name@example.com.',
        emailLong: (over: number) => `Over the limit by ${over} characters.`,
        messageRequired: 'Please write a message.',
        messageShort: `Your message must have at least ${message.min} characters.`,
        messageLong: (over: number) => `Over the limit by ${over} characters.`,
      },
      success: "Message sent! Thanks for reaching out, I'll reply as soon as I can.",
      failure: "The message couldn't be sent right now. Please try again shortly or write to",
      network:
        'No connection to the internet or to the email service. Check your network and try again, or write to',
      rateLimited:
        'You just sent a message. Please wait a few seconds before sending another, or write to',
      notConfigured:
        "Sending through this form isn't enabled on this site yet. In the meantime, write directly to",
      fallback: 'The form needs JavaScript. Write directly to',
    },
  },
} as const;

export type ContactText = (typeof contactText)[Lang];
