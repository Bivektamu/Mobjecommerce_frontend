module.exports = {
    root: true,
    env: { browser: true, es2020: true },
    extends: [
        'eslint:recommended',
        'plugin:@typescript-eslint/recommended',
        'plugin:react-hooks/recommended',
    ],
    ignorePatterns: ['dist', '.eslintrc.cjs'],
    parser: '@typescript-eslint/parser',
    plugins: ['react-refresh', 'react'],
    rules: {
        'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
        '@typescript-eslint/no-unused-vars': [
            'error',
            {
                argsIgnorePattern: '^_',
                varsIgnorePattern: '^_',
                caughtErrorsIgnorePattern: '^_',
            },
        ],
        'react/jsx-key': 'error',
        'react-hooks/exhaustive-deps': 'error',
        'no-restricted-syntax': [
            'error',
            {
                selector:
                    "JSXAttribute[name.name='key'] > JSXExpressionContainer > CallExpression[callee.name=/^(uuid)?v4$/]",
                message:
                    'Do not use v4() as a React key; Generating random keys on every render breaks React state and degrades performance. Use a stable ID instead.',
            },
        ],
    },
}
