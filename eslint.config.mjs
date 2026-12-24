import globals from 'globals';

export default [
  {
    files: ['ride.js', 'etude/etude.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'script',
      globals: { ...globals.browser, THREE: 'readonly', webkitAudioContext: 'readonly' },
    },
    rules: {
      'no-undef': 'error',
      'no-const-assign': 'error',
      'no-redeclare': 'error',
      'no-dupe-keys': 'error',
      'no-unreachable': 'error',
      'no-unused-vars': ['error', { args: 'none', caughtErrors: 'none' }],
    },
  },
];
