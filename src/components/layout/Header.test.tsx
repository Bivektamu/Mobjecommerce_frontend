import { describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Header from './Header'
import { guestAuth, renderWithProviders, sampleProduct } from '../../test/test-utils'
import { Status } from '../../store/types'

const renderHeader = () =>
    renderWithProviders(<Header />, {
        preloadedState: {
            auth: guestAuth(),
            products: {
                status: Status.FULFILLED,
                error: null,
                products: [sampleProduct()],
                action: null,
            },
        },
    })

describe('Header accessibility', () => {
    it('gives the icon only cart link an accessible name', () => {
        renderHeader()

        expect(screen.getByRole('link', { name: 'Cart' })).toBeInTheDocument()
    })

    it('reports the expanded state of the navigation menu when toggled', async () => {
        const user = userEvent.setup()
        renderHeader()

        const burger = screen.getByRole('button', { name: 'Toggle navigation menu' })

        expect(burger).toHaveAttribute('aria-expanded', 'false')
        expect(burger).toHaveAttribute('aria-controls', 'primary-navigation')

        await user.click(burger)

        expect(burger).toHaveAttribute('aria-expanded', 'true')
    })

    it('closes the navigation menu when a link changes the route', async () => {
        const user = userEvent.setup()
        renderHeader()

        const burger = screen.getByRole('button', { name: 'Toggle navigation menu' })

        await user.click(burger)
        expect(burger).toHaveAttribute('aria-expanded', 'true')

        await user.click(screen.getByRole('link', { name: 'Collections' }))

        expect(burger).toHaveAttribute('aria-expanded', 'false')
    })

    it('labels the avatar menu trigger', () => {
        renderHeader()

        expect(screen.getByRole('button', { name: 'Open account menu' })).toBeInTheDocument()
    })
})
