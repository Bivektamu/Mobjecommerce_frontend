type SessionExpiredListener = () => void

let listeners: SessionExpiredListener[] = []

export const onSessionExpired = (listener: SessionExpiredListener) => {
    listeners.push(listener)
    return () => {
        listeners = listeners.filter((registered) => registered !== listener)
    }
}

export const emitSessionExpired = () => {
    listeners.slice().forEach((listener) => listener())
}

export const resetAuthEvents = () => {
    listeners = []
}
