module.exports = {
  env: { browser: true, es2023: true },
  extends: [
    'eslint:recommended',
    'plugin:react/recommended',
    'plugin:react/jsx-runtime',
    'plugin:react-hooks/recommended',
  ],
  parserOptions: { ecmaVersion: 'latest', sourceType: 'module' },
  settings: { react: { version: '18.2' } },
  plugins: ['react-refresh'],
  rules: {
    // Old plugin version flags helper components in page files (dev hot-reload only).
    'react-refresh/only-export-components': 'off',
    // Project doesn't use PropTypes; quotes in JSX text render fine.
    'react/prop-types': 'off',
    'react/no-unescaped-entities': 'off',
  },
}
