// 008, T3.5 (TD-013): com itens na prateleira a rota sai do rascunho. O conteúdo real está vazio, então
// o teste troca os dois arquivos por exemplos (só aqui, nunca em `src/content/`).
const film = { slug: 'exemplo-2020', titulo: 'Exemplo', ano: 2020, editadoEm: '2026-01-01' };
const book = {
  slug: 'exemplo',
  titulo: 'Exemplo',
  autores: ['Autora de exemplo'],
  estado: 'lido',
  editadoEm: '2026-01-01',
};

const ALL = ['pessoal', 'pessoal-livros', 'pessoal-filmes', 'pessoal-musica', 'pessoal-teatro'];

const statusWith = async (filmItems: unknown[], bookItems: unknown[]) => {
  vi.resetModules();
  vi.doMock('../content/films.content', () => ({
    films: { historicoCompleto: false, itens: filmItems },
  }));
  vi.doMock('../content/books.content', () => ({
    books: { historicoCompleto: false, itens: bookItems },
  }));

  return import('./routeStatus');
};

afterEach(() => {
  vi.doUnmock('../content/films.content');
  vi.doUnmock('../content/books.content');
  vi.resetModules();
});

describe('routeStatus por prateleira (TD-013)', () => {
  it('com as duas vazias: filmes, livros, hub e teatro são rascunho; a música já tem instrumentos', async () => {
    const live = await statusWith([], []);

    for (const id of ALL) expect(live.routeStatus(id).draft, id).toBe(id !== 'pessoal-musica');
    expect(live.navRoutes('personal').map((r) => r.id)).not.toContain('pessoal');
  });

  it('com filmes publica filmes e hub; livros seguem em rascunho', async () => {
    const live = await statusWith([film], []);

    expect(live.routeStatus('pessoal-filmes').draft).toBe(false);
    expect(live.routeStatus('pessoal-livros').draft).toBe(true);
    expect(live.routeStatus('pessoal').draft).toBe(false);
  });

  it('com livros publica livros e hub; filmes seguem em rascunho', async () => {
    const live = await statusWith([], [book]);

    expect(live.routeStatus('pessoal-filmes').draft).toBe(true);
    expect(live.routeStatus('pessoal-livros').draft).toBe(false);
    expect(live.routeStatus('pessoal').draft).toBe(false);
    expect(live.navRoutes('personal').map((r) => r.id)).toContain('pessoal');
  });

  it('com as duas cheias publica tudo, menos o teatro (curadoria vazia)', async () => {
    const live = await statusWith([film], [book]);

    for (const id of ALL) expect(live.routeStatus(id).draft, id).toBe(id === 'pessoal-teatro');
  });
});
