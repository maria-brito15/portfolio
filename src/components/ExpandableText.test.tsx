import { readFileSync } from 'node:fs';
import { renderToString } from 'react-dom/server';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { RouterProvider } from '../router';
import { LanguageProvider } from '../i18n/LanguageContext';
import ExpandableText, { EXPANDABLE_LIMIT } from './ExpandableText';

const LONG = 'palavra '.repeat(40).trim();
const SHORT = 'texto curto';

function Providers({ children }: { children: ReactNode }) {
  return (
    <RouterProvider>
      <LanguageProvider>{children}</LanguageProvider>
    </RouterProvider>
  );
}

function renderAt(path: string, text = LONG) {
  window.history.replaceState(null, '', path);

  return render(<ExpandableText id="desc" text={text} />, { wrapper: Providers });
}

describe('ExpandableText (spec 007, T2.1, FR-002, TD-007)', () => {
  it('nasce recolhido: botão com aria-expanded=false ligado ao parágrafo por aria-controls', () => {
    renderAt('/curriculo');

    const button = screen.getByRole('button', { name: 'Mostrar mais' });
    const paragraph = document.getElementById('desc')!;

    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(button).toHaveAttribute('aria-controls', 'desc');
    expect(paragraph).toHaveClass('clamped');
  });

  it('Enter e Espaço alternam, com aria-expanded e rótulo coerentes', async () => {
    const user = userEvent.setup();

    renderAt('/curriculo');

    const button = screen.getByRole('button', { name: 'Mostrar mais' });

    button.focus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: 'Mostrar menos' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    expect(document.getElementById('desc')).not.toHaveClass('clamped');
    await user.keyboard(' ');
    expect(screen.getByRole('button', { name: 'Mostrar mais' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    expect(document.getElementById('desc')).toHaveClass('clamped');
  });

  it('texto curto (até o limite) não mostra botão nem recorte', () => {
    renderAt('/curriculo', SHORT);
    expect(screen.queryByRole('button')).toBeNull();
    expect(document.getElementById('desc')).not.toHaveClass('clamped');
    expect(SHORT.length).toBeLessThanOrEqual(EXPANDABLE_LIMIT);
  });

  it('o texto completo está sempre no DOM, recolhido ou não (árvore de acessibilidade)', async () => {
    const user = userEvent.setup();

    renderAt('/curriculo');
    expect(document.getElementById('desc')).toHaveTextContent(LONG);
    await user.click(screen.getByRole('button'));
    expect(document.getElementById('desc')).toHaveTextContent(LONG);
  });

  it('rótulos em inglês em /en/resume', () => {
    renderAt('/en/resume');
    expect(screen.getByRole('button', { name: 'Show more' })).toBeInTheDocument();
  });

  it('depois de montar, o contêiner ganha data-ready (liga o recorte e o botão no CSS)', () => {
    renderAt('/curriculo');
    expect(document.querySelector('.xt')).toHaveAttribute('data-ready');
  });

  it('pacote não hidratado: o HTML do servidor traz texto inteiro, classe e botão, sem data-ready', () => {
    window.history.replaceState(null, '', '/curriculo');

    const html = renderToString(
      <Providers>
        <ExpandableText id="desc" text={LONG} />
      </Providers>,
    );

    expect(html).toContain(LONG);
    expect(html).toContain('clamped');
    expect(html).toContain('aria-expanded="false"');
    expect(html).not.toContain('data-ready');
  });

  it('o CSS só recorta e só mostra o botão sob [data-ready] (a prova visual é o e2e da T5.2)', () => {
    const css = readFileSync('src/styles/resume.css', 'utf8');

    expect(css).toMatch(/\.xt\[data-ready\]\s+\.xp-desc\.clamped\s*\{[^}]*line-clamp/);
    expect(css).toMatch(/\.xt\s+\.xp-more\s*\{\s*display:\s*none/);
    expect(css).toMatch(/\.xt\[data-ready\]\s+\.xp-more\s*\{\s*display:\s*inline-block/);
    // Nenhuma regra de recorte fica fora de [data-ready] e a classe `js` do <html> não é usada.
    expect(css).not.toMatch(/\.js\s+\.xp-/);
    expect(css).not.toMatch(/(^|\n)\.xp-desc\.clamped\s*\{/);
  });
});
