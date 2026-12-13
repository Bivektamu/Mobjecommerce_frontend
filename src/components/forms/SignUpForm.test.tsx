import { describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import SignUpForm from './SignUpForm'
import { renderWithProviders } from '../../test/test-utils'

const renderForm = () => renderWithProviders(<SignUpForm />)

describe('SignUpForm', () => {
    it('shows an error for each field on an empty submit', async () => {
        const user = userEvent.setup()
        renderForm()

        await user.click(screen.getByRole('button', { name: 'Create Account' }))

        expect(screen.getByText('Please insert first name.')).toBeInTheDocument()
        expect(screen.getByText('Please insert last name.')).toBeInTheDocument()
        expect(screen.getByText('Please insert email.')).toBeInTheDocument()
        expect(screen.getByText('Please insert password.')).toBeInTheDocument()
    })

    it('clears only the edited field error', async () => {
        const user = userEvent.setup()
        renderForm()

        await user.click(screen.getByRole('button', { name: 'Create Account' }))

        await user.type(screen.getByLabelText('First name'), 'Ada')

        expect(screen.queryByText('Please insert first name.')).not.toBeInTheDocument()
        expect(screen.getByText('Please insert last name.')).toBeInTheDocument()
        expect(screen.getByText('Please insert email.')).toBeInTheDocument()
    })

    it('keeps another invalid field error while a different field is edited', async () => {
        const user = userEvent.setup()
        renderForm()

        await user.type(screen.getByLabelText('First name'), 'Ada')
        await user.type(screen.getByLabelText('Email'), 'not-an-email')
        await user.type(screen.getByLabelText('Password'), 'Secret1!x')
        await user.click(screen.getByRole('button', { name: 'Create Account' }))

        expect(screen.getByText('Please insert email in correct format.')).toBeInTheDocument()

        await user.type(screen.getByLabelText('Last name'), 'Lovelace')

        expect(screen.getByText('Please insert email in correct format.')).toBeInTheDocument()
    })
})
