import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

// The frontend imports mongoose only for the Types.ObjectId type. Loading the
// real package inside jsdom is slow and pulls in the mongodb driver, so tests
// get a tiny stand in instead.
vi.mock('mongoose', () => ({
    Types: {
        ObjectId: class ObjectId {
            toString(): string {
                return ''
            }
        },
    },
}))

// The Apollo client is only a network gateway for the slices. Tests never
// reach a GraphQL server, so the client is stubbed for the whole suite and
// individual tests assert on the stub where it matters.
vi.mock('../data/client', () => ({
    default: {
        resetStore: vi.fn(),
        query: vi.fn(),
        mutate: vi.fn(),
    },
}))

afterEach(() => {
    cleanup()
    localStorage.clear()
    vi.clearAllMocks()
})
