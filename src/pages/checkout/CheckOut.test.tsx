import { describe, expect, it, vi } from 'vitest'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import { render, screen } from '@testing-library/react'
import CheckOut from './CheckOut'
import { createTestStore, customerAuth, TestStore } from '../../test/test-utils'
import {
    Address,
    Colour,
    Order_Status,
    OrderInput,
    Role,
    Size,
    Status,
    User,
} from '../../store/types'

const { useQueryMock, useMutationMock } = vi.hoisted(() => ({
    useQueryMock: vi.fn(),
    useMutationMock: vi.fn(),
}))

vi.mock('@apollo/client', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@apollo/client')>()
    return {
        ...actual,
        useQuery: useQueryMock,
        useMutation: useMutationMock,
    }
})

vi.mock('@stripe/react-stripe-js', async () => {
    const React = await import('react')
    return {
        Elements: ({ children }: { children: React.ReactNode }) =>
            React.createElement('div', null, children),
    }
})

vi.mock('@stripe/stripe-js', () => ({
    loadStripe: vi.fn().mockResolvedValue({}),
}))

const address: Address = {
    id: 'a1',
    label: 'Home',
    street: '1 Market Street',
    city: 'Sydney',
    postcode: '2000',
    country: 'Australia',
    state: 'NSW',
    setAsDefault: true,
}

const customer: User = {
    id: 'u1',
    firstName: 'Jane',
    lastName: 'Doe',
    email: 'jane@example.com',
    registeredDate: new Date('2024-01-01'),
    address: [address],
    isActive: true,
    isVerified: true,
}

const buildOrder = (): OrderInput => ({
    userId: 'u1',
    status: Order_Status.PENDING,
    items: [
        {
            productId: 'p1',
            color: Colour.BLACK,
            quantity: 1,
            size: Size.MEDIUM,
            price: 29,
            imgUrl: 'http://example.com/tee.png',
        },
    ],
    subTotal: 29,
    tax: 2.9,
    total: 31.9,
    shippingAddress: address,
})

const renderCheckout = (store: TestStore) =>
    render(
        <Provider store={store}>
            <MemoryRouter
                initialEntries={[{ pathname: '/checkout', state: { order: buildOrder() } }]}
            >
                <HelmetProvider>
                    <CheckOut />
                </HelmetProvider>
            </MemoryRouter>
        </Provider>,
    )

describe('Checkout page', () => {
    it('renders the order summary from seeded state', () => {
        useMutationMock.mockReturnValue([vi.fn(), { loading: false }])
        useQueryMock.mockImplementation((query: { loc?: { source?: { body?: string } } }) => {
            const body = query?.loc?.source?.body || ''
            if (body.includes('userAddresses')) {
                return { data: { userAddresses: [] }, loading: false }
            }
            return {
                data: {
                    product: {
                        id: 'p1',
                        title: 'Classic Tee',
                        price: 29,
                        imgs: [{ id: 'img1', url: 'http://example.com/tee.png' }],
                    },
                },
                loading: false,
            }
        })

        const store = createTestStore({
            auth: customerAuth({
                user: { id: 'u1', role: Role.CUSTOMER },
            }),
            user: {
                status: Status.FULFILLED,
                error: null,
                users: [],
                user: customer,
                action: null,
            },
        })

        renderCheckout(store)

        expect(screen.getByRole('heading', { name: 'Checkout' })).toBeInTheDocument()
        expect(screen.getByText('Order Summary')).toBeInTheDocument()
        expect(screen.getByText('Subtotal')).toBeInTheDocument()
        expect(screen.getByText('Classic Tee')).toBeInTheDocument()
        expect(screen.getAllByText('$29').length).toBeGreaterThan(0)
        expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled()
    })
})
