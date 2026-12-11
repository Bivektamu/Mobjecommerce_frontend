import { describe, expect, it } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { Provider } from 'react-redux'
import { PropsWithChildren } from 'react'
import type { ApolloError } from '@apollo/client'
import { createTestStore } from '../test/test-utils'
import { removeToast } from '../store/slices/toastSlice'
import { Toast_Vairant } from '../store/types'
import useQueryErrorToast from './useQueryErrorToast'

const queryError = (message: string) => ({ message }) as ApolloError

const setup = () => {
    const store = createTestStore()
    const wrapper = ({ children }: PropsWithChildren) => (
        <Provider store={store}>{children}</Provider>
    )

    return { store, wrapper }
}

describe('useQueryErrorToast', () => {
    it('stays quiet when there is no error', () => {
        const { store, wrapper } = setup()

        renderHook(() => useQueryErrorToast(undefined), { wrapper })

        expect(store.getState().toasts.toasts).toHaveLength(0)
    })

    it('shows one warning toast for an error', () => {
        const { store, wrapper } = setup()

        renderHook(() => useQueryErrorToast(queryError('Failed to fetch')), { wrapper })

        const toasts = store.getState().toasts.toasts
        expect(toasts).toHaveLength(1)
        expect(toasts[0]).toMatchObject({
            msg: 'Failed to fetch',
            variant: Toast_Vairant.WARNING,
        })
    })

    it('does not re-toast after dismissal when a new object repeats the message', () => {
        const { store, wrapper } = setup()
        const { rerender } = renderHook(
            ({ error }: { error: ApolloError | undefined }) => useQueryErrorToast(error),
            {
                wrapper,
                initialProps: { error: queryError('Failed to fetch') },
            },
        )

        act(() => {
            store.dispatch(removeToast(store.getState().toasts.toasts[0].id))
        })
        expect(store.getState().toasts.toasts).toHaveLength(0)

        rerender({ error: queryError('Failed to fetch') })

        expect(store.getState().toasts.toasts).toHaveLength(0)
    })

    it('toasts again after the error clears and a new failure arrives', () => {
        const { store, wrapper } = setup()
        const { rerender } = renderHook(
            ({ error }: { error: ApolloError | undefined }) => useQueryErrorToast(error),
            {
                wrapper,
                initialProps: { error: queryError('Failed to fetch') as ApolloError | undefined },
            },
        )

        act(() => {
            store.dispatch(removeToast(store.getState().toasts.toasts[0].id))
        })
        rerender({ error: undefined })
        rerender({ error: queryError('Failed to fetch') })

        expect(store.getState().toasts.toasts).toHaveLength(1)
    })

    it('toasts a different message while the query keeps failing', () => {
        const { store, wrapper } = setup()
        const { rerender } = renderHook(
            ({ error }: { error: ApolloError | undefined }) => useQueryErrorToast(error),
            {
                wrapper,
                initialProps: { error: queryError('Failed to fetch') },
            },
        )

        rerender({ error: queryError('Server error') })

        expect(store.getState().toasts.toasts).toHaveLength(2)
    })
})
