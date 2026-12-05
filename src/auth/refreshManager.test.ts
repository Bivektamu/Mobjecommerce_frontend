import { describe, expect, it, vi } from 'vitest'
import { createRefreshManager } from './refreshManager'

describe('refresh manager', () => {
    it('shares one refresh between concurrent callers and resolves all of them', async () => {
        let finishRefresh: (() => void) | undefined
        const refresh = vi.fn(
            () =>
                new Promise<void>((resolve) => {
                    finishRefresh = resolve
                }),
        )
        const onExpired = vi.fn()
        const manager = createRefreshManager(refresh, onExpired)

        const first = manager.run()
        const second = manager.run()

        expect(refresh).toHaveBeenCalledTimes(1)

        finishRefresh?.()
        await Promise.all([first, second])

        expect(onExpired).not.toHaveBeenCalled()
    })

    it('rejects queued callers and signals expiry when the refresh fails', async () => {
        let failRefresh: ((reason: unknown) => void) | undefined
        const refresh = vi.fn(
            () =>
                new Promise<void>((_resolve, reject) => {
                    failRefresh = reject
                }),
        )
        const onExpired = vi.fn()
        const manager = createRefreshManager(refresh, onExpired)

        const first = manager.run()
        const second = manager.run()

        failRefresh?.(new Error('refresh failed'))

        await expect(first).rejects.toThrow('refresh failed')
        await expect(second).rejects.toThrow('refresh failed')
        expect(onExpired).toHaveBeenCalledTimes(1)
    })

    it('allows a later refresh after a failure', async () => {
        const refresh = vi.fn()
        refresh.mockRejectedValueOnce(new Error('first fails'))
        refresh.mockResolvedValueOnce(undefined)
        const onExpired = vi.fn()
        const manager = createRefreshManager(refresh, onExpired)

        await expect(manager.run()).rejects.toThrow('first fails')
        await expect(manager.run()).resolves.toBeUndefined()

        expect(refresh).toHaveBeenCalledTimes(2)
        expect(onExpired).toHaveBeenCalledTimes(1)
    })
})
