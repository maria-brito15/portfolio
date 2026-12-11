// Entrada do catálogo por projeto (spec 005, T3.2): o que a 003 não tem. Uma entrada por projeto, na
// ordem de `projects.content.ts`. RECOMENDAÇÃO ADOTADA, A CONFIRMAR: nada aqui foi inventado. As
// frases (`summary`), o papel, a equipe, o estado e a demonstração são texto/fato que só a Duda dá,
// então ficam AUSENTES (o cartão não mostra frase e a ficha não mostra a linha). `scores` também
// fica ausente nos seis: ela ainda não avaliou nenhum, e "sem nota" é o estado correto de entrada.
// Para publicar uma frase ou uma nota, basta preencher o campo daqui; nenhum código muda.
import type { ContentCatalogEntry } from './schema/projectCatalog';

export const projectCatalog: ContentCatalogEntry[] = [
  { id: 'planoriza' },
  // Estado: texto do currículo da Duda (spec 011, 2026-12-10); PT é tradução, a revisar.
  { id: 'ecoshop', status: { pt: 'Em desenvolvimento', en: 'In development' } },
  { id: 'portfolio' },
  { id: 'whatsapp-dispatcher' },
  { id: 'shorturl' },
  { id: 'file-name-standardizer' },
  { id: 'juno', status: { pt: 'Em desenvolvimento ativo', en: 'Active development' } },
  { id: 'sammy', status: { pt: 'Em desenvolvimento', en: 'In development' } },
  { id: 'financeapp' },
  { id: 'tutoria' },
  { id: 'reciclaki' },
  { id: 'expense-receipt' },
  // Spec 017: frase, papel, equipe, estado e nota não informados (ausentes).
  { id: 'jogo-da-memoria' },
  { id: 'gerenciamento-de-pessoas' },
  { id: 'conta-bancaria' },
  { id: 'chatapp' },
];
