import { COVER_TONES, coverInitial, coverTone } from './cover';

describe('coverTone', () => {
  it('é o índice declarado módulo 6, de 1 a 6; o 7º volta ao tom 1', () => {
    expect(COVER_TONES).toBe(6);
    expect([0, 1, 2, 3, 4, 5, 6, 7].map(coverTone)).toEqual([1, 2, 3, 4, 5, 6, 1, 2]);
  });

  it('não depende de filtro nem de ordem da tela: só do índice recebido', () => {
    expect(coverTone(3)).toBe(coverTone(3));
    expect(coverTone(-1)).toBe(6);
  });
});

describe('coverInitial', () => {
  it('primeira letra ou número, em maiúscula, com acento preservado', () => {
    expect(coverInitial('EcoShop')).toBe('E');
    expect(coverInitial('planoriza')).toBe('P');
    expect(coverInitial('éden')).toBe('É');
    expect(coverInitial('3D Viewer')).toBe('3');
  });

  it('pula símbolo e emoji até o primeiro alfanumérico', () => {
    expect(coverInitial('🚀 Rocket')).toBe('R');
    expect(coverInitial('@duda/portfolio')).toBe('D');
  });

  it('sem alfanumérico, o primeiro grapheme; nome vazio, vazio', () => {
    expect(coverInitial('🚀🚀')).toBe('🚀');
    expect(coverInitial('---')).toBe('-');
    expect(coverInitial('')).toBe('');
  });
});
