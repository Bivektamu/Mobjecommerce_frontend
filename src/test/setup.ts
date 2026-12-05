import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'
import { resetAuthEvents } from '../auth/authEvents'
import { setAccessToken } from '../auth/tokenManager'
import { apolloClientMock } from './apolloClientMock'

// The Apollo client is only a network gateway for the slices. Tests never
// reach a GraphQL server, so the client is stubbed for the whole suite and
// individual tests assert on the stub where it matters.
vi.mock('../data/client', () => ({
    default: apolloClientMock,
}))

afterEach(() => {
    cleanup()
    localStorage.clear()
    vi.clearAllMocks()
    resetAuthEvents()
    setAccessToken(null)
})
