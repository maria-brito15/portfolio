import { describe, expect, it } from 'vitest';
import { COMMAND_NAMES } from './blocks';
import { candidates, closest, commonPrefix, fold } from './match';

describe('fold', () => {
  it('ignora caixa e acento', () => {
    expect(fold('Projetos')).toBe('projetos');
    expect(fold('PROJETOS')).toBe('projetos');
    expect(fold('projêtos')).toBe('projetos');
    expect(fold('Currículo')).toBe('curriculo');
  });
});

describe('candidates', () => {
  it('Projetos, PROJETOS e projêtos casam', () => {
    for (const text of ['Projetos', 'PROJETOS', 'projêtos']) {
      expect(candidates(text, 'pt')[0]).toBe('projetos');
    }
  });

  it('põe o idioma da rota primeiro, depois o outro', () => {
    expect(candidates('p', 'pt')).toEqual(['projetos', 'projects']);
    expect(candidates('p', 'en')).toEqual(['projects', 'projetos']);
  });

  it('nome igual nos dois idiomas aparece uma vez', () => {
    expect(candidates('ho', 'pt')).toEqual(['home']);
    expect(candidates('l', 'en')).toEqual(['ls']);
  });

  it('campo vazio, só espaços ou texto sem candidato não casam', () => {
    expect(candidates('', 'pt')).toEqual([]);
    expect(candidates('   ', 'en')).toEqual([]);
    expect(candidates('xyz', 'pt')).toEqual([]);
  });

  it('o nome em inglês vale na rota em português', () => {
    expect(candidates('res', 'pt')).toEqual(['resume']);
  });
});

describe('closest', () => {
  it('projt sugere projetos', () => {
    expect(closest('projt')).toBe('projetos');
    expect(COMMAND_NAMES[closest('projt')!].pt).toBe('projetos');
  });

  it('sugere por nome em inglês e ignora caixa e acento', () => {
    expect(closest('Projectz')).toBe('projetos');
    expect(closest('curriclo')).toBe('curriculo');
    expect(closest('AJUDA')).toBe('ajuda');
  });

  it('trilhas e xyz não sugerem nada', () => {
    expect(closest('trilhas')).toBeNull();
    expect(closest('xyz')).toBeNull();
  });

  it('removidos e vazio não sugerem nada', () => {
    for (const text of ['neofetch', 'fortunes', 'agora', 'setup', 'personas', 'jogos', '', '  ']) {
      expect(closest(text), text).toBeNull();
    }
  });

  it('texto curto só casa se for igual', () => {
    expect(closest('lx')).toBeNull();
    expect(closest('ls')).toBe('ls');
  });
});

describe('commonPrefix', () => {
  it('devolve o prefixo comum', () => {
    expect(commonPrefix(['projetos', 'projects'])).toBe('proje');
    expect(commonPrefix(['curriculo'])).toBe('curriculo');
  });

  it('sem palavras ou sem prefixo comum devolve vazio', () => {
    expect(commonPrefix([])).toBe('');
    expect(commonPrefix(['ajuda', 'home'])).toBe('');
  });
});
