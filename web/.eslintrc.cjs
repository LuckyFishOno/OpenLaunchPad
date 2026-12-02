module.exports = {
  root: true,
  extends: ['airbnb-base'],
  plugins: ['html'],
  env: { browser: true, es2022: true },
  parserOptions: { ecmaVersion: 2022, sourceType: 'script' },
  rules: {
    strict: ['error', 'function'],
    'no-use-before-define': ['error', { functions: false, classes: true, variables: true }],
    'max-statements-per-line': ['error', { max: 1 }],
    curly: ['error', 'all'],
  },
  ignorePatterns: ['node_modules/', 'infra/', 'deploy/', '.deploy/'],
  overrides: [
    {
      files: ['*.cjs'],
      env: { browser: false, node: true },
      rules: { strict: ['error', 'never'] },
    },
  ],
};
