import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { LanguageProvider } from '../../i18n/LanguageContext';
import { RouterProvider } from '../../router';
import RatingStars from './RatingStars';

const wrapper = ({ children }: { children: ReactNode }) => (
  <RouterProvider>
    <LanguageProvider>{children}</LanguageProvider>
  </RouterProvider>
);

afterEach(() => window.history.replaceState(null, '', '/'));

describe('RatingStars (008, T3.1, FR-006)', () => {
  it('4,5 em PT: rótulo "nota 4,5 de 5", número visível e 5 estrelas SVG', () => {
    const { container } = render(<RatingStars rating={4.5} />, { wrapper });
    const img = screen.getByRole('img', { name: 'nota 4,5 de 5' });

    expect(img).toHaveTextContent('4,5');
    expect(container.querySelectorAll('svg')).toHaveLength(5);
    expect(container.querySelectorAll('.pe-star-fill')).toHaveLength(5);
    expect(container.querySelectorAll('clipPath')).toHaveLength(1);
  });

  it('4,5 em EN: "rating 4.5 out of 5"', () => {
    window.history.replaceState(null, '', '/en');
    render(<RatingStars rating={4.5} />, { wrapper });

    expect(screen.getByRole('img', { name: 'rating 4.5 out of 5' })).toHaveTextContent('4.5');
  });

  it('0,5: uma meia estrela e quatro vazias', () => {
    const { container } = render(<RatingStars rating={0.5} />, { wrapper });

    expect(screen.getByRole('img', { name: 'nota 0,5 de 5' })).toBeInTheDocument();
    expect(container.querySelectorAll('.pe-star-fill')).toHaveLength(1);
    expect(container.querySelectorAll('clipPath')).toHaveLength(1);
  });

  it('5: cinco cheias, sem recorte', () => {
    const { container } = render(<RatingStars rating={5} />, { wrapper });

    expect(screen.getByRole('img', { name: 'nota 5 de 5' })).toBeInTheDocument();
    expect(container.querySelectorAll('.pe-star-fill')).toHaveLength(5);
    expect(container.querySelectorAll('clipPath')).toHaveLength(0);
  });

  it('sem nota nada é renderizado, nunca "0"', () => {
    const { container } = render(<RatingStars />, { wrapper });

    expect(container).toBeEmptyDOMElement();
  });

  it('duas notas com meia estrela não repartem o mesmo id de recorte', () => {
    const { container } = render(
      <>
        <RatingStars rating={3.5} />
        <RatingStars rating={2.5} />
      </>,
      { wrapper },
    );
    const ids = [...container.querySelectorAll('clipPath')].map((c) => c.id);

    expect(new Set(ids).size).toBe(2);
  });
});
