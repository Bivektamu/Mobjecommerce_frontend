import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'
import { resetAuthEvents } from '../auth/authEvents'
import { setAccessToken } from '../auth/tokenManager'
import { apolloClientMock, useMutationMock, useQueryMock } from './apolloClientMock'

// The Apollo client is only a network gateway for the slices. Tests never
// reach a GraphQL server, so the client is stubbed for the whole suite and
// individual tests assert on the stub where it matters.
vi.mock('../data/client', () => ({
    default: apolloClientMock,
}))

// The hooks are global mocks for the whole suite. Keep this the only
// `vi.mock('@apollo/client')` in the repo: with `isolate: false` a per-file
// mock would register later and override these shared spies.
vi.mock('@apollo/client', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@apollo/client')>()
    return {
        ...actual,
        useQuery: useQueryMock,
        useMutation: useMutationMock,
    }
})

afterEach(() => {
    cleanup()
    localStorage.clear()
    vi.clearAllMocks()
    // `clearAllMocks` only clears call history. Reset the shared hook spies so
    // mockReturnValue/mockImplementation set in one test cannot leak into the next.
    useQueryMock.mockReset()
    useMutationMock.mockReset()
    resetAuthEvents()
    setAccessToken(null)
})
