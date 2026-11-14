import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react-swc'

// Test config for Vitest. It intentionally stays separate from vite.config.ts
// so the app build never depends on test tooling.
export default defineConfig({
    plugins: [react()],
    test: {
        environment: 'jsdom',
        setupFiles: ['./src/test/setup.ts'],
        pool: 'threads',
        minWorkers: 1,
        maxWorkers: 1,
        isolate: false,
        css: false,
        include: ['src/**/*.test.{ts,tsx}'],
        coverage: {
            provider: 'v8',
            reporter: ['text', 'json-summary', 'html'],
            include: ['src/**/*.{ts,tsx}'],
            exclude: [
                'src/**/*.test.{ts,tsx}',
                'src/test/**',
                'src/main.tsx',
                'src/vite-env.d.ts',
                'src/**/*.d.ts',
            ],
            reportsDirectory: './coverage',
        },
    },
})
