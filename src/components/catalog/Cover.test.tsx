import { render } from '@testing-library/react';
import Cover from './Cover';

describe('Cover', () => {
  it('bloco tipográfico com a inicial e o tom pelo índice; decorativo (aria-hidden)', () => {
    const { container } = render(<Cover name="EcoShop" index={7} />);
    const block = container.querySelector('.cover--block')!;

    expect(block).toHaveAttribute('data-tone', '2');
    expect(block).toHaveAttribute('aria-hidden', 'true');
    expect(block.querySelector('.cover__initial')).toHaveTextContent('E');
    expect(container.querySelector('img')).toBeNull();
  });

  it('o selo só aparece quando o dado traz', () => {
    const { container, rerender } = render(<Cover name="Planoriza" index={0} />);

    expect(container.querySelector('.cover__badge')).toBeEmptyDOMElement();
    rerender(<Cover name="Planoriza" index={0} badge="Finalista · PUC Minas" />);
    expect(container.querySelector('.cover__badge')).toHaveTextContent('Finalista · PUC Minas');
  });

  it('com imagem do dado renderiza <img> com alt, width e height', () => {
    const image = { path: '/cases/x/1.jpeg', alt: 'Tela inicial', width: 1280, height: 631 };
    const { container } = render(<Cover name="X" index={0} image={image} decorative={false} />);
    const img = container.querySelector('img')!;

    expect(img).toHaveAttribute('src', '/cases/x/1.jpeg');
    expect(img).toHaveAttribute('alt', 'Tela inicial');
    expect(img).toHaveAttribute('width', '1280');
    expect(img).toHaveAttribute('height', '631');
    expect(container.querySelector('.cover')).not.toHaveAttribute('aria-hidden');
  });

  it.each(['https://outro.invalid/a.png', '//outro.invalid/a.png', 'http://x.invalid/a.png'])(
    'imagem externa (%s) nunca vira src: cai no bloco',
    (path) => {
      const { container } = render(
        <Cover name="X" index={0} image={{ path, alt: 'a', width: 1, height: 1 }} />,
      );

      expect(container.querySelector('img')).toBeNull();
      expect(container.querySelector('.cover--block')).not.toBeNull();
    },
  );
});
