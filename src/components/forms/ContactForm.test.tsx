import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ContactForm from './ContactForm'

const renderForm = () => render(<ContactForm />)

describe('ContactForm', () => {
    it('shows an error for each required field on an empty submit', async () => {
        const user = userEvent.setup()
        renderForm()

        await user.click(screen.getByRole('button', { name: 'Send Message' }))

        expect(screen.getByText('Please insert first name.')).toBeInTheDocument()
        expect(screen.getByText('Please insert last name.')).toBeInTheDocument()
        expect(screen.getByText('Please insert email.')).toBeInTheDocument()
        expect(screen.getByText('Please insert subject.')).toBeInTheDocument()
        expect(screen.getByText('Please insert message.')).toBeInTheDocument()
    })

    it('clears only the edited field error', async () => {
        const user = userEvent.setup()
        renderForm()

        await user.click(screen.getByRole('button', { name: 'Send Message' }))

        await user.type(screen.getByLabelText('First name'), 'Ada')

        expect(screen.queryByText('Please insert first name.')).not.toBeInTheDocument()
        expect(screen.getByText('Please insert last name.')).toBeInTheDocument()
        expect(screen.getByText('Please insert message.')).toBeInTheDocument()
    })

    it('clears the subject error when an enquiry type is chosen', async () => {
        const user = userEvent.setup()
        renderForm()

        await user.click(screen.getByRole('button', { name: 'Send Message' }))

        await user.selectOptions(screen.getByLabelText('Subject'), 'payments')

        expect(screen.queryByText('Please insert subject.')).not.toBeInTheDocument()
        expect(screen.getByText('Please insert message.')).toBeInTheDocument()
    })
})
