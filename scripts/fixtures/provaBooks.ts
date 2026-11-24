// Adaptador do build de prova (008, T6.1): o alias do Vite troca `books.content.ts` por este arquivo,
// que exporta o mesmo nome (`books`) com a fixture de 500 livros.
export { books500 as books } from './shelves500';
