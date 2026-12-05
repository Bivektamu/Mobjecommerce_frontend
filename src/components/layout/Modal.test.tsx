import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Modal from './Modal'

describe('Modal accessibility', () => {
    beforeEach(() => {
        if (!document.getElementById('root')) {
            const root = document.createElement('div')
            root.id = 'root'
            document.body.appendChild(root)
        }
    })

    it('renders a modal dialog when open', () => {
        render(
            <Modal isOpen close={() => {}}>
                <p>Dialog body</p>
            </Modal>,
        )

        expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true')
        expect(screen.getByText('Dialog body')).toBeInTheDocument()
    })

    it('renders nothing when closed', () => {
        render(
            <Modal isOpen={false} close={() => {}}>
                <p>Dialog body</p>
            </Modal>,
        )

        expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })

    it('closes through the labelled close button', async () => {
        const user = userEvent.setup()
        const close = vi.fn()

        render(
            <Modal isOpen close={close}>
                <p>Dialog body</p>
            </Modal>,
        )

        await user.click(screen.getByRole('button', { name: 'Close dialog' }))

        expect(close).toHaveBeenCalledTimes(1)
    })
})
