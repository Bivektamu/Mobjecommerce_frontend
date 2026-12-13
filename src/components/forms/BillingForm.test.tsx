import { describe, expect, it, vi } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import BillingForm from './BillingForm'
import { renderWithProviders } from '../../test/test-utils'

const renderForm = () =>
    renderWithProviders(<BillingForm setBilling={vi.fn()} closeModal={vi.fn()} email={null} />)

describe('BillingForm', () => {
    it('shows an error for each required field on an empty submit', async () => {
        const user = userEvent.setup()
        renderForm()

        await user.click(screen.getByRole('button', { name: 'Continue' }))

        expect(screen.getByText('Please provide street address')).toBeInTheDocument()
        expect(screen.getByText('Please provide postcode')).toBeInTheDocument()
        expect(screen.getByText('Please provide state')).toBeInTheDocument()
        expect(screen.getByText('Please provide city')).toBeInTheDocument()
        expect(screen.getByText('Please provide country')).toBeInTheDocument()
    })

    it('clears only the edited field error', async () => {
        const user = userEvent.setup()
        renderForm()

        await user.click(screen.getByRole('button', { name: 'Continue' }))

        await user.type(screen.getByLabelText('Street Address'), '1 Main St')

        expect(screen.queryByText('Please provide street address')).not.toBeInTheDocument()
        expect(screen.getByText('Please provide postcode')).toBeInTheDocument()
    })

    it('clears the postcode error through the postcode handler', async () => {
        const user = userEvent.setup()
        renderForm()

        await user.click(screen.getByRole('button', { name: 'Continue' }))

        await user.type(screen.getByLabelText('postcode'), '12345')

        expect(screen.queryByText('Please provide postcode')).not.toBeInTheDocument()
        expect(screen.getByText('Please provide state')).toBeInTheDocument()
    })

    it('keeps an untouched field error while typing in the building field', async () => {
        const user = userEvent.setup()
        renderForm()

        await user.click(screen.getByRole('button', { name: 'Continue' }))

        await user.type(screen.getByLabelText('Building / Apt / Suite'), 'Suite 200')

        expect(screen.getByText('Please provide street address')).toBeInTheDocument()
        expect(screen.getByText('Please provide postcode')).toBeInTheDocument()
    })
})
