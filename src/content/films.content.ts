// Prateleira de filmes (spec 008, T1.2). Começa vazia de propósito: nenhum filme, nota ou resenha
// entra sem a Duda informar (importador da T2.3 ou edição dela). Sem `perfil`: o link do Letterboxd
// vem da Duda (PEND-002). `historicoCompleto` só ela liga (PEND-006).
import type { ContentFilmShelf } from './schema/film';

export const films: ContentFilmShelf = {
  historicoCompleto: false,
  itens: [],
};
