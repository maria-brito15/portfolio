// T3.5 (TD-025 (a), NFR-001): o terminal não entra no chunk de entrada. O `App` não o importa;
// ele só nasce em `TerminalPage`, que é carregada sob demanda.
import { readFileSync } from 'node:fs';

const read = (file: string) => readFileSync(file, 'utf8');

describe('terminal fora do primeiro acesso', () => {
  it('App.tsx não cita o terminal nem a sessão antiga', () => {
    const app = read('src/App.tsx');

    expect(app).not.toMatch(/TerminalSession|TerminalProvider|src\/terminal|from '\.\/terminal/);
  });

  it('TerminalPage é carregada sob demanda (lazyPages) e é quem monta o Terminal', () => {
    expect(read('src/pages/lazyPages.ts')).toMatch(/TerminalPage = lazy\(/);
    expect(read('src/pages/TerminalPage.tsx')).toMatch(/from '\.\.\/terminal\/Terminal'/);
  });
});
