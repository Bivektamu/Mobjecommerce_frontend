import { describe, expect, it } from 'vitest'
import { GoogleOAuthProvider } from '@react-oauth/google'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import LogIn from './LogIn'
import { createTestStore, guestAuth } from '../test/test-utils'

const renderLogIn = () => {
    const store = createTestStore({ auth: guestAuth() })
    return render(
        <GoogleOAuthProvider clientId="test-client-id">
            <Provider store={store}>
                <MemoryRouter initialEntries={['/login']}>
                    <HelmetProvider>
                        <LogIn />
                    </HelmetProvider>
                </MemoryRouter>
            </Provider>
        </GoogleOAuthProvider>,
    )
}

describe('LogIn page', () => {
    it('renders the sign in form and the Google option', () => {
        renderLogIn()

        expect(screen.getByRole('heading', { name: 'Login' })).toBeInTheDocument()
        expect(screen.getByLabelText('Email')).toBeInTheDocument()
        expect(screen.getByLabelText('Password')).toBeInTheDocument()
        expect(screen.getByRole('button', { name: 'Continue on Google' })).toBeInTheDocument()
    })

    it('validates input on the login form without a network call', async () => {
        const user = userEvent.setup()
        renderLogIn()

        await user.click(screen.getByRole('button', { name: 'Login' }))

        expect(screen.getByText('Please insert email.')).toBeInTheDocument()
        expect(screen.getByText('Please insert password.')).toBeInTheDocument()
    })

    it('rejects a malformed email', async () => {
        const user = userEvent.setup()
        renderLogIn()

        await user.type(screen.getByLabelText('Email'), 'not-an-email')
        await user.type(screen.getByLabelText('Password'), 'secret')
        await user.click(screen.getByRole('button', { name: 'Login' }))

        expect(screen.getByText('Please insert email in correct format.')).toBeInTheDocument()
    })
})
