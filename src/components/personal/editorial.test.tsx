import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { formatSyncDate } from '../../data/personal/curation';
import { LanguageProvider } from '../../i18n/LanguageContext';
import { personalEn, personalPt } from '../../i18n/personal';
import { RouterProvider } from '../../router';
import EditorialHeader from './EditorialHeader';
import SectionIndex from './SectionIndex';

const wrapper = ({ children }: { children: ReactNode }) => (
  <RouterProvider>
    <LanguageProvider>{children}</LanguageProvider>
  </RouterProvider>
);

afterEach(() => window.history.replaceState(null, '', '/'));

describe('EditorialHeader (CL-19)', () => {
  it('kicker, título (h1) e linha de apoio', () => {
    render(<EditorialHeader kicker="Livros" title="Estante" deck="Uma linha." tone="amber" />, {
      wrapper,
    });

    expect(screen.getByRole('heading', { level: 1, name: 'Estante' })).toBeInTheDocument();
    expect(screen.getByText('Livros')).toHaveClass('pe-kicker');
    expect(screen.getByText('Uma linha.')).toBeInTheDocument();
  });

  it('a linha de apoio é opcional', () => {
    const { container } = render(<EditorialHeader kicker="K" title="T" />, { wrapper });

    expect(container.querySelector('.pe-deck')).toBeNull();
  });
});

describe('SectionIndex (CL-19, CL-20)', () => {
  it('lista numerada 01, 02… com links para cada seção', () => {
    render(
      <SectionIndex
        label="Seções"
        items={[
          { to: '/pessoal/livros', title: 'Livros', hint: 'o que leio' },
          { to: '/pessoal/filmes', title: 'Filmes' },
        ]}
      />,
      { wrapper },
    );

    expect(screen.getByRole('navigation', { name: 'Seções' })).toBeInTheDocument();

    const links = screen.getAllByRole('link');

    expect(links.map((a) => a.getAttribute('href'))).toEqual([
      '/pessoal/livros',
      '/pessoal/filmes',
    ]);
    expect(links[0]).toHaveTextContent('01');
    expect(links[1]).toHaveTextContent('02');
    expect(screen.getByText('o que leio')).toBeInTheDocument();
  });
});

describe('formatSyncDate', () => {
  const iso = '2026-11-13T12:00:00.000Z';

  it('formata no idioma, no fuso pedido', () => {
    expect(formatSyncDate(iso, 'pt', 'UTC')).toMatch(/13.*nov.*2026.*12:00/);
    expect(formatSyncDate(iso, 'en', 'UTC')).toMatch(/Nov 13, 2026.*12:00/);
  });

  it('data inválida vira texto vazio', () => {
    expect(formatSyncDate('ontem', 'pt')).toBe('');
    expect(formatSyncDate('', 'en')).toBe('');
  });
});

describe('textos PT e EN completos (CL-26)', () => {
  it('as chaves do espaço cultural existem nos dois idiomas, com as mesmas fontes', () => {
    expect(Object.keys(personalEn.footer.sources).sort()).toEqual(
      Object.keys(personalPt.footer.sources).sort(),
    );
    expect(personalPt.rating.label('3')).not.toBe(personalEn.rating.label('3'));
  });
});

// CL-16: a folha do espaço cultural respeita o estilo único.
describe('personal.css (CL-16, CL-17)', () => {
  const css = readFileSync(join(process.cwd(), 'src/styles/personal.css'), 'utf8');

  it('nenhuma cor fora dos tokens, nenhum degradê, nenhum itálico', () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(css).not.toMatch(/rgba?\(/);
    expect(css).not.toMatch(/gradient\(/i);
    expect(css).not.toMatch(/font-style\s*:\s*italic/i);
  });

  it('não declara família de fonte própria (herda o mono)', () => {
    expect(css).not.toMatch(/font-family/);
  });

  it('títulos usam peso 700 e a lista editorial vira coluna estreita no celular', () => {
    expect(css).toMatch(/\.pe-title\s*\{[^}]*font-weight:\s*700/);
    expect(css).toMatch(
      /@media \(max-width: 720px\)[\s\S]*\.pe-entries li[\s\S]*grid-template-columns: 4\.25rem 1fr/,
    );
  });

  it('animação só dentro de prefers-reduced-motion: no-preference', () => {
    const marker = '@media (prefers-reduced-motion: no-preference)';
    const at = css.indexOf(marker);

    expect(at).toBeGreaterThan(-1);
    expect(css.slice(at)).toMatch(/animation:/);
    expect(css.slice(0, at)).not.toMatch(/animation:/);
  });
});
