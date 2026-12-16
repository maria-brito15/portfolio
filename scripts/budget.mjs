// Fails when the JS needed before the WebGL chunk goes over the budget (gzip).
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const LIMIT_KB = 150;
const manifest = JSON.parse(readFileSync('dist/.vite/manifest.json', 'utf8'));
const seen = new Set();
const visit = (key) => {
  if (seen.has(key)) return;
  seen.add(key);
  for (const dep of manifest[key].imports ?? []) visit(dep);
};
// The entry plus what it waits for before showing the home page.
visit('index.html');
visit('src/pages/Home.tsx');
visit('src/components/nav/Nav.tsx');

const kb = (file) => gzipSync(readFileSync(`dist/${file}`)).length / 1024;
let total = 0;
for (const key of seen) {
  const { file } = manifest[key];
  if (!file.endsWith('.js')) continue;
  total += kb(file);
  console.log(`${kb(file).toFixed(1).padStart(7)} KB  ${file}`);
}
console.log(`initial JS ${total.toFixed(1)} KB gzip / ${LIMIT_KB} KB`);
if (total > LIMIT_KB) process.exit(1);
