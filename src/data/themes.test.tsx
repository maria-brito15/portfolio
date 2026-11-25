import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { bootSource, resolveTheme } from '../boot/boot';
import { renderApp } from '../test/helpers';
import { DEFAULT_THEME, findTheme, isTheme, themeName, themes } from './themes';

const attr = () => document.documentElement.getAttribute('data-theme');

beforeEach(() => {
  sessionStorage.clear();
  localStorage.clear();
  document.documentElement.setAttribute('data-theme', 'dark');
});

describe('tabela de temas', () => {
  it('encontra por id e por nome em PT/EN, sem acento e sem caixa', () => {
    expect(findTheme('ESCURO')?.id).toBe('dark');
    expect(findTheme('Dark')?.id).toBe('dark');
    expect(findTheme('claro')?.id).toBe('light');
    expect(findTheme('light')?.id).toBe('light');
    expect(findTheme('nada')).toBeUndefined();
    expect(isTheme('dark')).toBe(true);
    expect(isTheme('rosa')).toBe(false);
  });

  it('só existem dois temas, e os três extras antigos não são mais temas (D-002)', () => {
    expect(themes.map((t) => t.id).sort()).toEqual(['dark', 'light']);
    for (const old of ['dracula', 'solarized', 'amber', 'ambar']) {
      expect(isTheme(old), old).toBe(false);
      expect(findTheme(old), old).toBeUndefined();
    }
    expect(DEFAULT_THEME).toBe('light');
  });

  it('o script de boot ignora um tema antigo salvo e aplica um válido', () => {
    const script = bootSource();

    expect(script).toContain('portfolio-theme');
    document.documentElement.removeAttribute('data-theme');
    localStorage.setItem('portfolio-theme', 'dracula');
    new Function(script)();
    expect(attr()).toBe('light'); // `dracula` ignorado: segue o sistema (jsdom não tem matchMedia: claro)
    localStorage.setItem('portfolio-theme', 'dark');
    new Function(script)();
    expect(attr()).toBe('dark');
  });

  it('o boot conhece exatamente os mesmos ids da tabela de temas (TB-03)', () => {
    for (const { id } of themes) {
      // o sistema pede o outro tema: só a escolha gravada pode produzir o id
      expect(resolveTheme({ stored: id, systemDark: id === 'light' })).toBe(id);
    }
    expect(resolveTheme({ stored: 'rosa', systemDark: false })).toBe('light');
  });

  it('themeName devolve o nome no idioma e lança, sem reserva, para id desconhecido (T7.4)', () => {
    expect(themeName('dark', 'pt')).toBe('escuro');
    expect(themeName('light', 'en')).toBe('light');
    expect(() => themeName('rosa' as never, 'pt')).toThrow('tema desconhecido: rosa');
  });

  it('cada tema declara o esquema de cor certo', () => {
    expect(themes.find((t) => t.id === 'dark')?.scheme).toBe('dark');
    expect(themes.find((t) => t.id === 'light')?.scheme).toBe('light');
  });
});

describe('botão do cabeçalho (TB-05) e persistência (TB-03)', () => {
  it('o botão do cabeçalho alterna os dois temas e grava a escolha', async () => {
    const user = userEvent.setup();

    renderApp('/');

    // O terminal é uma rota sem casca (FR-041): o comando `tema` é testado nele; o botão, na casca.
    const toggle = screen.getByRole('button', { name: /^Alternar tema: / });

    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await user.click(toggle);
    expect(attr()).toBe('light');
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await user.click(toggle);
    expect(attr()).toBe('dark');
    await user.click(toggle);
    expect(attr()).toBe(DEFAULT_THEME);
    expect(localStorage.getItem('portfolio-theme')).toBe(DEFAULT_THEME);
  });

  it('um valor desconhecido (inclusive um tema antigo) cai no tema padrão', () => {
    for (const unknown of ['rosa', 'dracula']) {
      document.documentElement.setAttribute('data-theme', unknown);
      renderApp();
      expect(attr()).toBe(DEFAULT_THEME);
    }
  });
});
