import js from '@eslint/js';

export default [
    js.configs.recommended,
    {
        languageOptions: {
            ecmaVersion: 2023,
            sourceType: 'script',
            globals: {
                document: 'readonly',
                window: 'readonly',
                fetch: 'readonly',
                URL: 'readonly',
                MutationObserver: 'readonly',
                setTimeout: 'readonly',
                clearTimeout: 'readonly',
                console: 'readonly',
            },
        },
        rules: {
            // `==` vs `===` is a classic, silent bug class with no upside.
            eqeqeq: ['error', 'always'],

            // Dead bindings are debt; the script is small enough to stay strict.
            'no-unused-vars': ['error', { args: 'after-used' }],

            // Most bindings here are already const; keep future edits that way.
            'prefer-const': 'error',

            // The script deliberately logs with a `[GitHub Created Date]` prefix
            // so users can paste it into an issue. Blocking console would break
            // that contract.
            'no-console': 'off',

            // The file runs in a page context, `var` buys nothing.
            'no-var': 'error',
        },
    },
];