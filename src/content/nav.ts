import { routes } from '../lib/i18n';

export const nav = {
  menu: { pt: 'Menu', en: 'Menu' },
  close: { pt: 'Fechar', en: 'Close' },
  top: { pt: 'Voltar ao topo', en: 'Back to top' },
  label: { pt: 'Páginas', en: 'Pages' },
  home: { pt: 'DB, início', en: 'DB, home' },
  links: [
    {
      to: '/',
      name: { pt: 'Palco', en: 'Stage' },
      note: { pt: 'O espetáculo inteiro', en: 'The whole show' },
      image: '/images/menu-stage.webp',
    },
    {
      to: routes.projects,
      name: { pt: 'Projetos', en: 'Projects' },
      note: { pt: 'Todos os números', en: 'Every number' },
      image: '/images/work/juno.webp',
    },
    {
      to: routes.about,
      name: { pt: 'Sobre', en: 'About' },
      note: { pt: 'Quem é quem', en: 'Who’s who' },
      image: '/images/duda.webp',
    },
    {
      to: '/#contact',
      name: { pt: 'Contato', en: 'Contact' },
      note: { pt: 'Vamos criar', en: 'Let’s build' },
      image: '/images/work/ecoshop.webp',
    },
  ],
};

export const lost = {
  title: { pt: 'Esta cena não existe.', en: 'This scene does not exist.' },
  body: {
    pt: 'O endereço mudou ou nunca entrou no roteiro.',
    en: 'The address moved, or never made it into the script.',
  },
  /** Only where the numbers are made of particles */
  play: { pt: 'Espalhe os números antes de ir.', en: 'Scatter the numbers before you go.' },
  name: { pt: 'Página não encontrada', en: 'Page not found' },
  back: { pt: 'Voltar ao início', en: 'Back to home' },
};
