import { readFile } from 'node:fs/promises';
import { codeToHtml } from 'shiki';
import type { Plugin } from 'vite';

/** `import x from './file.ts.txt?shiki'` → `{ html, text }`, highlighted while building. */
export function shiki(): Plugin {
  return {
    name: 'shiki-at-build',
    enforce: 'pre',
    async load(id) {
      if (!id.endsWith('?shiki')) return;
      const file = id.slice(0, -'?shiki'.length);
      this.addWatchFile(file);
      const text = (await readFile(file, 'utf8')).trimEnd();
      const html = await codeToHtml(text, { lang: 'ts', theme: 'github-dark-high-contrast' });
      return `export default ${JSON.stringify({ html, text })}`;
    },
  };
}
