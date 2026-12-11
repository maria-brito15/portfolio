import { z } from 'zod';
import type { Localized } from '../../types';
import { LocalizedTextSchema } from './localized';
import { withNoPlaceholders } from './placeholder';

// Página "Sobre mim" (016 v2, D-113): uma abertura curta e seções com título e parágrafos, tudo nos
// dois idiomas. Vazia, a página mostra o aviso "em construção" e fica fora do sitemap e do índice.
export interface ContentAbout {
  lead?: Localized;
  sections: { title: Localized; paragraphs: Localized[] }[];
}

export const AboutSchema = withNoPlaceholders(
  z.strictObject({
    lead: LocalizedTextSchema.optional(),
    sections: z.array(
      z.strictObject({
        title: LocalizedTextSchema,
        paragraphs: z.array(LocalizedTextSchema).min(1, 'seção sem parágrafo'),
      }),
    ),
  }),
) as unknown as z.ZodType<ContentAbout>;
