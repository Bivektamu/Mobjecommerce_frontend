import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Route, Routes } from 'react-router-dom'
import { screen } from '@testing-library/react'
import OrderConfirmation from './OrderConfirmation'
import { renderWithProviders, sampleCartItem } from '../../test/test-utils'
import { Colour, Order_Status, RootState, Size } from '../../store/types'

const { useQueryMock } = vi.hoisted(() => ({ useQueryMock: vi.fn() }))

vi.mock('@apollo/client', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@apollo/client')>()
    return { ...actual, useQuery: useQueryMock }
})

const order = (status: Order_Status) => ({
    id: 'o1',
    status,
    orderNumber: 1001,
    total: 31.9,
    subTotal: 29,
    tax: 2.9,
    createdAt: '2026-01-16T10:00:00',
    items: [
        {
            productId: 'p1',
            color: Colour.BLACK,
            quantity: 1,
            size: Size.MEDIUM,
        },
    ],
    shippingAddress: {
        id: 'a1',
        label: 'Home',
        street: '1 Market Street',
        city: 'Sydney',
        postcode: '2000',
        state: 'NSW',
        country: 'Australia',
        setAsDefault: true,
    },
})

const queryResult = (data: unknown, loading = false) => ({
    data,
    loading,
    error: undefined,
    startPolling: vi.fn(),
    stopPolling: vi.fn(),
})

const mockOrderQuery = (data: unknown) => {
    useQueryMock.mockImplementation((query: { loc?: { source?: { body?: string } } }) => {
        const body = query?.loc?.source?.body || ''

        if (body.includes('orderByPaymentIntent')) {
            return queryResult(data)
        }

        return queryResult({
            product: {
                id: 'p1',
                title: 'Classic Tee',
                price: 29,
                imgs: [{ id: 'img1', url: 'http://example.com/tee.png' }],
            },
        })
    })
}

const renderConfirmation = (route: string, preloadedState?: Partial<RootState>) =>
    renderWithProviders(
        <Routes>
            <Route path="/checkout/order-confirmation" element={<OrderConfirmation />} />
            <Route path="/checkout/fail" element={<div>Failed order page</div>} />
            <Route path="/404" element={<div>Page not found</div>} />
        </Routes>,
        { route, preloadedState },
    )

describe('Order confirmation page', () => {
    beforeEach(() => {
        useQueryMock.mockReset()
    })

    it('redirects a failed order to the failure page', async () => {
        mockOrderQuery({ orderByPaymentIntent: order(Order_Status.FAILED) })

        renderConfirmation('/checkout/order-confirmation?payment_intent=pi_1')

        expect(await screen.findByText('Failed order page')).toBeInTheDocument()
    })

    it('redirects to the failure page when Stripe reports a failed redirect', async () => {
        mockOrderQuery({ orderByPaymentIntent: order(Order_Status.PENDING) })

        renderConfirmation(
            '/checkout/order-confirmation?payment_intent=pi_1&redirect_status=failed',
        )

        expect(await screen.findByText('Failed order page')).toBeInTheDocument()
    })

    it('redirects to 404 when the payment intent is missing', async () => {
        mockOrderQuery(undefined)

        renderConfirmation('/checkout/order-confirmation')

        expect(await screen.findByText('Page not found')).toBeInTheDocument()
    })

    it('shows the success summary, clears the cart, and estimates delivery', async () => {
        mockOrderQuery({ orderByPaymentIntent: order(Order_Status.COMPLETED) })

        const { store } = renderConfirmation('/checkout/order-confirmation?payment_intent=pi_1', {
            cart: { cart: [sampleCartItem()], action: null },
        })

        expect(await screen.findByText(/Thank you for your order/)).toBeInTheDocument()
        expect(screen.getByText('Friday, January 23rd')).toBeInTheDocument()
        expect(store.getState().cart.cart).toHaveLength(0)
    })
})
