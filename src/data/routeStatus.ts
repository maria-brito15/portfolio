// Estado de publicação de cada rota (TD-025 (b), DQ-017): se é rascunho (sem conteúdo: abre, mas
// fica fora do sitemap e do índice dos buscadores).
//
// Este módulo existe para que `routes.ts` NÃO importe `now`, `uses`, `data/personal/*` nem os
// arquivos de conteúdo: a tabela de rotas é lida na primeira pintura do cliente, e o estado de
// rascunho só importa para o plugin de build (Node), para a navegação e para quem monta o `<head>`
// (seoHead.ts).
//
// 008, TD-013: sem modo de integração nem sinalizador de fonte. Filmes e livros são rascunho quando a
// prateleira não tem itens; o hub, quando as duas estão vazias. O menu principal mostra `Pessoal`
// por `menu: true` (002, DQ-019), não por este módulo.
import { books } from '../content/books.content';
import { films } from '../content/films.content';
import { musicHasContent } from './personal/music';
import { theaterHasContent } from './personal/theater';
import { now } from './now';
import { aboutHasContent } from '../content/about.content';
import { uses } from './uses';
import { routes, type NavGroup, type Route } from './routes';

export interface RouteStatus {
  // Página em construção (sem conteúdo): existe e abre, mas não entra no sitemap nem no índice
  // dos buscadores.
  draft: boolean;
}

const filmsEmpty = films.itens.length === 0;
const booksEmpty = books.itens.length === 0;

// Só as rotas que podem ser rascunho; as demais valem `{ draft: false }`.
const overrides: Record<string, Partial<RouteStatus>> = {
  // Em construção (sem conteúdo em data/now.ts e data/uses.ts): fora do sitemap e do índice.
  agora: { draft: now.items.length === 0 },
  setup: { draft: uses.groups.length === 0 },
  'sobre-mim': { draft: !aboutHasContent() },
  // Espaço cultural: prateleira vazia é rascunho; música e teatro, curadoria manual vazia.
  pessoal: { draft: filmsEmpty && booksEmpty },
  'pessoal-livros': { draft: booksEmpty },
  'pessoal-filmes': { draft: filmsEmpty },
  'pessoal-musica': { draft: !musicHasContent() },
  'pessoal-teatro': { draft: !theaterHasContent() },
};

// Um objeto por rota, o mesmo a cada chamada: os testes da 008 trocam o valor para simular o site
// "no ar" e restauram depois.
const status: Record<string, RouteStatus> = Object.fromEntries(
  routes.map((r) => [r.id, { draft: false, ...overrides[r.id] }]),
);

const UNKNOWN: Readonly<RouteStatus> = { draft: false };

// Estado da rota; id desconhecido (o 404, por exemplo) não é rascunho.
export const routeStatus = (id: string): RouteStatus => status[id] ?? UNKNOWN;

export const isDraft = (id: string) => routeStatus(id).draft;

// Rota que a navegação pode mostrar: sem rascunho.
export const isListed = (r: Route) => !isDraft(r.id);

// Rotas da barra lateral de um grupo, sem rascunhos.
export const navRoutes = (group: NavGroup) =>
  routes.filter((r) => r.group === group && !r.hidden && isListed(r));
