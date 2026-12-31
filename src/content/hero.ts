import type { Text } from '../lib/i18n';

const same = (text: string): Text => ({ pt: text, en: text });

export const heroCopy = {
  lines: ['Duda', 'Brito'],
  subtitle: [
    { pt: 'Gestão de projetos e pessoas', en: 'Project & People Management' },
    { pt: 'IA a favor da vida e do planeta', en: 'AI for People & the Planet' },
    { pt: 'Engenharia de software', en: 'Software Engineering' },
  ],
  /** `*word*` is set in the italic accent. */
  tagline: { pt: 'Movida a *café* e arte.', en: 'Fueled by *coffee* and art.' },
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
    [{ pt: 'Folha', en: 'Sheet' }, same('A-01')],
  ] as [Text, Text][],
  tilt: { pt: 'Ativar inclinação', en: 'Enable tilt' },
};
