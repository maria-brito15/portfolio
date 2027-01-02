import type { Text } from '../lib/i18n';

/** Why each project exists: what was happening, and the real problem it goes after. */
export const problems: Record<string, { because: Text; solves: Text }> = {
  juno: {
    because: {
      pt: 'uma IA já faz uma tela em minutos, mas ninguém tinha onde conferir se era a tela certa',
      en: 'AI can already make a screen in minutes, but there was nowhere to check it was the right one',
    },
    solves: {
      pt: 'Descobrir que a tela está errada só depois de pronta.',
      en: 'Finding out the screen is wrong only after it is built.',
    },
  },
  sammy: {
    because: {
      pt: 'a IA programa rápido até quando ninguém combinou o que era para fazer',
      en: 'AI codes fast even when nobody has agreed on what should be done',
    },
    solves: {
      pt: 'Construir a coisa errada, depressa, e só notar no fim.',
      en: 'Building the wrong thing, quickly, and only noticing at the end.',
    },
  },
  ecoshop: {
    because: {
      pt: 'faltava um lugar só, centralizado, para encontrar produtos sustentáveis e certificados',
      en: 'there was no single place to find sustainable, certified products',
    },
    solves: {
      pt: 'Não saber em qual selo confiar, nem onde jogar fora depois.',
      en: 'Not knowing which seal to trust, or where to throw it away afterwards.',
    },
  },
  rabisco: {
    because: {
      pt: 'quem desenha todo dia nos grandes aplicativos esbarra nos mesmos problemas, e eles continuam lá',
      en: 'people who draw every day in the big apps run into the same problems, and the problems are still there',
    },
    solves: {
      pt: 'Lutar contra o aplicativo na hora de desenhar.',
      en: 'Fighting the app when you should be drawing.',
    },
  },
  reciclaki: {
    because: {
      pt: 'em 2020, menos de 1% do que Belo Horizonte recolheu foi para a reciclagem, e material que volta a circular também é renda para as cooperativas de catadores',
      en: 'in 2020, less than 1% of what Belo Horizonte collected went to recycling, and material that goes back into use is also income for waste pickers’ cooperatives',
    },
    solves: {
      pt: 'Separar o lixo em casa e não saber onde entregar.',
      en: 'Sorting your recycling at home and not knowing where to take it.',
    },
  },
  recolhe: {
    because: {
      pt: 'comida boa sobra perto de cozinhas que precisam dela, e um lado não fica sabendo do outro',
      en: 'good food is left over near kitchens that need it, and neither side hears about the other',
    },
    solves: {
      pt: 'Comida boa que estraga por falta de um aviso a tempo.',
      en: 'Good food going to waste because nobody was told in time.',
    },
  },
  sites: {
    because: {
      pt: 'quem procura um serviço no celular quer resolver logo, e a informação costuma estar espalhada',
      en: 'people looking for a service on their phone want it sorted quickly, and the details tend to be scattered',
    },
    solves: {
      pt: 'Perder cliente porque era difícil achar o preço ou chamar no WhatsApp.',
      en: 'Losing a customer because the price or the WhatsApp button was hard to find.',
    },
  },
};
