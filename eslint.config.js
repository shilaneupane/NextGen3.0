import { FlatCompat } from '@eslint/eslintrc';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

const compat = new FlatCompat({ baseDirectory: import.meta.dirname });

export default defineConfig([
  ...tseslint.configs.recommended,
  ...(Array.isArray(nextVitals) ? nextVitals : [nextVitals]).map((c) => ({
    ...c,
    files: ['apps/web/**/*.{ts,tsx,js,jsx}']
  })),
  ...(Array.isArray(nextTs) ? nextTs : [nextTs]).map((c) => ({
    ...c,
    files: ['apps/web/**/*.{ts,tsx,js,jsx}']
  })),
  {
    files: ['apps/web/**/*.{ts,tsx,js,jsx}'],
    settings: { react: { version: '19.2.6' }, next: { rootDir: `${import.meta.dirname}/apps/web/` } },
    rules: { '@next/next/no-img-element': 'off', 'react/no-unescaped-entities': 'off' }
  },
  {
    files: ['**/*.{ts,tsx}'],
    rules: { '@typescript-eslint/no-unused-vars': ['error', { varsIgnorePattern: '^_', argsIgnorePattern: '^_' }] }
  },
  ...compat
    .config({
      plugins: ['drizzle'],
      rules: {
        'drizzle/enforce-delete-with-where': ['error', { drizzleObjectName: 'db' }],
        'drizzle/enforce-update-with-where': ['error', { drizzleObjectName: 'db' }]
      }
    })
    .map((c) => ({ ...c, files: ['apps/api/**/*.ts'] })),
  {
    files: ['apps/api/**/*.ts'],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname }
    }
  },
  globalIgnores([
    '**/dist/**',
    '**/.next/**',
    '**/out/**',
    '**/build/**',
    '**/next-env.d.ts',
    '**/node_modules/**',
    'apps/api/uploads/**'
  ])
]);
