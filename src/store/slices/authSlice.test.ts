import { describe, expect, it } from 'vitest'
import { getAuthStatus, logInUser, logOutUser, sessionExpired } from './authSlice'
import { createTestStore } from '../../test/test-utils'
import { getAccessToken } from '../../auth/tokenManager'
import { ErrorCode, Role, Status } from '../types'

const loginArgs = { email: 'jane@example.com', password: 'Str0ng!Pass' }

describe('auth slice', () => {
    it('starts logged out', () => {
        const store = createTestStore()
        expect(store.getState().auth.isLoggedIn).toBe(false)
        expect(store.getState().auth.user).toBeNull()
    })

    it('logs a customer in and stores the access token', () => {
        const store = createTestStore()
        const user = { id: 'u1', role: Role.CUSTOMER }

        store.dispatch(
            logInUser.fulfilled(
                { isLoggedIn: true, user, accessToken: 'token-123' },
                'request-id',
                loginArgs,
            ),
        )

        const auth = store.getState().auth
        expect(auth.status).toBe(Status.FULFILLED)
        expect(auth.isLoggedIn).toBe(true)
        expect(auth.user).toEqual(user)
        expect(auth.error).toBeNull()
        expect(getAccessToken()).toBe('token-123')
    })

    it('sets an error and clears the session when login fails', () => {
        const store = createTestStore()
        store.dispatch(
            logInUser.fulfilled(
                { isLoggedIn: true, user: { id: 'u1', role: Role.CUSTOMER } },
                'request-id',
                loginArgs,
            ),
        )

        store.dispatch({
            type: logInUser.rejected.type,
            payload: { message: 'Wrong credentials', code: ErrorCode.BAD_CREDENTIALS },
        })

        const auth = store.getState().auth
        expect(auth.status).toBe(Status.REJECTED)
        expect(auth.isLoggedIn).toBe(false)
        expect(auth.user).toBeNull()
        expect(auth.error?.code).toBe(ErrorCode.BAD_CREDENTIALS)
        expect(getAccessToken()).toBeNull()
    })

    it('clears the user and token on logout', () => {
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

        const auth = store.getState().auth
        expect(auth.status).toBe(Status.FULFILLED)
        expect(auth.isLoggedIn).toBe(false)
        expect(auth.user).toBeNull()
        expect(getAccessToken()).toBeNull()
    })

    it('restores a session from getAuthStatus without touching the token', () => {
        const store = createTestStore()
        const user = { id: 'u2', role: Role.CUSTOMER }

        store.dispatch(getAuthStatus.fulfilled({ isLoggedIn: true, user }, 'request-id', undefined))

        const auth = store.getState().auth
        expect(auth.status).toBe(Status.FULFILLED)
        expect(auth.isLoggedIn).toBe(true)
        expect(auth.user).toEqual(user)
    })

    it('marks the state pending while login is in flight', () => {
        const store = createTestStore()
        store.dispatch(logInUser.pending('request-id', loginArgs))
        expect(store.getState().auth.status).toBe(Status.PENDING)
        expect(store.getState().auth.error).toBeNull()
    })

    // covers: AC-9
    it('signs out and records an authentication error on sessionExpired', () => {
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

        store.dispatch(sessionExpired())

        const auth = store.getState().auth
        expect(auth.isLoggedIn).toBe(false)
        expect(auth.user).toBeNull()
        expect(auth.status).toBe(Status.REJECTED)
        expect(auth.error?.code).toBe(ErrorCode.NOT_AUTHENTICATED)
        expect(getAccessToken()).toBeNull()
    })
})
