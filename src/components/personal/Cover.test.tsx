import { render } from '@testing-library/react';
import type { ReactNode } from 'react';
import type { ShelfPhoto } from '../../content/schema/shelf';
import { toneFor } from '../../data/personal/shelf';
import { LanguageProvider } from '../../i18n/LanguageContext';
import { RouterProvider } from '../../router';
import Cover from './Cover';

const wrapper = ({ children }: { children: ReactNode }) => (
  <RouterProvider>
    <LanguageProvider>{children}</LanguageProvider>
  </RouterProvider>
);

const imagem = {
  path: '/img/teste.webp',
  alt: { pt: 'Foto de teste', en: 'Test photo' },
  width: 200,
  height: 300,
};
const propria: ShelfPhoto = { imagem, autoria: { tipo: 'propria' } };
const terceiros: ShelfPhoto = {
  imagem,
  autoria: {
    tipo: 'terceiros',
    origem: 'origem de teste',
    licenca: 'licença de teste',
    atribuicao: 'Atribuição de teste',
    verificadoEm: '2026-11-23',
  },
};

afterEach(() => window.history.replaceState(null, '', '/'));

describe('Cover (008, T3.1, FR-007)', () => {
  it('bloco tipográfico: usa o tom do item, é aria-hidden e mostra título e ano', () => {
    const { container } = render(<Cover slug="a" titulo="Titulo A" ano={2020} tom="mint" />, {
      wrapper,
    });
    const block = container.firstElementChild as HTMLElement;

    expect(block).toHaveAttribute('data-tone', 'mint');
    expect(block).toHaveAttribute('aria-hidden', 'true');
    expect(block).toHaveTextContent('Titulo A');
    expect(block).toHaveTextContent('2020');
    expect(container.querySelector('img')).toBeNull();
  });

  it('sem tom, deriva do slug de forma estável', () => {
    const { container } = render(<Cover slug="filme-x-2021" titulo="X" />, { wrapper });
    const again = render(<Cover slug="filme-x-2021" titulo="outro texto" ano={1999} />, {
      wrapper,
    });

    expect(container.firstElementChild).toHaveAttribute('data-tone', toneFor('filme-x-2021'));
    expect(again.container.firstElementChild).toHaveAttribute('data-tone', toneFor('filme-x-2021'));
  });

  it('sem ano não mostra o ano', () => {
    const { container } = render(<Cover slug="a" titulo="So titulo" />, { wrapper });

    expect(container.querySelector('.pe-shelfcover-year')).toBeNull();
  });

  it('foto própria: img local com alt, largura e altura; sem srcSet, sem legenda', () => {
    const { container } = render(<Cover slug="a" titulo="A" foto={propria} />, { wrapper });
    const img = container.querySelector('img') as HTMLImageElement;

    expect(img).toHaveAttribute('src', '/img/teste.webp');
    expect(img).toHaveAttribute('alt', 'Foto de teste');
    expect(img).toHaveAttribute('width', '200');
    expect(img).toHaveAttribute('height', '300');
    expect(img).not.toHaveAttribute('srcset');
    expect(container.querySelector('figcaption')).toBeNull();
    expect(container.querySelector('[aria-hidden]')).toBeNull();
  });

  it('foto em EN usa o alt em inglês', () => {
    window.history.replaceState(null, '', '/en');

    const { container } = render(<Cover slug="a" titulo="A" foto={propria} />, { wrapper });

    expect(container.querySelector('img')).toHaveAttribute('alt', 'Test photo');
  });

  it('foto de terceiros: legenda com a atribuição registrada', () => {
    const { container } = render(<Cover slug="a" titulo="A" foto={terceiros} />, { wrapper });

    expect(container.querySelector('figcaption')).toHaveTextContent('Atribuição de teste');
  });

  it('nenhuma URL externa no HTML da capa', () => {
    const { container } = render(<Cover slug="a" titulo="A" foto={terceiros} />, { wrapper });

    expect(container.innerHTML).not.toMatch(/https?:\/\//);
  });
});
