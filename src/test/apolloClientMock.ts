import { vi } from 'vitest'

// Shared singletons so every test file and the mocked modules point at the
// same functions, even when Vitest reuses the module cache across files.
export const apolloClientMock = {
    resetStore: vi.fn(),
    query: vi.fn(),
    mutate: vi.fn(),
    cache: {
        reset: vi.fn(),
        evict: vi.fn(),
        gc: vi.fn(),
    },
}

// The hooks are mocked in `src/test/setup.ts` once for the whole suite. Tests
// program these spies instead of installing their own `vi.mock('@apollo/client')`,
// which under `isolate: false` would silently override the shared mock.
export const useQueryMock = vi.fn()
export const useMutationMock = vi.fn()
