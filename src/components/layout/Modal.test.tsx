import { useState } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Modal from './Modal'

const Harness = ({ label }: { label?: string }) => {
    const [isOpen, setIsOpen] = useState(false)

    return (
        <>
            <button type="button" onClick={() => setIsOpen(true)}>
                Open dialog
            </button>
            <Modal isOpen={isOpen} close={() => setIsOpen(false)} label={label}>
                <button type="button" onClick={() => setIsOpen(false)}>
                    Confirm
                </button>
            </Modal>
        </>
    )
}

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

    it('takes its label from the label prop', () => {
        render(
            <Modal isOpen close={() => {}} label="Delete product">
                <p>Dialog body</p>
            </Modal>,
        )

        expect(screen.getByRole('dialog', { name: 'Delete product' })).toBeInTheDocument()
    })

    it('moves focus into the dialog when it opens', async () => {
        const user = userEvent.setup()
        render(<Harness />)

        await user.click(screen.getByRole('button', { name: 'Open dialog' }))

        expect(screen.getByRole('dialog')).toHaveFocus()
    })

    it('closes on Escape and returns focus to the opener', async () => {
        const user = userEvent.setup()
        render(<Harness />)

        await user.click(screen.getByRole('button', { name: 'Open dialog' }))
        await user.keyboard('{Escape}')

        expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
        expect(screen.getByRole('button', { name: 'Open dialog' })).toHaveFocus()
    })

    it('wraps Tab and Shift+Tab inside the dialog', async () => {
        const user = userEvent.setup()
        render(<Harness />)

        await user.click(screen.getByRole('button', { name: 'Open dialog' }))
        expect(screen.getByRole('dialog')).toHaveFocus()

        await user.tab()
        expect(screen.getByRole('button', { name: 'Close dialog' })).toHaveFocus()

        await user.tab()
        expect(screen.getByRole('button', { name: 'Confirm' })).toHaveFocus()

        await user.tab()
        expect(screen.getByRole('button', { name: 'Close dialog' })).toHaveFocus()

        await user.tab({ shift: true })
        expect(screen.getByRole('button', { name: 'Confirm' })).toHaveFocus()
    })

    it('wraps Shift+Tab from the dialog container to the last control', async () => {
        const user = userEvent.setup()
        render(<Harness />)

        await user.click(screen.getByRole('button', { name: 'Open dialog' }))
        await user.tab({ shift: true })

        expect(screen.getByRole('button', { name: 'Confirm' })).toHaveFocus()
    })

    it('restores the previous body overflow when it closes', async () => {
        const user = userEvent.setup()
        document.body.style.overflow = 'scroll'
        render(<Harness />)

        await user.click(screen.getByRole('button', { name: 'Open dialog' }))
        expect(document.body.style.overflow).toBe('hidden')

        await user.keyboard('{Escape}')
        expect(document.body.style.overflow).toBe('scroll')

        document.body.style.overflow = ''
    })
})
