module.exports = {
  root: true,
  env: {
    browser: true,
    es2020: true,
  },
  parser: '@typescript-eslint/parser',
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
  },
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:react-hooks/recommended',
  ],
  plugins: ['react-refresh'],
  settings: {},
  rules: {
    // Allow default exports (used by many components/pages)
    'import/no-default-export': 'off',

    // Vite + React Fast Refresh helper (safe to keep off unless we want to enforce)
    'react-refresh/only-export-components': 'off',

    // We already rely on TypeScript for many checks; keep lint strict but practical
    '@typescript-eslint/no-explicit-any': 'off',
    '@typescript-eslint/ban-ts-comment': 'off',
  },
  ignorePatterns: [
    'dist',
    'node_modules',
  ],
};
