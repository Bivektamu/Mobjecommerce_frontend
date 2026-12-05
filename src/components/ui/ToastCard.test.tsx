import { describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ToastCard from './ToastCard'
import { renderWithProviders, toastSliceState } from '../../test/test-utils'
import { Toast, Toast_Vairant } from '../../store/types'

const toast: Toast = {
    id: 'toast-1',
    variant: Toast_Vairant.SUCCESS,
    msg: 'Saved successfully',
}

const renderToast = () =>
    renderWithProviders(<ToastCard toast={toast} />, {
        preloadedState: { toasts: toastSliceState({ toasts: [toast] }) },
    })

describe('ToastCard accessibility', () => {
    it('announces the message through a status role', () => {
        renderToast()

        expect(screen.getByRole('status')).toHaveTextContent('Saved successfully')
    })

    it('dismisses the toast through the labelled close button', async () => {
        const user = userEvent.setup()
        const { store } = renderToast()

        await user.click(screen.getByRole('button', { name: 'Dismiss notification' }))

        expect(store.getState().toasts.toasts).toHaveLength(0)
    })
})
