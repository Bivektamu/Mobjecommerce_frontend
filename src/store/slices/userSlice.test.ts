import { describe, expect, it } from 'vitest'
import { getUser } from './userSlice'
import { createTestStore } from '../../test/test-utils'
import { Action, ErrorCode, Status } from '../types'

const userPayload = {
    id: 'u1',
    firstName: 'Jane',
    lastName: 'Doe',
    email: 'jane@example.com',
    registeredDate: new Date('2024-01-01'),
    address: [],
    isActive: true,
    isVerified: true,
}

describe('user slice', () => {
    it('stores the fetched user', () => {
        const store = createTestStore()
        store.dispatch(getUser.fulfilled(userPayload, 'request-id', 'u1'))

        const user = store.getState().user
        expect(user.status).toBe(Status.FULFILLED)
        expect(user.action).toBe(Action.FETCH)
        expect(user.user?.firstName).toBe('Jane')
    })

    it('clears the user and records the error on a rejected fetch', () => {
        const store = createTestStore({
            user: {
                status: Status.FULFILLED,
                error: null,
                users: [],
                user: userPayload,
                action: Action.FETCH,
            },
        })

        store.dispatch({
            type: getUser.rejected.type,
            payload: { message: 'Missing', code: ErrorCode.USER_NOT_FOUND },
        })

        const user = store.getState().user
        expect(user.status).toBe(Status.REJECTED)
        expect(user.user).toBeNull()
        expect(user.error?.code).toBe('USER_NOT_FOUND')
    })

    it('marks the state pending while a fetch is in flight', () => {
        const store = createTestStore()
        store.dispatch(getUser.pending('request-id', 'u1'))
        expect(store.getState().user.status).toBe(Status.PENDING)
    })
})
