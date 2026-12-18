import js from '@eslint/js';
import globals from 'globals';

const globaisDoApp = {
  A: 'writable',
  I18N: 'readonly',
  Nucleo: 'readonly',
  MD: 'readonly',
  DB: 'readonly',
  LS: 'readonly',
  NATIVO: 'readonly',
  EXTRAS: 'readonly',
};

export default [
  { ignores: ['www/vendor/**', 'www/conteudo/**', 'www/js/versao.js', 'android/**', 'ios/**', 'node_modules/**'] },
  js.configs.recommended,
  {
    files: ['www/js/**/*.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'script',
      globals: { ...globals.browser, ...globaisDoApp, module: 'readonly' },
    },
    rules: { 'no-unused-vars': ['error', { args: 'none', caughtErrors: 'none' }] },
  },
  {
    files: ['www/sw.js'],
    languageOptions: { ecmaVersion: 2022, sourceType: 'script', globals: { ...globals.serviceworker } },
  },
  {
    files: ['scripts/**/*.mjs', 'test/**/*.mjs', '*.mjs'],
    languageOptions: { ecmaVersion: 2022, sourceType: 'module', globals: { ...globals.node } },
  },
];
