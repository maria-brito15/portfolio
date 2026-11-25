// Spec 009, T4.1 (V-13): o HTML pré-renderizado da 404 é o da 002 mais só a altura reservada do
// lançador (um `div` vazio de 44 px por CSS): nada do terminal, nenhum botão, nenhum formulário.
// Roda no projeto `unit` (Node). Só contagens e trechos curtos.
import { renderRoute } from '../src/entry-server';
import { ui } from '../src/i18n/ui';

const WRAPPER = '<div class="not-found-terminal"></div>';

describe.each([
  { path: '/xyz', lang: 'pt' as const },
  { path: '/en/xyz', lang: 'en' as const },
])('HTML da 404 $path', ({ path, lang }) => {
  it('mantém o texto da 002 e acrescenta só a altura reservada', async () => {
    const { html, status } = await renderRoute(path);

    expect(status).toBe(404);
    expect(html).toContain(ui[lang].notFound.title);
    expect(html).toContain(ui[lang].notFound.back);
    expect(html.split(WRAPPER)).toHaveLength(2);

    const rest = html.replace(WRAPPER, '');

    expect(rest).not.toContain(ui[lang].terminal.openOn404);
    expect(rest).not.toContain('not-found-terminal');
    expect(html).not.toContain('role="log"');
    expect(html).not.toContain('<form');
  });
});
