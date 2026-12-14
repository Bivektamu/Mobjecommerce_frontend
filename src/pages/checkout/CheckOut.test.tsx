import { describe, expect, it, vi } from 'vitest'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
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
    Toast_Vairant,
    User,
} from '../../store/types'

const { useQueryMock, useMutationMock, elementsOptionsMock } = vi.hoisted(() => ({
    useQueryMock: vi.fn(),
    useMutationMock: vi.fn(),
    elementsOptionsMock: [] as unknown[],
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
        Elements: ({ children, options }: { children: React.ReactNode; options?: unknown }) => {
            elementsOptionsMock.push(options)
            return React.createElement('div', null, children)
        },
        PaymentElement: () => React.createElement('div', { 'data-testid': 'payment-element' }),
        useStripe: () => ({}),
        useElements: () => ({}),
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

const mockAddressAndProductQueries = (addresses: Address[] = []) => {
    useQueryMock.mockImplementation((query: { loc?: { source?: { body?: string } } }) => {
        const body = query?.loc?.source?.body || ''
        if (body.includes('userAddresses')) {
            return { data: { userAddresses: addresses }, loading: false }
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
}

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

    it('creates the payment intent with the shipping address as billing', async () => {
        const createPaymentIntent = vi.fn()
        useMutationMock.mockReturnValue([createPaymentIntent, { loading: false }])
        useQueryMock.mockImplementation((query: { loc?: { source?: { body?: string } } }) => {
            const body = query?.loc?.source?.body || ''
            if (body.includes('userAddresses')) {
                return { data: { userAddresses: [address] }, loading: false }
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

        const continueButton = screen.getByRole('button', { name: 'Continue' })
        await waitFor(() => expect(continueButton).toBeEnabled())
        fireEvent.click(continueButton)

        await waitFor(() => expect(createPaymentIntent).toHaveBeenCalledTimes(1))
        expect(createPaymentIntent).toHaveBeenCalledWith(
            expect.objectContaining({
                variables: expect.objectContaining({
                    input: expect.objectContaining({
                        billingAddress: {
                            street: '1 Market Street',
                            city: 'Sydney',
                            postcode: '2000',
                            country: 'Australia',
                            state: 'NSW',
                        },
                    }),
                }),
            }),
        )
    })

    it('enables Continue for a customer with no name or email once the address is synced', async () => {
        useMutationMock.mockReturnValue([vi.fn(), { loading: false }])
        mockAddressAndProductQueries([address])

        const store = createTestStore({
            auth: customerAuth({
                user: { id: 'u1', role: Role.CUSTOMER },
            }),
            user: {
                status: Status.FULFILLED,
                error: null,
                users: [],
                user: { ...customer, firstName: '', lastName: '', email: '' },
                action: null,
            },
        })

        renderCheckout(store)

        await screen.findByRole('combobox')
        await waitFor(() => expect(screen.getByRole('button', { name: 'Continue' })).toBeEnabled())
    })

    it('raises a danger toast when the payment intent request fails', () => {
        let onError: ((error: Error) => void) | undefined
        useMutationMock.mockImplementation(
            (_query, options: { onError?: (error: Error) => void }) => {
                onError = options.onError
                return [vi.fn(), { loading: false }]
            },
        )
        mockAddressAndProductQueries([address])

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

        act(() => onError?.(new Error('Your card was declined')))

        expect(store.getState().toasts.toasts[0]).toMatchObject({
            variant: Toast_Vairant.DANGER,
            msg: 'Your card was declined',
        })
    })

    it('raises a danger toast when the payment intent has no client secret', () => {
        let onCompleted: ((data: unknown) => void) | undefined
        useMutationMock.mockImplementation(
            (_query, options: { onCompleted?: (data: unknown) => void }) => {
                onCompleted = options.onCompleted
                return [vi.fn(), { loading: false }]
            },
        )
        mockAddressAndProductQueries([address])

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

        act(() => onCompleted?.({ createPaymentIntent: {} }))

        expect(store.getState().toasts.toasts[0]).toMatchObject({
            variant: Toast_Vairant.DANGER,
            msg: 'Unable to start payment. Please try again.',
        })
    })

    it('hands the client secret to the Elements provider', () => {
        let onCompleted: ((data: unknown) => void) | undefined
        useMutationMock.mockImplementation(
            (_query, options: { onCompleted?: (data: unknown) => void }) => {
                onCompleted = options.onCompleted
                return [vi.fn(), { loading: false }]
            },
        )
        mockAddressAndProductQueries([address])
        elementsOptionsMock.length = 0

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

        expect(screen.queryByTestId('payment-element')).not.toBeInTheDocument()

        act(() => onCompleted?.({ createPaymentIntent: { clientSecret: 'pi_1_secret_2' } }))

        expect(elementsOptionsMock.at(-1)).toEqual({ clientSecret: 'pi_1_secret_2' })
        expect(screen.getByTestId('payment-element')).toBeInTheDocument()
    })
})
