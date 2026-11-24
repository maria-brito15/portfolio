import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '../../test/helpers';
import { findDirectory, routeById, terminalUrl } from '../../data/routes';
import { commandCatalog } from '../catalog';
import { complete, findCommand } from '../commands';
import { films } from '../../content/films.content';
import { books } from '../../content/books.content';
import { music } from '../../data/personal/music';
import { theater } from '../../data/personal/theater';

const input = () =>
  screen.getByRole('textbox', { name: /Linha de comando do terminal|terminal command line/i });
const log = () => document.querySelector<HTMLElement>('.term-log')!;

async function run(user: ReturnType<typeof userEvent.setup>, line: string) {
  await user.type(input(), `${line}{Enter}`);
}

beforeEach(() => {
  sessionStorage.clear();
  localStorage.removeItem('portfolio-lang');
});

// O conteúdo real está vazio; os itens abaixo existem só dentro do teste e são desfeitos.
const originalAlbums = [...music.albums];
const originalVisits = [...theater.visits];

afterEach(() => {
  films.itens.length = 0;
  books.itens.length = 0;
  music.albums.splice(0, music.albums.length, ...originalAlbums);
  theater.visits.splice(0, theater.visits.length, ...originalVisits);
});

describe('comando pessoal: inventário, Tab, ajuda e catálogo (CL-05)', () => {
  it('existe em PT e EN e é o mesmo comando', () => {
    expect(findCommand('pessoal')).toBeDefined();
    expect(findCommand('personal')).toBe(findCommand('pessoal'));
    expect(findCommand('Pessoal')).toBe(findCommand('personal'));
  });

  it('descrição e uso nos dois idiomas', () => {
    const cmd = findCommand('pessoal')!;

    for (const text of [cmd.desc, cmd.usage]) {
      expect(text!.pt.trim()).not.toBe('');
      expect(text!.en.trim()).not.toBe('');
    }
    expect(cmd.hidden).toBeFalsy();
  });

  it('o Tab completa o nome do comando', () => {
    expect(complete('pess', 'pt')).toBe('pessoal ');
    expect(complete('perso', 'en')).toBe('personal ');
  });

  it('o Tab completa a seção, em PT e EN, e lista as opções', () => {
    expect(complete('pessoal li', 'pt')).toBe('pessoal livros');
    expect(complete('pessoal fil', 'pt')).toBe('pessoal filmes');
    expect(complete('pessoal mu', 'pt')).toBe('pessoal musica');
    expect(complete('personal th', 'en')).toBe('personal theater');
    expect(complete('personal bo', 'en')).toBe('personal books');
    expect(complete('pessoal ', 'pt')).toEqual(['livros', 'filmes', 'musica', 'teatro']);
    expect(complete('personal ', 'en')).toEqual(['books', 'films', 'music', 'theater']);
  });

  it('aceita o nome da outra língua e não completa o que não existe', () => {
    expect(complete('pessoal bo', 'pt')).toBe('pessoal books');
    expect(complete('pessoal zz', 'pt')).toBe('pessoal zz');
  });

  it('depois de uma seção já completa, o Tab não inventa argumento', () => {
    expect(complete('pessoal livros ', 'pt')).toBe('pessoal livros ');
  });

  it('aparece no catálogo, na categoria de páginas', () => {
    const entry = commandCatalog().find((c) => c.id === 'pessoal');

    expect(entry?.category).toBe('pages');
    expect(entry?.names).toEqual(expect.arrayContaining(['pessoal', 'personal']));
    expect(entry?.needsArg).toBe(false);
  });

  it('a página é um diretório: cd pessoal / cd personal', () => {
    expect(findDirectory('pessoal')?.id).toBe('pessoal');
    expect(findDirectory('personal')?.id).toBe('pessoal');
    expect(findDirectory('~/personal/')?.id).toBe('pessoal');
  });

  it('"ver no terminal" das páginas leva ao comando certo', () => {
    expect(terminalUrl(routeById('pessoal')!)).toBe('/terminal?cmd=pessoal');
    expect(terminalUrl(routeById('pessoal-livros')!)).toBe('/terminal?cmd=pessoal%20livros');
    expect(terminalUrl(routeById('pessoal-teatro')!)).toBe('/terminal?cmd=pessoal%20teatro');
  });
});

