import { describe, expect, it, vi } from 'vitest'
import { createTestStore, sampleCartItem } from '../test/test-utils'
import { getAuthStatus, logInUser, logOutUser } from './slices/authSlice'
import { addToCart } from './slices/cartSlice'
import { getAccessToken } from '../auth/tokenManager'
import { emitSessionExpired } from '../auth/authEvents'
import { ErrorCode, Role, Status } from './types'
import client from '../data/client'

const loginArgs = { email: 'jane@example.com', password: 'Str0ng!Pass' }

describe('store side effects', () => {
    it('sets the access token when a login is fulfilled', () => {
        const store = createTestStore()

        store.dispatch(
            logInUser.fulfilled(
                {
                    isLoggedIn: true,
                    user: { id: 'u1', role: Role.CUSTOMER },
                    accessToken: 'token-123',
                },
                'request-id',
                loginArgs,
            ),
        )

        expect(getAccessToken()).toBe('token-123')
    })

    it('keeps the access token out of browser storage', () => {
        const store = createTestStore()

        store.dispatch(
            logInUser.fulfilled(
                {
                    isLoggedIn: true,
                    user: { id: 'u1', role: Role.CUSTOMER },
                    accessToken: 'token-123',
                },
                'request-id',
                loginArgs,
            ),
        )

        expect(JSON.stringify(localStorage)).not.toContain('token-123')
        expect(JSON.stringify(store.getState())).not.toContain('token-123')
    })

    it('clears the access token when a logout is fulfilled', () => {
        const store = createTestStore()
        store.dispatch(
            logInUser.fulfilled(
                {
                    isLoggedIn: true,
                    user: { id: 'u1', role: Role.CUSTOMER },
                    accessToken: 'token-123',
                },
                'request-id',
                loginArgs,
            ),
        )

        store.dispatch(
            logOutUser.fulfilled(
                { isLoggedIn: false, user: { id: 'u1', role: Role.CUSTOMER } },
                'request-id-2',
                undefined,
            ),
        )

        expect(getAccessToken()).toBeNull()
    })

    it('clears the access token when the auth status check fails', () => {
        const store = createTestStore()
        store.dispatch(
            logInUser.fulfilled(
                {
                    isLoggedIn: true,
                    user: { id: 'u1', role: Role.CUSTOMER },
                    accessToken: 'token-123',
                },
                'request-id',
                loginArgs,
            ),
        )

        store.dispatch({
            type: getAuthStatus.rejected.type,
            payload: { message: 'Not authenticated', code: ErrorCode.NOT_AUTHENTICATED },
        })

        expect(getAccessToken()).toBeNull()
    })

    it('persists the cart to localStorage after a cart action', () => {
        const store = createTestStore()
        const item = sampleCartItem()

        store.dispatch(addToCart(item))

        expect(JSON.parse(localStorage.getItem('cart') as string)).toEqual([item])
    })

    it('resets the cache and user state when a login is fulfilled', () => {
        const store = createTestStore({
            user: {
                status: Status.FULFILLED,
                error: null,
                users: [],
                user: {
                    id: 'u0',
                    firstName: 'Old',
                    lastName: 'User',
                    email: 'old@example.com',
                    registeredDate: new Date('2025-01-01'),
                    address: [],
                    isActive: true,
                    isVerified: true,
                },
                action: null,
            },
        })

        store.dispatch(
            logInUser.fulfilled(
                {
                    isLoggedIn: true,
                    user: { id: 'u1', role: Role.CUSTOMER },
                    accessToken: 'token-123',
                },
                'request-id',
                loginArgs,
            ),
        )

        expect(client.cache.reset).toHaveBeenCalledTimes(1)
        expect(store.getState().user.user).toBeNull()
        expect(store.getState().user.status).toBe(Status.IDLE)
        expect(getAccessToken()).toBe('token-123')
    })

    it('resets the cache and user state on logout and on a rejected logout', () => {
        const store = createTestStore()
        store.dispatch(
            logInUser.fulfilled(
                {
                    isLoggedIn: true,
                    user: { id: 'u1', role: Role.CUSTOMER },
                    accessToken: 'token-123',
                },
                'request-id',
                loginArgs,
            ),
        )
        vi.mocked(client.cache.reset).mockClear()

        store.dispatch(
            logOutUser.fulfilled(
                { isLoggedIn: false, user: { id: 'u1', role: Role.CUSTOMER } },
                'request-id-2',
                undefined,
            ),
        )

        expect(getAccessToken()).toBeNull()
        expect(client.cache.reset).toHaveBeenCalledTimes(1)
        expect(store.getState().user.user).toBeNull()
        expect(store.getState().user.status).toBe(Status.IDLE)

        vi.mocked(client.cache.reset).mockClear()
        store.dispatch(
            logOutUser.rejected(new Error('Network Error'), 'request-id-3', undefined, {
                message: 'Network Error',
                code: ErrorCode.NETWORK_ERROR,
            }),
        )

        expect(getAccessToken()).toBeNull()
        expect(client.cache.reset).toHaveBeenCalledTimes(1)
        expect(store.getState().user.user).toBeNull()
    })

    it('signs out, resets the cache, and keeps the cart when the session expires', () => {
        const store = createTestStore()
        const item = sampleCartItem()

        store.dispatch(addToCart(item))
        store.dispatch(
            logInUser.fulfilled(
                {
                    isLoggedIn: true,
                    user: { id: 'u1', role: Role.CUSTOMER },
                    accessToken: 'token-123',
                },
                'request-id',
                loginArgs,
            ),
        )

        // The login resets the cache too; clear the spy so expiry is measured alone.
        vi.mocked(client.cache.reset).mockClear()
        emitSessionExpired()

        const auth = store.getState().auth
        expect(auth.isLoggedIn).toBe(false)
        expect(auth.user).toBeNull()
        expect(auth.status).toBe(Status.REJECTED)
        expect(auth.error?.code).toBe(ErrorCode.NOT_AUTHENTICATED)
        expect(getAccessToken()).toBeNull()
        expect(client.cache.reset).toHaveBeenCalledTimes(1)
        expect(store.getState().user.user).toBeNull()
        expect(store.getState().cart.cart).toEqual([item])
    })

    it('clears the previous user when another user logs in after a logout', () => {
        const store = createTestStore({
            user: {
                status: Status.FULFILLED,
                error: null,
                users: [],
                user: {
                    id: 'u1',
                    firstName: 'Alice',
                    lastName: 'A',
                    email: 'alice@example.com',
                    registeredDate: new Date('2025-01-01'),
                    address: [],
                    isActive: true,
                    isVerified: true,
                },
                action: null,
            },
        })

        store.dispatch(
            logInUser.fulfilled(
                {
                    isLoggedIn: true,
                    user: { id: 'u1', role: Role.CUSTOMER },
                    accessToken: 'token-a',
                },
                'request-id',
                loginArgs,
            ),
        )
        store.dispatch(
            logOutUser.fulfilled(
                { isLoggedIn: false, user: { id: 'u1', role: Role.CUSTOMER } },
                'request-id-2',
                undefined,
            ),
        )
        store.dispatch(
            logInUser.fulfilled(
                {
                    isLoggedIn: true,
                    user: { id: 'u2', role: Role.CUSTOMER },
                    accessToken: 'token-b',
                },
                'request-id-3',
                loginArgs,
            ),
        )

        expect(store.getState().auth.user?.id).toBe('u2')
        expect(store.getState().user.user).toBeNull()
        expect(getAccessToken()).toBe('token-b')
        // Login, logout, login: three auth boundaries, three cache resets.
        expect(client.cache.reset).toHaveBeenCalledTimes(3)
    })
})
