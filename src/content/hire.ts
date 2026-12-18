import type { Text } from '../lib/i18n';
import facts from './facts.json';

interface Reason {
  want: Text;
  /** A number already shown, with its source, in the case study it links to. */
  value: string;
  proof: Text;
  color: string;
  project: { id: string; name: string };
}

/**
 * The closing argument for recruiters. Each claim stands on something a visitor can open.
 */
export const hire = {
  label: { pt: 'Ato VIII / A audição', en: 'Act VIII / The audition' },
  title: { pt: 'Por que me *contratar*.', en: 'Why you should *hire* me.' },
  want: { pt: 'Você procura alguém que', en: 'You want someone who' },
  hint: {
    scroll: {
      pt: 'Cada item é uma prova: role para ver uma por uma, ou toque em um item para ir direto.',
      en: 'Each one comes with proof: keep scrolling to see them in turn, or tap one to jump to it.',
    },
    turn: {
      pt: 'Cada item é uma prova: elas se revezam sozinhas, ou toque em um item para ver o seu.',
      en: 'Each one comes with proof: they take turns on their own, or tap one to see it.',
    },
    tap: {
      pt: 'Cada item é uma prova: toque em um item para ver a sua.',
      en: 'Each one comes with proof: tap one to see it.',
    },
  },
  ticket: { pt: 'Audição', en: 'Audition' },
  see: { pt: 'Veja em', en: 'See it in' },
  reasons: [
    {
      want: { pt: 'pensa antes de construir', en: 'thinks before building' },
      value: String(facts.values.ecoshopDecisions),
      proof: {
        pt: 'decisões de arquitetura registradas no EcoShop, para que ninguém precise adivinhar o porquê.',
        en: 'architecture decisions on record in EcoShop, so nobody has to guess why.',
      },
      color: '#1FE08A',
      project: { id: 'ecoshop', name: 'EcoShop' },
    },
    {
      want: { pt: 'comanda a IA, e não o contrário', en: 'directs AI, not the other way round' },
      value: String(facts.values.sammyAgents),
      proof: {
        pt: 'agentes especialistas no Sammy, com aprovação humana ao longo do caminho.',
        en: 'specialist agents in Sammy, with human approval along the way.',
      },
      color: '#FFC045',
      project: { id: 'sammy', name: 'Sammy' },
    },
    {
      want: { pt: 'prova que funciona', en: 'proves that it works' },
      value: String(facts.values.junoApiTests),
      proof: {
        pt: 'testes de API passando no Juno, com CI em três sistemas operacionais.',
        en: 'API tests passing on Juno, with CI on three operating systems.',
      },
      color: '#FF4F9E',
      project: { id: 'juno', name: 'Juno' },
    },
    {
      want: { pt: 'lidera e põe a mão na massa', en: 'leads and still builds' },
      value: String(facts.values.reciclakiCommits),
      proof: {
        pt: 'commits meus no Reciclaki, liderando a parte técnica e o projeto em um time de sete.',
        en: 'commits of mine in Reciclaki, as tech lead and project manager of a team of seven.',
      },
      color: '#FF8A1F',
      project: { id: 'reciclaki', name: 'Reciclaki' },
    },
    {
      want: { pt: 'entrega para gente de verdade', en: 'ships for real people' },
      value: '3',
      proof: {
        pt: 'sites no ar para negócios de Belo Horizonte.',
        en: 'sites live for businesses in Belo Horizonte.',
      },
      color: '#35A7FF',
      project: { id: 'sites', name: 'Local Business Sites' },
    },
  ] satisfies Reason[],
  terms: {
    pt: 'Busco estágio em Engenharia de Software, remoto, híbrido ou presencial em Belo Horizonte. Início imediato.',
    en: 'Looking for a Software Engineering internship: remote, or hybrid and on-site in Belo Horizonte. Available immediately.',
  },
  close: {
    pt: 'Se é essa pessoa que falta no seu time, o *papel* é meu.',
    en: 'If that is who your team is missing, I am ready for the *part*.',
  },
  more: {
    ask: { pt: 'Quer me conhecer melhor?', en: 'Want to know more about me?' },
    text: {
      pt: 'Quem eu sou, formação, idiomas e o que faço fora do palco.',
      en: 'Who I am, education, languages, and what I do off stage.',
    },
    link: { pt: 'Conhecer a Duda', en: 'Meet Duda' },
  },
  cta: { pt: 'Vamos conversar', en: 'Let’s talk' },
  shortcut: { pt: 'Recrutando? Vá direto à audição', en: 'Hiring? Skip to the audition' },
};
