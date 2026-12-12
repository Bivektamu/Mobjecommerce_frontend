import { describe, expect, it } from 'vitest'
import { GoogleOAuthProvider } from '@react-oauth/google'
import { Provider } from 'react-redux'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import LogIn from './LogIn'
import { createTestStore, customerAuth, guestAuth } from '../test/test-utils'

const CartStub = () => {
    const { state } = useLocation()
    const mergeCart = (state as { mergeCart?: boolean } | null)?.mergeCart
    return <p>cart page merge={String(mergeCart)}</p>
}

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

const renderLoggedInLogIn = (state?: { mergeCart?: boolean }) => {
    const store = createTestStore({ auth: customerAuth() })
    return render(
        <GoogleOAuthProvider clientId="test-client-id">
            <Provider store={store}>
                <MemoryRouter initialEntries={[{ pathname: '/login', state }]}>
                    <HelmetProvider>
                        <Routes>
                            <Route path="/login" element={<LogIn />} />
                            <Route path="/cart" element={<CartStub />} />
                            <Route path="/" element={<p>home page</p>} />
                        </Routes>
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

    it('sends an already signed in customer back to the home page', () => {
        renderLoggedInLogIn()

        expect(screen.getByText('home page')).toBeInTheDocument()
    })

    it('carries the pending cart merge to the cart for a signed in customer', () => {
        renderLoggedInLogIn({ mergeCart: true })

        expect(screen.getByText('cart page merge=true')).toBeInTheDocument()
    })
})
