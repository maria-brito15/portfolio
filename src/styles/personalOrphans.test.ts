import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// 008, T3.10: toda classe `pe-*` de personal.css é usada por algum componente (sem seletor órfão
// das classes dos componentes removidos) e nenhuma classe `pe-*` removida volta ao arquivo.
function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);

    if (statSync(p).isDirectory()) return sources(p);

    return /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name) ? [p] : [];
  });
}

describe('personal.css sem seletor órfão (008, T3.10)', () => {
  const css = readFileSync(join(process.cwd(), 'src/styles/personal.css'), 'utf8');
  const code = sources(join(process.cwd(), 'src'))
    .map((p) => readFileSync(p, 'utf8'))
    .join('\n');
  const classes = [...new Set([...css.matchAll(/\.(pe-[a-z0-9-]+)/g)].map((m) => m[1]))];

  it('há classes para conferir', () => {
    expect(classes.length).toBeGreaterThan(20);
  });

  it.each(classes)('%s é usada em src/', (cls) => {
    expect(code).toContain(cls);
  });
});
