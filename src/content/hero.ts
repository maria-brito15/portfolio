import type { Text } from '../lib/i18n';

const same = (text: string): Text => ({ pt: text, en: text });

export const heroCopy = {
  lines: ['Duda', 'Brito'],
  /** Who, what and why, in one breath. `*word*` is set in the italic accent. */
  tagline: {
    pt: 'Estudante de Engenharia de Software. Construo sistemas, organizo projetos e exploro como usar IA com *propósito*.',
    en: 'Software Engineering student. I build systems, organise projects and explore how to use AI with *purpose*.',
  },
  seeking: {
    pt: 'Procuro estágio em software, produto ou projetos',
    en: 'Looking for an internship in software, product or projects',
  },
  actions: [
    { to: '#work', name: { pt: 'Ver projetos', en: 'See my work' } },
    { to: '#contact', name: { pt: 'Falar comigo', en: 'Get in touch' } },
  ],
  compiling: { pt: 'Compilando portfólio…', en: 'Compiling portfolio…' },
  coordinates: 'Lat −19.92 Lon −43.94',
  place: 'Belo Horizonte, BR',
  timeZone: 'America/Sao_Paulo',
  scroll: { pt: 'Role', en: 'Scroll' },
  /** Read on the closed curtain, one sentence at a time. */
  greeting: [
    { pt: 'Oi!', en: 'Hi!' },
    {
      pt: 'Antes de tudo: eu amo *musicais*, e este site é inspirado neles.',
      en: 'Before anything else: I’m a *musical lover*, and this site is based on that.',
    },
    { pt: 'Estes são os meus favoritos.', en: 'These are my favourites.' },
  ],
  skip: { pt: 'Pular abertura', en: 'Skip intro' },
  hiring: { pt: 'Estou recrutando', en: 'I’m hiring' },
  /** Title block of the drawing around the name */
  sheet: [
    [
      { pt: 'Projeto', en: 'Project' },
      { pt: 'Portfólio', en: 'Portfolio' },
    ],
    [{ pt: 'Desenho', en: 'Drawn by' }, same('Duda Brito')],
    [{ pt: 'Escala', en: 'Scale' }, same('1 : 1 px')],
    [
      { pt: 'Em favor de', en: 'In favour of' },
      { pt: 'Gente e planeta', en: 'People & planet' },
    ],
  ] as [Text, Text][],
  tilt: { pt: 'Ativar inclinação', en: 'Enable tilt' },
};
