import { describe, expect, it } from 'vitest'
import { Route, Routes } from 'react-router-dom'
import { screen } from '@testing-library/react'
import PrivateRoute from './Private'
import { Role, Status } from '../store/types'
import { customerAuth, guestAuth, renderWithProviders } from '../test/test-utils'

const adminAuth = () => customerAuth({ user: { id: 'a1', role: Role.ADMIN } })

const guardedRoutes = (
    <Routes>
        <Route
            path="/account"
            element={<PrivateRoute requireRole={Role.CUSTOMER} redirectTo="/login" />}
        >
            <Route index element={<p>customer page</p>} />
        </Route>
        <Route path="/login" element={<p>login page</p>} />

        <Route
            path="/admin"
            element={<PrivateRoute requireRole={Role.ADMIN} redirectTo="/admin/login" />}
        >
            <Route index element={<p>admin page</p>} />
        </Route>
        <Route path="/admin/login" element={<p>admin login page</p>} />
    </Routes>
)

describe('PrivateRoute', () => {
    it('sends a guest on a customer route to the customer login', () => {
        renderWithProviders(guardedRoutes, {
            route: '/account',
            preloadedState: { auth: guestAuth() },
        })

        expect(screen.getByText('login page')).toBeInTheDocument()
        expect(screen.queryByText('customer page')).not.toBeInTheDocument()
    })

    it('lets a customer through to a customer route', () => {
        renderWithProviders(guardedRoutes, {
            route: '/account',
            preloadedState: { auth: customerAuth() },
        })

        expect(screen.getByText('customer page')).toBeInTheDocument()
        expect(screen.queryByText('login page')).not.toBeInTheDocument()
    })

    it('sends an admin on a customer route to the customer login', () => {
        renderWithProviders(guardedRoutes, {
            route: '/account',
            preloadedState: { auth: adminAuth() },
        })

        expect(screen.getByText('login page')).toBeInTheDocument()
        expect(screen.queryByText('customer page')).not.toBeInTheDocument()
    })

    it('sends a guest on an admin route to the admin login', () => {
        renderWithProviders(guardedRoutes, {
            route: '/admin',
            preloadedState: { auth: guestAuth() },
        })

        expect(screen.getByText('admin login page')).toBeInTheDocument()
        expect(screen.queryByText('admin page')).not.toBeInTheDocument()
    })

    it('sends a customer on an admin route to the admin login', () => {
        renderWithProviders(guardedRoutes, {
            route: '/admin',
            preloadedState: { auth: customerAuth() },
        })

        expect(screen.getByText('admin login page')).toBeInTheDocument()
        expect(screen.queryByText('admin page')).not.toBeInTheDocument()
    })

    it('lets an admin through to an admin route', () => {
        renderWithProviders(guardedRoutes, {
            route: '/admin',
            preloadedState: { auth: adminAuth() },
        })

        expect(screen.getByText('admin page')).toBeInTheDocument()
        expect(screen.queryByText('admin login page')).not.toBeInTheDocument()
    })

    it('shows the loader instead of redirecting while the bootstrap is pending', () => {
        renderWithProviders(guardedRoutes, {
            route: '/account',
            preloadedState: { auth: guestAuth({ status: Status.PENDING }) },
        })

        expect(document.querySelector('#preloader')).toBeInTheDocument()
        expect(screen.queryByText('login page')).not.toBeInTheDocument()
    })

    it('shows the loader instead of redirecting while the bootstrap is idle', () => {
        renderWithProviders(guardedRoutes, {
            route: '/admin',
            preloadedState: { auth: guestAuth({ status: Status.IDLE }) },
        })

        expect(document.querySelector('#preloader')).toBeInTheDocument()
        expect(screen.queryByText('admin login page')).not.toBeInTheDocument()
    })
})
