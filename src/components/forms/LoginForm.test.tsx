import { describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import LoginForm from './LoginForm'
import { renderWithProviders } from '../../test/test-utils'

const renderForm = () => renderWithProviders(<LoginForm />)

describe('LoginForm', () => {
    it('shows an error for each field on an empty submit', async () => {
        const user = userEvent.setup()
        renderForm()

        await user.click(screen.getByRole('button', { name: 'Login' }))

        expect(screen.getByText('Please insert email.')).toBeInTheDocument()
        expect(screen.getByText('Please insert password.')).toBeInTheDocument()
    })

    it('clears only the edited field error', async () => {
        const user = userEvent.setup()
        renderForm()

        await user.click(screen.getByRole('button', { name: 'Login' }))

        await user.type(screen.getByLabelText('Email'), 'ada@example.com')

        expect(screen.queryByText('Please insert email.')).not.toBeInTheDocument()
        expect(screen.getByText('Please insert password.')).toBeInTheDocument()
    })

    it('keeps another invalid field error while a different field is edited', async () => {
        const user = userEvent.setup()
        renderForm()

        await user.type(screen.getByLabelText('Email'), 'not-an-email')
        await user.type(screen.getByLabelText('Password'), 'Secret1!x')
        await user.click(screen.getByRole('button', { name: 'Login' }))

        expect(screen.getByText('Please insert email in correct format.')).toBeInTheDocument()

        await user.type(screen.getByLabelText('Password'), 'y')

        expect(screen.getByText('Please insert email in correct format.')).toBeInTheDocument()
    })

    it('clears a field error when the user empties the field', async () => {
        const user = userEvent.setup()
        renderForm()

        await user.type(screen.getByLabelText('Email'), 'not-an-email')
        await user.type(screen.getByLabelText('Password'), 'Secret1!x')
        await user.click(screen.getByRole('button', { name: 'Login' }))

        expect(screen.getByText('Please insert email in correct format.')).toBeInTheDocument()

        await user.clear(screen.getByLabelText('Email'))

        expect(screen.queryByText('Please insert email in correct format.')).not.toBeInTheDocument()
    })
})
