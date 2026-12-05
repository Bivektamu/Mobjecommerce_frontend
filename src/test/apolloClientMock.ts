import { vi } from 'vitest'

// Shared singleton so every test file and the mocked module point at the same
// functions, even when Vitest reuses the module cache across files.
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
