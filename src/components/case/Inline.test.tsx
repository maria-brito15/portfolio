// Spec 006, T4.2: a marcação do caso vira elemento React, sem HTML injetado e sem caractere especial.
import { render } from '@testing-library/react';
import { Inline } from './Inline';

describe('Inline (T4.2)', () => {
  it('texto, code, strong e em viram os elementos certos, na ordem', () => {
    const { container } = render(
      <p>
        <Inline
          value={['um ', { code: 'ports' }, ' e ', { strong: 'forte' }, ' ', { em: 'ênfase' }]}
        />
      </p>,
    );

    expect(container.innerHTML).toBe(
      '<p>um <code>ports</code> e <strong>forte</strong> <em>ênfase</em></p>',
    );
  });

  it('aninha strong > strong > em (Circuit breaker*)', () => {
    const { container } = render(
      <p>
        <Inline value={{ strong: { strong: { em: 'Circuit breaker*' } } }} />
      </p>,
    );

    expect(container.innerHTML).toBe(
      '<p><strong><strong><em>Circuit breaker*</em></strong></strong></p>',
    );
    expect(container.querySelector('em')).toHaveTextContent('Circuit breaker*');
  });

  it('`*`, `<` e tag escrita como texto são literais: nada vira elemento (EC-08, NFR-002)', () => {
    const { container } = render(
      <p>
        <Inline value={['Domain-Driven Design*, a < b e <img src=x onerror=alert(1)>']} />
      </p>,
    );

    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('em')).toBeNull();
    expect(container.querySelector('p')!.textContent).toBe(
      'Domain-Driven Design*, a < b e <img src=x onerror=alert(1)>',
    );
  });

  it('strong com lista de filhos mistura texto e marcação', () => {
    const { container } = render(
      <p>
        <Inline value={{ strong: ['a ', { em: 'b' }, ' c'] }} />
      </p>,
    );

    expect(container.innerHTML).toBe('<p><strong>a <em>b</em> c</strong></p>');
  });
});
