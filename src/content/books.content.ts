// Prateleira de livros (spec 008, T1.2). Começa vazia de propósito: nenhum livro, nota ou resenha
// entra sem a Duda informar. Sem `perfil`: o link vem da Duda (PEND-002). `historicoCompleto` só
// ela liga (PEND-006).
import type { ContentBookShelf } from './schema/book';

export const books: ContentBookShelf = {
  historicoCompleto: false,
  itens: [],
};
