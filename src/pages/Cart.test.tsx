import { beforeEach, describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Cart from './Cart'
import {
    customerAuth,
    renderWithProviders,
    sampleCartItem,
    sampleProduct,
} from '../test/test-utils'
import { Status } from '../store/types'

const product = sampleProduct()
const cartItem = sampleCartItem({ id: 'u1_p1_BLACK_M', userId: 'u1' })

const cartState = {
    auth: customerAuth(),
    products: {
        status: Status.FULFILLED,
        error: null,
        products: [product],
        action: null,
    },
    cart: { cart: [cartItem], action: null },
}

describe('Cart page', () => {
    beforeEach(() => {
        // The delete confirmation renders through a portal into #root.
        document.body.innerHTML = '<div id="root"></div>'
    })

    it('renders the cart items and the order summary', () => {
        renderWithProviders(<Cart />, {
            route: '/cart',
            preloadedState: cartState,
        })

        expect(screen.getByText('Your Cart')).toBeInTheDocument()
        expect(screen.getByText('Classic Tee')).toBeInTheDocument()
        expect(screen.getByText('Order Summary')).toBeInTheDocument()
        expect(screen.getByText('$58')).toBeInTheDocument()
        expect(screen.getByText('$63.8')).toBeInTheDocument()
    })

    it('removes an item after confirming the delete', async () => {
        const user = userEvent.setup()
        const { store } = renderWithProviders(<Cart />, {
            route: '/cart',
            preloadedState: cartState,
        })

        const deleteButton = document.querySelector('button.bg-cultured')
        expect(deleteButton).not.toBeNull()
        await user.click(deleteButton as HTMLButtonElement)

        expect(
            screen.getByText('Are you sure you want to delete this product?'),
        ).toBeInTheDocument()

        await user.click(screen.getByRole('button', { name: 'Delete' }))

        expect(store.getState().cart.cart).toHaveLength(0)
        expect(screen.getByText(/no items in your cart/i)).toBeInTheDocument()
    })
})
