import js from '@eslint/js';
import hooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import ts from 'typescript-eslint';

export default ts.config(
  { ignores: ['dist', 'node_modules', 'test-results', 'playwright-report', 'review', 'parked'] },
  js.configs.recommended,
  ...ts.configs.strict,
  hooks.configs.flat.recommended,
  { languageOptions: { globals: { ...globals.browser, ...globals.node } } },
  {
    // WebGL uniforms and the shared motion state are mutable by design: they change every frame
    // and must never trigger a React render.
    files: ['src/canvas/**/*.{ts,tsx}'],
    rules: { 'react-hooks/immutability': 'off' },
  },
);
