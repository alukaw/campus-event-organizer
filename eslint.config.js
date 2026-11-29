import js from '@eslint/js';
import globals from 'globals';
import security from 'eslint-plugin-security';

export default [
  { ignores: ['node_modules/', 'e2e/'] },
  js.configs.recommended,
  security.configs.recommended,
  {
    files: ['src/**/*.js'],
    languageOptions: { ecmaVersion: 2023, sourceType: 'module', globals: globals.browser },
    rules: {
      'no-restricted-properties': [
        'error',
        { property: 'innerHTML', message: 'Use textContent (XSS safety).' },
        { property: 'outerHTML', message: 'Use textContent (XSS safety).' },
      ],
      'no-eval': 'error',
      'no-implied-eval': 'error',
    },
  },
  {
    // Appsmith JS object (low-code version): same SAST rules, Appsmith runtime globals
    files: ['lowcode/**/*.js'],
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: 'module',
      globals: {
        appsmith: 'readonly', storeValue: 'readonly', resetWidget: 'readonly',
        StudentIdInput: 'readonly', EventSelect: 'readonly', GuestsInput: 'readonly',
      },
    },
  },
  {
    files: ['test/**/*.js', 'eslint.config.js', 'docs/**/*.mjs'],
    languageOptions: { ecmaVersion: 2023, sourceType: 'module', globals: globals.node },
  },
];
