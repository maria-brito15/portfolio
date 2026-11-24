import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { LanguageProvider } from '../../i18n/LanguageContext';
import { personalEn, personalPt } from '../../i18n/personal';
import { RouterProvider } from '../../router';
import EmptyShelf from './EmptyShelf';

const wrapper = ({ children }: { children: ReactNode }) => (
  <RouterProvider>
    <LanguageProvider>{children}</LanguageProvider>
  </RouterProvider>
);

afterEach(() => window.history.replaceState(null, '', '/'));

describe('EmptyShelf (008, T3.2, FR-010)', () => {
  it('PT: filmes e livros explicam que a estante ainda será preenchida', () => {
    const { rerender } = render(<EmptyShelf kind="films" />, { wrapper });

    expect(
      screen.getByText('Nenhum filme registrado ainda. A estante ainda será preenchida.'),
    ).toBeInTheDocument();
    rerender(<EmptyShelf kind="books" />);
    expect(
      screen.getByText('Nenhum livro registrado ainda. A estante ainda será preenchida.'),
    ).toBeInTheDocument();
  });

  it('EN', () => {
    window.history.replaceState(null, '', '/en');
    render(<EmptyShelf kind="films" />, { wrapper });

    expect(
      screen.getByText('No films logged yet. The shelf is yet to be filled.'),
    ).toBeInTheDocument();
  });
});

describe('textos do estado do livro (008, T3.2, NFR-003)', () => {
  it('cada estado tem texto nos dois idiomas, e "lendo desde" é texto', () => {
    for (const p of [personalPt, personalEn]) {
      for (const state of ['lendo', 'lido', 'quero-ler', 'abandonado'] as const) {
        expect(p.shelf.state[state].length).toBeGreaterThan(2);
      }
    }

    expect(personalPt.shelf.readingSince('mar/2026')).toBe('lendo desde mar/2026');
    expect(personalEn.shelf.readingSince('mar/2026')).toBe('reading since mar/2026');
  });
});
