// Quem importa o conteúdo novo (003, T5.1, TD-002, NFR-001): nesta spec nenhuma página o lê, então o
// JavaScript do navegador não muda. Só o `registry` e os schemas rodam em Node (verify e build).
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const NEW_FILES = [
  'projects',
  'experiences',
  'academics',
  'skills',
  'resume',
  'contact',
  'now',
  'uses',
  'rubric',
  'projectCatalog',
].map((name) => `${name}.content`);

// Spec 005 (T1.7, G-03): só estes arquivos de fora de `src/content/` podem importar o conteúdo do
// catálogo. O adaptador junta os arquivos; as duas páginas do catálogo chamam o adaptador.
const CATALOG_READERS = [
  'src/catalog/projectView.ts',
  'src/pages/Projects.tsx',
  'src/pages/ProjectDetail.tsx',
];

// Spec 007 (T2.2): a página do currículo lê o conteúdo da 003 (FR-001). Cada página nova da 007 que o
// ler entra aqui (T2.3: Academics.tsx; T2.4: Contact.tsx; T2.7: InfoPages.tsx), na mesma regra da 005.
const RESUME_READERS = [
  'src/pages/Resume.tsx',
  'src/pages/InfoPages.tsx',
  'src/pages/Academics.tsx',
  'src/pages/Contact.tsx',
];

// Spec 008 (T3.3): as páginas da prateleira leem o conteúdo da 008 direto (FR-001). Books.tsx entrou
// na T3.4; routeStatus.ts e o hub, na T3.5.
const SHELF_READERS = [
  'src/pages/personal/Films.tsx',
  'src/pages/personal/Books.tsx',
  'src/pages/personal/PersonalHub.tsx',
  'src/data/routeStatus.ts',
];

// Spec 004 (TD-001): a home lê a foto de `contact.content` (FR-002).
const HOME_READERS = ['src/pages/Home.tsx'];

// 016 v2 (D-113): a página "Sobre mim" lê o próprio conteúdo e a foto de `contact.content`.
const ABOUT_READERS = ['src/pages/About.tsx'];

// Spec 009 (T1.3, TD-008): `sources.ts` é o único arquivo do terminal que lê o conteúdo.
const TERMINAL_READERS = ['src/terminal/sources.ts'];

interface SourceFile {
  path: string;
  source: string;
}

// `import type` não vai ao navegador; qualquer outro import dos alvos abaixo, sim.
const STATIC_IMPORT = /import\s+(?!type\b)[^;]*?from\s*['"]([^'"]+)['"]/g;
const SIDE_EFFECT_IMPORT = /import\s*['"]([^'"]+)['"]/g;
const DYNAMIC_IMPORT = /import\(\s*['"]([^'"]+)['"]\s*\)/g;

function importedPaths(source: string): string[] {
  return [STATIC_IMPORT, SIDE_EFFECT_IMPORT, DYNAMIC_IMPORT].flatMap((re) =>
    [...source.matchAll(re)].map((m) => m[1]!),
  );
}

function isForbiddenTarget(spec: string): boolean {
  const tail = spec.split('/').slice(-1)[0] ?? '';

  return (
    tail === 'registry' ||
    NEW_FILES.includes(tail) ||
    /(^|\/)content\/schema(\/|$)/.test(spec) ||
    /(^|\/)schema\/[a-zA-Z]+$/.test(spec)
  );
}

/** Arquivos de `src/` (fora de `src/content/` e dos testes) que importam o conteúdo novo. */
export function forbiddenImporters(files: readonly SourceFile[]): string[] {
  return files
    .filter(
      (f) =>
        !f.path.startsWith('src/content/') &&
        !/\.test\.tsx?$/.test(f.path) &&
        !CATALOG_READERS.includes(f.path) &&
        !RESUME_READERS.includes(f.path) &&
        !SHELF_READERS.includes(f.path) &&
        !TERMINAL_READERS.includes(f.path) &&
        !HOME_READERS.includes(f.path) &&
        !ABOUT_READERS.includes(f.path),
    )
    .flatMap((f) =>
      importedPaths(f.source)
        .filter(isForbiddenTarget)
        .map((spec) => `${f.path} importa "${spec}" (conteúdo novo, ainda sem página que o leia)`),
    );
}

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);

    if (statSync(full).isDirectory()) return walk(full);

    return /\.tsx?$/.test(name) ? [full] : [];
  });
}

describe('importadores do conteúdo novo', () => {
  it('nenhum arquivo de src/ fora de src/content/ importa o registro, os schemas ou os 8 arquivos novos', () => {
    const root = process.cwd();
    const files = walk(join(root, 'src')).map((full) => ({
      path: relative(root, full).split(sep).join('/'),
      source: readFileSync(full, 'utf8'),
    }));

    expect(files.length).toBeGreaterThan(50);
    expect(forbiddenImporters(files)).toEqual([]);
  });

  it('caso negativo: uma página que importa o registro é acusada', () => {
    const files = [
      { path: 'src/pages/Falsa.tsx', source: "import { registry } from '../content/registry';" },
    ];

    expect(forbiddenImporters(files)).toEqual([
      'src/pages/Falsa.tsx importa "../content/registry" (conteúdo novo, ainda sem página que o leia)',
    ]);
  });

  it('caso negativo: importar um dos 8 arquivos novos, estático ou dinâmico, é acusado', () => {
    const files = [
      {
        path: 'src/pages/A.tsx',
        source: "import { projects } from '../content/projects.content';",
      },
      { path: 'src/pages/B.tsx', source: "const m = await import('../content/resume.content');" },
    ];

    expect(forbiddenImporters(files)).toHaveLength(2);
  });

  it('`import type` não conta (some no build) e o conteúdo da 002 (credits) é livre', () => {
    const files = [
      {
        path: 'src/pages/C.tsx',
        source: "import type { ContentProject } from '../content/schema/project';",
      },
      {
        path: 'src/components/F.tsx',
        source: "import { credits } from '../content/credits.content';",
      },
      { path: 'src/components/G.tsx', source: "import { pick } from '../content/pick';" },
    ];

    expect(forbiddenImporters(files)).toEqual([]);
  });

  it('spec 005: só o adaptador e as duas páginas do catálogo podem importar o conteúdo dele', () => {
    const source = "import { projects } from '../content/projects.content';";

    expect(
      forbiddenImporters([
        { path: 'src/catalog/projectView.ts', source },
        { path: 'src/pages/Projects.tsx', source },
        { path: 'src/pages/ProjectDetail.tsx', source },
      ]),
    ).toEqual([]);
    expect(forbiddenImporters([{ path: 'src/pages/Falsa.tsx', source }])).toHaveLength(1);
    expect(
      forbiddenImporters([
        {
          path: 'src/pages/Outra.tsx',
          source: "import { rubric } from '../content/rubric.content';",
        },
      ]),
    ).toHaveLength(1);
  });

  it('spec 007: a página do currículo pode importar o conteúdo; outra página, não', () => {
    const source = "import { resume } from '../content/resume.content';";

    expect(forbiddenImporters([{ path: 'src/pages/Resume.tsx', source }])).toEqual([]);
    expect(forbiddenImporters([{ path: 'src/pages/Outra.tsx', source }])).toHaveLength(1);
  });

  it('testes e src/content/ podem importar o conteúdo', () => {
    const files = [
      {
        path: 'src/pages/H.test.tsx',
        source: "import { projects } from '../content/projects.content';",
      },
      { path: 'src/content/x.ts', source: "import { registry } from './registry';" },
    ];

    expect(forbiddenImporters(files)).toEqual([]);
  });
});
