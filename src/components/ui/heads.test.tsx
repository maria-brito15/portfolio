import { render, screen } from '@testing-library/react';
import PageHead from './PageHead';
import SectionHead from './SectionHead';
import { RouterProvider } from '../../router';

// Spec 016, FR-001 e D-003: os dois cabeçalhos são só apresentação, com a hierarquia certa.
describe('PageHead e SectionHead', () => {
  it('PageHead: um h1 com o id, sobretítulo, introdução e ações só quando vêm', () => {
    const { container, rerender } = render(<PageHead id="p" title="Projetos" />);

    expect(screen.getByRole('heading', { level: 1, name: 'Projetos' })).toHaveAttribute('id', 'p');
    expect(container.querySelector('.kicker')).toBeNull();
    expect(container.querySelector('.page-head__lead')).toBeNull();

    rerender(
      <PageHead
        id="p"
        title="Projetos"
        kicker="Acervo"
        lead="Doze projetos"
        actions={<a href="/x">x</a>}
      />,
    );
    expect(screen.getByText('Acervo')).toHaveClass('kicker');
    expect(screen.getByText('Doze projetos')).toHaveClass('page-head__lead');
    expect(screen.getByRole('link', { name: 'x' })).toBeInTheDocument();
  });

  it('SectionHead: h2 por padrão, h3 quando pedido, link "mais" opcional', () => {
    const { rerender } = render(
      <RouterProvider initial="/">
        <SectionHead id="s" title="Em cartaz" more={{ to: '/projetos', label: 'Todos' }} />
      </RouterProvider>,
    );

    expect(screen.getByRole('heading', { level: 2, name: 'Em cartaz' })).toHaveAttribute('id', 's');
    expect(screen.getByRole('link', { name: 'Todos' })).toHaveAttribute('href', '/projetos');

    rerender(
      <RouterProvider initial="/">
        <SectionHead id="s" title="Em cartaz" as="h3" />
      </RouterProvider>,
    );
    expect(screen.getByRole('heading', { level: 3 })).toBeInTheDocument();
    expect(screen.queryByRole('link')).toBeNull();
  });
});
