import { describe, expect, it, vi } from 'vitest'
import { fireEvent, screen } from '@testing-library/react'
import CartItem from './CartItem'
import { renderWithProviders, sampleCartItem, sampleProduct } from '../test/test-utils'
import { Status } from '../store/types'

const renderCartItem = (quantity = 2) => {
    const cartItem = sampleCartItem({ quantity })

    return {
        cartItem,
        ...renderWithProviders(<CartItem cartItem={cartItem} />, {
            preloadedState: {
                cart: { cart: [cartItem] },
                products: {
                    status: Status.FULFILLED,
                    error: null,
                    products: [sampleProduct()],
                    action: null,
                },
            },
        }),
    }
}

describe('CartItem', () => {
    it('does not dispatch a cart update when it mounts', () => {
        const setItem = vi.spyOn(Storage.prototype, 'setItem')

        renderCartItem()

        expect(setItem).not.toHaveBeenCalled()
        setItem.mockRestore()
    })

    it('increments the quantity in the store from the plus control', () => {
        const { store } = renderCartItem()
        const input = screen.getByRole('spinbutton') as HTMLInputElement
        const plus = input.nextElementSibling as HTMLButtonElement

        fireEvent.click(plus)

        expect(store.getState().cart.cart[0].quantity).toBe(3)
        expect(JSON.parse(localStorage.getItem('cart') as string)[0].quantity).toBe(3)
    })

    it('does not decrement below one', () => {
        const { store } = renderCartItem(1)
        const input = screen.getByRole('spinbutton') as HTMLInputElement
        const minus = input.previousElementSibling as HTMLButtonElement

        fireEvent.click(minus)

        expect(store.getState().cart.cart[0].quantity).toBe(1)
    })

    it('writes a typed quantity straight to the store', () => {
        const { store } = renderCartItem()
        const input = screen.getByRole('spinbutton') as HTMLInputElement

        fireEvent.change(input, { target: { value: '5' } })

        expect(store.getState().cart.cart[0].quantity).toBe(5)
    })

    it('ignores a quantity above the product stock', () => {
        const { store } = renderCartItem()
        const input = screen.getByRole('spinbutton') as HTMLInputElement

        fireEvent.change(input, { target: { value: '11' } })

        expect(store.getState().cart.cart[0].quantity).toBe(2)
    })
})
