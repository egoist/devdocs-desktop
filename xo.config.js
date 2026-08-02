const globals = require('globals')

const config = [
  {
    languageOptions: {
      globals: {
        ...globals.browser
      }
    },
    rules: {
      // eslint-config-rem
      '@stylistic/indent': ['error', 2, { SwitchCase: 1 }],
      '@stylistic/semi': ['error', 'never'],
      'capitalized-comments': 'off',
      '@stylistic/object-curly-spacing': ['error', 'always'],
      curly: ['error', 'multi-line'],
      'no-unused-expressions': ['error', { allowShortCircuit: true }],
      // Prettier-compatible formatting
      '@stylistic/arrow-parens': ['error', 'always'],
      '@stylistic/block-spacing': ['error', 'always'],
      '@stylistic/brace-style': ['error', '1tbs', { allowSingleLine: true }],
      '@stylistic/curly-newline': 'off',
      '@stylistic/function-paren-newline': 'off',
      '@stylistic/max-statements-per-line': 'off',
      '@stylistic/operator-linebreak': ['error', 'after'],
      '@stylistic/padding-line-between-statements': 'off',
      // CommonJS Electron app: require/process/__dirname are available, and
      // preload scripts must stay CommonJS
      'unicorn/prefer-module': 'off',
      'n/prefer-global/process': 'off',
      // Renderer code uses window/document, and scripts are loaded as classic
      // scripts where top-level await is not available
      'unicorn/prefer-global-this': 'off',
      'unicorn/prefer-top-level-await': 'off',
      // Existing code style predates these rules
      'no-var': 'off',
      'prefer-arrow-callback': 'off',
      'unicorn/prevent-abbreviations': 'off',
      'unicorn/catch-error-name': 'off',
      'unicorn/prefer-single-call': 'off',
      // Project-specific overrides
      'guard-for-in': 'off',
      'max-params': ['error', 5],
      'import-x/order': 'off',
      '@stylistic/comma-dangle': 'off'
    }
  }
]

module.exports = config
