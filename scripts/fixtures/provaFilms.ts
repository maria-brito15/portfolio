// Adaptador do build de prova (008, T6.1): o alias do Vite troca `films.content.ts` por este arquivo,
// que exporta o mesmo nome (`films`) com a fixture de 500 filmes.
export { films500 as films } from './shelves500';
