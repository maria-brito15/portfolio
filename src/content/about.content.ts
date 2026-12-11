// Página "Sobre mim" (/sobre-mim, /en/about-me; 016 v2, D-113). O texto é da Duda: enquanto `lead` não
// existir e `sections` estiver vazio, a página mostra o aviso "em construção" e fica fora do sitemap
// e do índice dos buscadores. O validador recusa texto de exemplo ("[...]", "TODO", "lorem ipsum"),
// então só entra texto de verdade.
//
// Formato (os dois idiomas são obrigatórios):
//
//   lead: { pt: 'Uma ou duas frases de abertura.', en: 'One or two opening sentences.' },
//   sections: [
//     {
//       title: { pt: 'Como cheguei aqui', en: 'How I got here' },
//       paragraphs: [{ pt: 'Parágrafo.', en: 'Paragraph.' }],
//     },
//   ],
import type { ContentAbout } from './schema/about';

export const about: ContentAbout = {
  sections: [],
};

// Fica aqui, e não no schema, para o cliente não levar o zod (routeStatus.ts importa isto).
export const aboutHasContent = (value: ContentAbout = about) =>
  value.lead !== undefined || value.sections.length > 0;
