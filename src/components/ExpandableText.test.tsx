// T2.1 (V-03, FR-002, TD-007): recolher e expandir por teclado, com o texto inteiro sempre no DOM.
// O CSS não roda no vitest: o recorte visual e o botão oculto sem `data-ready` são provados pela
// leitura da regra em resume.css aqui e no navegador na T5.2 (PENDENTE).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderToString } from 'react-dom/server';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RouterProvider } from '../router';
import { LanguageProvider } from '../i18n/LanguageContext';
import { ui } from '../i18n/ui';
import ExpandableText, { EXPANDABLE_TEXT_LIMIT } from './ExpandableText';

const LONG = 'x'.repeat(EXPANDABLE_TEXT_LIMIT + 1);
const SHORT = 'x'.repeat(EXPANDABLE_TEXT_LIMIT);

function Wrapped({ text }: { text: string }) {
  return (
    <RouterProvider>
      <LanguageProvider>
        <ExpandableText text={text} />
      </LanguageProvider>
    </RouterProvider>
  );
}

function renderAt(path: string, text: string) {
  window.history.replaceState(null, '', path);

  return render(<Wrapped text={text} />);
}

describe('ExpandableText', () => {
  it('começa recolhido, com o texto inteiro no DOM e aria-controls apontando para ele', () => {
    renderAt('/curriculo', LONG);

    const button = screen.getByRole('button', { name: 'Mostrar mais' });
    const body = screen.getByText(LONG);

    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(button).toHaveAttribute('aria-controls', body.id);
    expect(body).toHaveClass('clamped');
    expect(body.textContent).toBe(LONG);
  });

  it('Enter e Espaço alternam, com aria-expanded e rótulo coerentes', async () => {
    const user = userEvent.setup();

    renderAt('/curriculo', LONG);

    const body = screen.getByText(LONG);
    const button = screen.getByRole('button', { name: 'Mostrar mais' });

    button.focus();
    await user.keyboard('{Enter}');
    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(button).toHaveTextContent('Mostrar menos');
    expect(body).not.toHaveClass('clamped');
    expect(body.textContent).toBe(LONG);

    await user.keyboard(' ');
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(button).toHaveTextContent('Mostrar mais');
    expect(body).toHaveClass('clamped');
  });

  it('texto curto (no limite) não mostra botão nem recorte', () => {
    renderAt('/curriculo', SHORT);
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByText(SHORT)).not.toHaveClass('clamped');
  });

  it('rótulo nos dois idiomas vem de ui.ts', async () => {
    const user = userEvent.setup();

    renderAt('/en/resume', LONG);

    const button = screen.getByRole('button', { name: ui.en.expandable.more });

    expect(ui.en.expandable.more).toBe('Show more');
    await user.click(button);
    expect(button).toHaveTextContent(ui.en.expandable.less);
  });

  it('sem hidratação (renderToString) não há data-ready; o texto vem inteiro; com a montagem, data-ready aparece', () => {
    window.history.replaceState(null, '', '/curriculo');

    const html = renderToString(<Wrapped text={LONG} />);

    expect(html).not.toContain('data-ready');
    expect(html).toContain(LONG);
    expect(html).toContain('clamped');

    const { container } = renderAt('/curriculo', LONG);

    expect(container.querySelector('.expandable')).toHaveAttribute('data-ready');
  });

  it('o CSS liga recorte e botão só sob [data-ready] (nunca pela classe js)', () => {
    const css = readFileSync(join(process.cwd(), 'src', 'styles', 'resume.css'), 'utf8');

    expect(css).toMatch(/\.expandable-more\s*\{\s*display:\s*none;/);
    expect(css).toContain('.expandable[data-ready] .expandable-body.clamped');
    expect(css).toContain('.expandable[data-ready] .expandable-more');
    expect(css).not.toMatch(/\.js\s+\.expandable/);
    expect(css).not.toMatch(/^\.expandable-body\.clamped/m);
  });
});
