import { diffKeys, parityLine } from '../../scripts/parity';
import { ui } from '../i18n/ui';
import { COMMAND_IDS } from './blocks';

const pt = ui.pt.terminal;
const en = ui.en.terminal;

// Todas as frases do bloco, inclusive as das funções, com argumentos de exemplo.
function phrases(block: typeof pt): string[] {
  const { descriptions, usage, notFound, didYouMean, ...plain } = block;

  return [
    ...Object.values(plain),
    ...Object.values(descriptions),
    usage('x'),
    notFound('x'),
    didYouMean('x'),
  ];
}

describe('texto do terminal novo: paridade PT/EN (FR-008, V-09)', () => {
  it('as chaves de ui.pt.terminal e ui.en.terminal são as mesmas, sem texto vazio', () => {
    expect(diffKeys(pt, en).map((p) => parityLine('src/i18n/ui.ts › terminal', p))).toEqual([]);
  });

  it.each([
    ['pt', pt],
    ['en', en],
  ] as const)('%s: nenhuma frase vazia nem com "bash:"', (_lang, block) => {
    for (const text of phrases(block)) {
      expect(text.trim()).not.toBe('');
      expect(text.toLowerCase()).not.toContain('bash:');
    }
  });

  it('há uma descrição para cada um dos oito comandos, nos dois idiomas', () => {
    expect(COMMAND_IDS.length).toBe(8);
    expect(Object.keys(pt.descriptions).sort()).toEqual([...COMMAND_IDS].sort());
    expect(Object.keys(en.descriptions).sort()).toEqual([...COMMAND_IDS].sort());
  });

  it('as frases com argumento usam o argumento e dão a dica de ajuda no idioma certo', () => {
    expect(pt.notFound('abrir')).toBe('abrir: comando não encontrado. Digite “ajuda”.');
    expect(en.notFound('open')).toBe('open: command not found. Type “help”.');
    expect(pt.didYouMean('projetos')).toBe('Quis dizer “projetos”?');
    expect(en.didYouMean('projects')).toBe('Did you mean “projects”?');
    expect(pt.usage('projetos')).toBe('uso: projetos');
    expect(en.usage('projects')).toBe('usage: projects');
  });

  it('o bloco não guarda texto de conteúdo (nome, projetos, canais)', () => {
    const all = [...phrases(pt), ...phrases(en)].join('\n').toLowerCase();

    for (const word of ['duda', 'maria', 'brito', '@', 'github.com', 'linkedin.com']) {
      expect(all).not.toContain(word);
    }
  });
});
