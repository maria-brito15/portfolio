// Entrada do catálogo por projeto (spec 005, T3.2): o que a 003 não tem. Uma entrada por projeto, na
// ordem de `projects.content.ts`. RECOMENDAÇÃO ADOTADA, A CONFIRMAR: nada aqui foi inventado. As
// frases (`summary`), o papel, a equipe, o estado e a demonstração são texto/fato que só a Duda dá,
// então ficam AUSENTES (o cartão não mostra frase e a ficha não mostra a linha). `scores` também
// fica ausente nos seis: ela ainda não avaliou nenhum, e "sem nota" é o estado correto de entrada.
// Para publicar uma frase ou uma nota, basta preencher o campo daqui; nenhum código muda.
import type { ContentCatalogEntry } from './schema/projectCatalog';

export const projectCatalog: ContentCatalogEntry[] = [
  { id: 'planoriza' },
  { id: 'ecoshop' },
  { id: 'portfolio' },
  { id: 'whatsapp-dispatcher' },
  { id: 'shorturl' },
  { id: 'file-name-standardizer' },
];
