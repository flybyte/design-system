// Lint setup for this repository. Apps use the same plugin: import flybyte from '@flybyte/eslint' (later) and add
// flybyte.configs.recommended to their eslint.config.js.
import babelParser from '@babel/eslint-parser';
import flybyte from './eslint/index.js';

const tsx = {
  files: ['**/*.{ts,tsx,js,jsx}'],
  languageOptions: {
    parser: babelParser,
    parserOptions: {
      requireConfigFile: false,
      // syntax only: no type information needed, so this works with any TypeScript version
      babelOptions: { babelrc: false, configFile: false, parserOpts: { plugins: ['typescript', 'jsx'] } },
    },
  },
};

export default [
  { ignores: ['dist/**', 'node_modules/**', 'test-results/**', 'playwright-report/**', 'tests/**', 'showcase/**', 'scripts/**', 'eslint/**', '*.config.*'] },
  tsx,
  // code/ is the reference every app and agent copies from, so it follows the same rules as app code.
  { files: ['code/**/*.{ts,tsx}'], ...flybyte.configs.recommended },
];
