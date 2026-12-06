import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import astro from 'eslint-plugin-astro';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig([
  globalIgnores(['.astro/**', 'dist/**', 'output/**', 'playwright-report/**', 'test-results/**']),
  js.configs.recommended,
  { files: ['**/*.ts'], extends: [tseslint.configs.recommended] },
  { files: ['src/scripts/**/*.ts', 'tests/**/*.ts'], languageOptions: { globals: globals.browser } },
  { files: ['*.ts'], languageOptions: { globals: globals.node } },
  ...astro.configs.recommended,
]);