describe('saída do terminal (CL-05)', () => {
  it('a ajuda lista o comando', async () => {
    const user = userEvent.setup();

    renderApp();
    await run(user, 'ajuda');

    expect(log()).toHaveTextContent('pessoal');
    expect(log()).toHaveTextContent('livros, filmes, música e teatro');
  });

  it('sem argumento: as quatro seções como atalhos, e o par ver/abrir página', async () => {
    const user = userEvent.setup();

    renderApp();
    await run(user, 'pessoal');

    // a visão é carregada sob demanda (fora do JS inicial)
    expect(await screen.findByText(/escolha uma seção/)).toBeInTheDocument();

    const buttons = [...log().querySelectorAll('.t-index-list .t-run')].map((b) => b.textContent);

    expect(buttons).toHaveLength(4);
    expect(buttons[0]).toMatch(/\[1\].*livros/);
    expect(buttons[3]).toMatch(/\[4\].*teatro/);
    expect(log().querySelector('.t-actions')).not.toBeNull();
  });

  it('clicar numa seção roda o comando dela', async () => {
    const user = userEvent.setup();

    renderApp();
    await run(user, 'pessoal');
    await user.click(screen.getAllByRole('button', { name: /livros/ })[0]);

    expect(await screen.findByText(/nada registrado ainda/)).toBeInTheDocument();
  });

  it.each(['livros', 'filmes', 'musica', 'teatro'])(
    'pessoal %s com a prateleira vazia: estado vazio, "mostrando 0 de 0", sem selo',
    async (section) => {
      const user = userEvent.setup();

      renderApp();
      await run(user, `pessoal ${section}`);

      expect(await screen.findByText(/nada registrado ainda/)).toBeInTheDocument();
      expect(log()).toHaveTextContent('mostrando 0 de 0');
      expect(log()).not.toHaveTextContent('DADOS FICTÍCIOS');
      expect(log().querySelector('.t-actions')).not.toBeNull();
    },
  );

  it('filme lido do conteúdo aparece com nota, título, ano e data; sem selo', async () => {
    const user = userEvent.setup();

    films.itens.push({
      slug: 'teste',
      titulo: 'Filme só do teste',
      ano: 2001,
      assistidoEm: { year: 2025, month: 3 },
      nota: 4,
      editadoEm: '2026-01-01',
    });
    renderApp();
    await run(user, 'pessoal filmes');

    expect(await screen.findByText(/Filme só do teste/)).toBeInTheDocument();
    expect(log()).toHaveTextContent('★★★★ Filme só do teste (2001) · mar/2025');
    expect(log()).toHaveTextContent('mostrando 1 de 1');
    expect(log()).not.toHaveTextContent('DADOS FICTÍCIOS');
  });

  it('livro lido do conteúdo: "lendo" vem antes do lido', async () => {
    const user = userEvent.setup();

    books.itens.push(
      {
        slug: 'lido',
        titulo: 'Livro lido do teste',
        autores: ['Autora A'],
        estado: 'lido',
        lidoEm: { year: 2024 },
        editadoEm: '2026-01-01',
      },
      {
        slug: 'lendo',
        titulo: 'Livro lendo do teste',
        autores: ['Autor B', 'Autor C'],
        estado: 'lendo',
        iniciadoEm: { year: 2026 },
        editadoEm: '2026-01-01',
      },
    );
    renderApp();
    await run(user, 'pessoal livros');

    await screen.findByText(/Livro lendo do teste/);

    const rows = [...log().querySelectorAll('li')].map((li) => li.textContent);

    expect(rows[0]).toBe('Livro lendo do teste — Autor B, Autor C');
    expect(rows[1]).toBe('Livro lido do teste — Autora A');
  });

  it('música e teatro leem os arquivos de dados direto', async () => {
    const user = userEvent.setup();

    music.albums.push({ id: 't', title: 'Disco só do teste', artist: 'Artista T', year: 2020 });
    theater.visits.push({ id: 't', title: 'Peça só do teste', city: 'Cidade T' });
    renderApp();
    await run(user, 'pessoal musica');
    expect(await screen.findByText(/Disco só do teste/)).toBeInTheDocument();
    await run(user, 'pessoal teatro');
    expect(await screen.findByText(/Peça só do teste/)).toBeInTheDocument();
  });

  it('o número de linhas é limitado e diz quantas há no total', async () => {
    const user = userEvent.setup();

    for (let i = 1; i <= 10; i++)
      films.itens.push({
        slug: `t${i}`,
        titulo: `Filme T${i}`,
        ano: 2000,
        editadoEm: '2026-01-01',
      });
    renderApp();
    await run(user, 'pessoal filmes');

    await screen.findByText(/Filme T1 /);
    expect(log()).toHaveTextContent('mostrando 8 de 10');
  });

  it('em inglês: nome do comando, seções e textos no idioma', async () => {
    const user = userEvent.setup();

    renderApp('/en/terminal');
    await run(user, 'personal films');

    expect(await screen.findByText(/nothing logged yet/)).toBeInTheDocument();
    expect(log()).toHaveTextContent('showing 0 of 0');
    expect(log()).not.toHaveTextContent('PLACEHOLDER DATA');
  });

  it('aceita o nome da seção na outra língua e sem acento', async () => {
    const user = userEvent.setup();

    renderApp();
    await run(user, 'pessoal MUSIC');

    expect(await screen.findByText(/nada registrado ainda/)).toBeInTheDocument();
  });

  it('seção desconhecida: diz o que não existe e reimprime as seções (erro que reensina)', async () => {
    const user = userEvent.setup();

    renderApp();
    await run(user, 'pessoal xyz');

    expect(log()).toHaveTextContent('seção "xyz" não existe');
    expect(log().querySelectorAll('.t-index-list .t-run')).toHaveLength(4);
  });

  it('argumento a mais também é erro, sem exceção', async () => {
    const user = userEvent.setup();

    renderApp();
    await run(user, 'pessoal livros extra');

    expect(log()).toHaveTextContent('não existe');
    expect(log().querySelectorAll('.t-index-list .t-run')).toHaveLength(4);
  });

  it('a URL /terminal?cmd=pessoal livros executa o comando (ver no terminal)', async () => {
    renderApp('/terminal?cmd=pessoal%20livros');

    expect(await screen.findByText(/nada registrado ainda/)).toBeInTheDocument();
  });
});

// Orçamento do JS inicial (CL-36): o comando fica leve; a visão, com o hook, as fontes de dados
// e os formatadores, só é baixada quando `pessoal` roda.
describe('peso do JS inicial (CL-36)', () => {
  const source = readFileSync(join(process.cwd(), 'src/terminal/extras/personal.tsx'), 'utf8');

  it('o comando carrega a visão sob demanda e não importa dados nem fontes', () => {
    expect(source).toMatch(/lazy\(\(\) => import\('\.\/personalView'\)\)/);
    expect(source).not.toMatch(
      /from '[^']*(hooks\/usePersonal|services\/integrations|data\/personal)/,
    );
  });
});
