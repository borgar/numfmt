import { defineConfig } from 'oxlint';
import { lintRules } from '@borgar/codestyle';

export default defineConfig({
  plugins: [
    'typescript',
    'eslint',
    'unicorn',
    'oxc'
  ],
  categories: {
    correctness: 'warn'
  },
  rules: {
    ...lintRules(),
    'no-irregular-whitespace': 'off',
    'no-nested-ternary': 'off',
    'guard-for-in': 'off',
    'no-useless-return': 'off',
    'consistent-type-imports': 'off',
    'no-self-compare': 'off',
    'no-unused-vars': 'off',
    'radix': 'off',
    'curly': 'off'
  },
  env: {
    node: true,
    es2025: true,
    builtin: true
  }
});
