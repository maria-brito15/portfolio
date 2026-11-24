import { itemMarkerProblems, markerProblem } from './marker';

describe('markerProblem', () => {
  it.each([
    ['[nome do filme]', '"[...]"'],
    ['[REC]', '"[...]"'],
    ['TODO resenha', '"TODO"'],
    ['tbd', '"tbd"'],
    ['Fixme depois', '"Fixme"'],
    ['XXX', '"XXX"'],
    ['um placeholder aqui', '"placeholder"'],
    ['Lorem ipsum dolor', '"lorem ipsum"'],
  ])('%j é recusado', (texto, what) => {
    expect(markerProblem(texto)).toBe(`texto de exemplo (${what}) não pode ser publicado`);
  });

  it.each([
    'exemplo',
    'Todo mundo',
    'Todo mundo em pânico',
    'todo dia',
    'Um exemplo de filme',
    'placeholders',
    'XXXL',
    '[]',
    'Cidade de Deus',
  ])('%j não dispara', (texto) => {
    expect(markerProblem(texto)).toBeNull();
  });

  it('colchetes liberados só afrouxam os colchetes', () => {
    expect(markerProblem('[REC]', { allowBrackets: true })).toBeNull();
    expect(markerProblem('[REC] TODO', { allowBrackets: true })).toContain('"TODO"');
  });
});

describe('itemMarkerProblems', () => {
  const alt = { pt: 'ok', en: 'ok' };
  const item = {
    titulo: 'Filme',
    autores: ['Autora'],
    resenha: { pt: 'bom', en: 'good' },
    foto: {
      imagem: { path: '/a.png', alt, width: 1, height: 1 },
      autoria: { tipo: 'terceiros', origem: 'site', licenca: 'CC', atribuicao: 'fulano' },
    },
  };

  it('item limpo não tem problema', () => {
    expect(itemMarkerProblems(item, false)).toEqual([]);
  });

  it.each([
    ['titulo', { titulo: '[x]' }, ['titulo']],
    ['autor', { autores: ['TODO'] }, ['autores', 0]],
    ['resenha.pt', { resenha: { pt: 'TODO', en: 'ok' } }, ['resenha', 'pt']],
    ['resenha.en', { resenha: { pt: 'ok', en: '[a]' } }, ['resenha', 'en']],
    [
      'alt',
      { foto: { ...item.foto, imagem: { ...item.foto.imagem, alt: { pt: '[a]', en: 'ok' } } } },
      ['foto', 'imagem', 'alt', 'pt'],
    ],
    [
      'registro',
      { foto: { ...item.foto, autoria: { ...item.foto.autoria, licenca: 'TBD' } } },
      ['foto', 'autoria', 'licenca'],
    ],
  ])('marcador em %s', (_nome, patch, path) => {
    expect(itemMarkerProblems({ ...item, ...patch }, false).map((p) => p.path)).toEqual([path]);
  });

  it('colchetes liberados valem só para o título', () => {
    expect(itemMarkerProblems({ ...item, titulo: '[REC]' }, true)).toEqual([]);
    expect(itemMarkerProblems({ ...item, resenha: { pt: '[x]', en: 'ok' } }, true)).toHaveLength(1);
  });

  it('não objeto não gera problema (o schema do item acusa)', () => {
    expect(itemMarkerProblems(null, false)).toEqual([]);
  });
});
