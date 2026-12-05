import { describe, expect, it } from 'vitest'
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

        emitSessionExpired()

        const auth = store.getState().auth
        expect(auth.isLoggedIn).toBe(false)
        expect(auth.user).toBeNull()
        expect(auth.status).toBe(Status.REJECTED)
        expect(auth.error?.code).toBe(ErrorCode.NOT_AUTHENTICATED)
        expect(getAccessToken()).toBeNull()
        expect(client.cache.reset).toHaveBeenCalledTimes(1)
        expect(store.getState().cart.cart).toEqual([item])
    })
})
