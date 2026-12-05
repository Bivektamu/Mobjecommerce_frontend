export type RefreshTask = () => Promise<void>

type PendingRequest = {
    resolve: () => void
    reject: (reason?: unknown) => void
}

export interface RefreshManager {
    run: () => Promise<void>
}

/**
 * Shares one in flight refresh between every request that hit NOT_AUTHENTICATED.
 * The first caller starts the refresh, later callers wait on it. On success all
 * waiters resolve so the link can retry. On failure all waiters reject, the
 * expiry callback fires once, and the flag resets so a later request can try again.
 */
export const createRefreshManager = (
    refresh: RefreshTask,
    onExpired: () => void,
): RefreshManager => {
    let isRefreshing = false
    let pending: PendingRequest[] = []

    const run = async (): Promise<void> => {
        if (isRefreshing) {
            return new Promise<void>((resolve, reject) => {
                pending.push({ resolve, reject })
            })
        }

        isRefreshing = true

        try {
            await refresh()
            const queue = pending
            pending = []
            queue.forEach((request) => request.resolve())
        } catch (err) {
            const queue = pending
            pending = []
            onExpired()
            queue.forEach((request) => request.reject(err))
            throw err
        } finally {
            isRefreshing = false
        }
    }

    return { run }
}
