import js from '@eslint/js';

export default [
    // Global ignores — must be in its own config object
    {
        ignores: ['node_modules/**', 'src/output.css', 'dist/**', 'build/**', 'sw.js'],
    },

    // Configuration files (babel.config.js, jest.config.js)
    {
        files: ['babel.config.js', 'jest.config.js', 'tailwind.config.js'],
        languageOptions: {
            ecmaVersion: 'latest',
            sourceType: 'commonjs',
            globals: {
                module: 'writable',
                require: 'readonly',
                exports: 'writable',
                __dirname: 'readonly',
                __filename: 'readonly',
            },
        },
        rules: {
            ...js.configs.recommended.rules,
            'no-unused-vars': 'warn',
            'no-console': 'off',
            eqeqeq: 'error',
            semi: ['error', 'always'],
            quotes: ['error', 'single'],
        },
    },

    // Test files
    {
        files: ['**/*.test.js', '**/*.spec.js'],
        languageOptions: {
            ecmaVersion: 'latest',
            sourceType: 'commonjs',
            globals: {
                require: 'readonly',
                module: 'writable',
                exports: 'writable',
                __dirname: 'readonly',
                __filename: 'readonly',
                describe: 'readonly',
                test: 'readonly',
                it: 'readonly',
                expect: 'readonly',
                beforeEach: 'readonly',
                afterEach: 'readonly',
                beforeAll: 'readonly',
                afterAll: 'readonly',
                jest: 'readonly',
            },
        },
        rules: {
            ...js.configs.recommended.rules,
            'no-unused-vars': 'warn',
            'no-console': 'off',
            eqeqeq: 'error',
            semi: ['error', 'always'],
            quotes: ['error', 'single'],
        },
    },

    // Node server files
    {
        files: ['server/**/*.js'],
        languageOptions: {
            ecmaVersion: 'latest',
            sourceType: 'module',
            globals: {
                console: 'readonly',
                process: 'readonly',
                fetch: 'readonly',
                Promise: 'readonly',
                JSON: 'readonly',
                Error: 'readonly',
                setTimeout: 'readonly',
                clearTimeout: 'readonly',
            },
        },
        rules: {
            ...js.configs.recommended.rules,
            'no-unused-vars': 'warn',
            'no-console': 'off',
            eqeqeq: 'error',
            semi: ['error', 'always'],
            quotes: ['error', 'single'],
        },
    },

    // Main configuration for all JS files
    {
        files: ['**/*.js'],
        languageOptions: {
            ecmaVersion: 'latest',
            sourceType: 'module',
            globals: {
                // Browser globals
                document: 'readonly',
                window: 'readonly',
                navigator: 'readonly',
                localStorage: 'readonly',
                sessionStorage: 'readonly',
                fetch: 'readonly',
                console: 'readonly',
                setTimeout: 'readonly',
                clearTimeout: 'readonly',
                setInterval: 'readonly',
                clearInterval: 'readonly',
                IntersectionObserver: 'readonly',
                MutationObserver: 'readonly',
                HTMLElement: 'readonly',
                Event: 'readonly',
                CustomEvent: 'readonly',
                URL: 'readonly',
                URLSearchParams: 'readonly',
                AbortController: 'readonly',
                requestAnimationFrame: 'readonly',
                cancelAnimationFrame: 'readonly',
                alert: 'readonly',
                confirm: 'readonly',
                location: 'readonly',
                history: 'readonly',
                self: 'readonly',
                caches: 'readonly',
                FormData: 'readonly',
                Promise: 'readonly',
                Map: 'readonly',
                Set: 'readonly',
                Date: 'readonly',
                JSON: 'readonly',
                Error: 'readonly',
                RegExp: 'readonly',
            },
        },
        rules: {
            ...js.configs.recommended.rules,

            'no-unused-vars': 'warn',
            'no-console': 'off',
            eqeqeq: 'error',
            semi: ['error', 'always'],
            quotes: ['error', 'single'],
        },
    },
];
