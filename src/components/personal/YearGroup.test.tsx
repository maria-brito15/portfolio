import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { LanguageProvider } from '../../i18n/LanguageContext';
import { RouterProvider } from '../../router';
import YearGroup from './YearGroup';

const wrapper = ({ children }: { children: ReactNode }) => (
  <RouterProvider>
    <LanguageProvider>{children}</LanguageProvider>
  </RouterProvider>
);

afterEach(() => window.history.replaceState(null, '', '/'));

describe('YearGroup (008, T3.2, TD-006)', () => {
  it('PT: summary "2024 · 37 itens", aberto, conteúdo no HTML e nota de ordem', () => {
    const { container } = render(
      <YearGroup ano={2024} count={37} ordemIndeterminada open>
        <p>conteudo</p>
      </YearGroup>,
      { wrapper },
    );
    const details = container.querySelector('details') as HTMLDetailsElement;

    expect(container.querySelector('summary')).toHaveTextContent('2024 · 37 itens');
    expect(details.open).toBe(true);
    expect(screen.getByText('A ordem dentro do mesmo mês não é registrada.')).toBeInTheDocument();
    expect(screen.getByText('conteudo')).toBeInTheDocument();
  });

  it('fechado ainda traz o texto no HTML; sem nota quando a ordem é conhecida; summary focável', () => {
    const { container } = render(
      <YearGroup ano={2023} count={1} ordemIndeterminada={false}>
        <p>texto fechado</p>
      </YearGroup>,
      { wrapper },
    );
    const summary = container.querySelector('summary') as HTMLElement;

    expect((container.querySelector('details') as HTMLDetailsElement).open).toBe(false);
    expect(screen.getByText('texto fechado')).toBeInTheDocument();
    expect(summary).toHaveTextContent('2023 · 1 item');
    expect(container.querySelector('.pe-year-note')).toBeNull();
    summary.focus();
    expect(document.activeElement).toBe(summary);
    expect(summary).not.toHaveAttribute('tabindex', '-1');
  });

  it('EN e grupo "sem data"', () => {
    window.history.replaceState(null, '', '/en');

    const { container } = render(
      <YearGroup ano="sem-data" count={3} ordemIndeterminada>
        <p>x</p>
      </YearGroup>,
      { wrapper },
    );

    expect(container.querySelector('summary')).toHaveTextContent('No date · 3 items');
    expect(
      screen.getByText('The order within the same month is not recorded.'),
    ).toBeInTheDocument();
  });
});
