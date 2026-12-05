import { afterEach, describe, expect, it, vi } from 'vitest'
import { emitSessionExpired, onSessionExpired, resetAuthEvents } from './authEvents'

describe('auth events', () => {
    afterEach(() => {
        resetAuthEvents()
    })

    it('notifies every subscribed listener on emit', () => {
        const first = vi.fn()
        const second = vi.fn()
        onSessionExpired(first)
        onSessionExpired(second)

        emitSessionExpired()

        expect(first).toHaveBeenCalledTimes(1)
        expect(second).toHaveBeenCalledTimes(1)
    })

    it('stops notifying a listener after it unsubscribes', () => {
        const listener = vi.fn()
        const unsubscribe = onSessionExpired(listener)

        unsubscribe()
        emitSessionExpired()

        expect(listener).not.toHaveBeenCalled()
    })

    it('clears every listener on reset', () => {
        const listener = vi.fn()
        onSessionExpired(listener)

        resetAuthEvents()
        emitSessionExpired()

        expect(listener).not.toHaveBeenCalled()
    })
})
