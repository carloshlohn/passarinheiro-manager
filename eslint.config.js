import tseslint from 'typescript-eslint'

export default tseslint.config(
  { ignores: ['**/dist', 'node_modules', '.superpowers'] },
  ...tseslint.configs.recommended,
  {
    files: ['packages/motor/**/*.ts'],
    rules: {
      'no-restricted-properties': [
        'error',
        { object: 'Math', property: 'random', message: 'Use criarSorteio: o motor precisa repetir resultados.' },
      ],
      'no-restricted-globals': ['error', 'Date', 'window', 'document', 'fetch'],
    },
  },
)
