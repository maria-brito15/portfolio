import type { Text } from '../lib/i18n';
import facts from './facts.json';

interface Point {
  title: Text;
  text: Text;
  /** Where to check it: a project page. */
  project?: { id: string; name: string };
}

/**
 * Both sides of hiring Duda. Every "yes" can be checked, and every "not yet" is a limit
 * that the project pages already admit.
 */
export const hire = {
  label: { pt: 'Ato VIII / A audição', en: 'Act VIII / The audition' },
  title: { pt: 'Vale a pena me *contratar*?', en: 'Should you *hire* me?' },
  intro: {
    pt: 'Depende do que você precisa. Aqui estão os dois lados, para você decidir com calma.',
    en: 'It depends on what you need. Here are both sides, so you can decide for yourself.',
  },
  see: { pt: 'Conferir em', en: 'Check it in' },
  yes: {
    title: { pt: 'Sim, se você quer…', en: 'Yes, if you want…' },
    points: [
      {
        title: { pt: 'alguém que pergunta antes de fazer', en: 'someone who asks before building' },
        text: {
          pt: `Eu gosto de entender o problema, questionar se vale a pena e deixar escrito o porquê. No EcoShop são ${facts.values.ecoshopDecisions} decisões anotadas.`,
          en: `I like to understand the problem, question whether it is worth solving and write down the why. EcoShop has ${facts.values.ecoshopDecisions} decisions on record.`,
        },
        project: { id: 'ecoshop', name: 'EcoShop' },
      },
      {
        title: {
          pt: 'alguém que organiza e também programa',
          en: 'someone who organises and also codes',
        },
        text: {
          pt: 'No Reciclaki éramos sete. Eu liderei a parte técnica, organizei o projeto e programei junto.',
          en: 'There were seven of us on Reciclaki. I led the technical side, organised the project and coded along.',
        },
        project: { id: 'reciclaki', name: 'Reciclaki' },
      },
      {
        title: {
          pt: 'alguém que já entregou fora da faculdade',
          en: 'someone who has delivered outside university',
        },
        text: {
          pt: 'Fiz o site de três negócios de Belo Horizonte, e dois estão no ar.',
          en: 'I made the websites of three businesses in Belo Horizonte, and two are live.',
        },
        project: { id: 'sites', name: 'Local Business Sites' },
      },
    ] satisfies Point[],
  },
  no: {
    title: { pt: 'Ainda não, se você precisa de…', en: 'Not yet, if you need…' },
    points: [
      {
        title: { pt: 'anos de experiência', en: 'years of experience' },
        text: {
          pt: 'Sou estudante de Engenharia de Software e procuro estágio. Já liderei um time na faculdade, mas ainda não em uma empresa.',
          en: 'I am a Software Engineering student looking for an internship. I have led a team at university, but not yet at a company.',
        },
      },
      {
        title: {
          pt: 'alguém que já cuidou de um sistema enorme',
          en: 'someone who has run a huge system',
        },
        text: {
          pt: 'Meus projetos ainda são pequenos em uso. O Reciclaki roda com dados de demonstração, e a Juno, por enquanto, é usada por mim nos meus projetos pessoais.',
          en: 'My projects are still small in use. Reciclaki runs on demo data, and for now Juno is used by me, in my personal projects.',
        },
      },
      {
        title: { pt: 'alguém que não use IA', en: 'someone who does not use AI' },
        text: {
          pt: 'Eu uso, e bastante. O código deste site foi escrito por IA. A especificação, a conferência e a responsabilidade são minhas.',
          en: 'I use it, a lot. The code of this website was written by AI. The specification, the checking and the responsibility are mine.',
        },
      },
    ] satisfies Point[],
  },
  want: { pt: 'O que eu procuro', en: 'What I am looking for' },
  terms: {
    pt: 'Um estágio em software, produto ou projetos, em qualquer área em que eu possa aprender a construir e a conduzir fazendo isso de verdade. Se envolver IA, sustentabilidade ou impacto social, melhor ainda. Remoto, ou híbrido e presencial em Belo Horizonte. Posso começar já.',
    en: 'An internship in software, product or projects, in any field where I can learn to build and to lead by actually doing it. Even better if it involves AI, sustainability or social impact. Remote, or hybrid and on-site in Belo Horizonte. I can start right away.',
  },
  more: {
    ask: { pt: 'Quer me conhecer melhor?', en: 'Want to know more about me?' },
    text: {
      pt: 'Quem eu sou, formação, idiomas e o que faço fora do palco.',
      en: 'Who I am, education, languages, and what I do off stage.',
    },
    link: { pt: 'Conhecer a Duda', en: 'Meet Duda' },
  },
  cta: { pt: 'Me escreva', en: 'Write to me' },
  shortcut: { pt: 'Recrutando? Vá direto à audição', en: 'Hiring? Skip to the audition' },
};
