import { beforeEach, describe, expect, it } from 'vitest'
import {
    addToCart,
    deleteCart,
    deleteCartByCustomerId,
    removeFromCart,
    updateCartQuantity,
    upDateCart,
} from './cartSlice'
import { createTestStore, sampleCartItem } from '../../test/test-utils'

describe('cart slice', () => {
    beforeEach(() => {
        localStorage.clear()
    })

    it('adds an item to the cart and persists it', () => {
        const store = createTestStore({ cart: { cart: [] } })
        const item = sampleCartItem()

        store.dispatch(addToCart(item))

        expect(store.getState().cart.cart).toEqual([item])
        expect(JSON.parse(localStorage.getItem('cart') as string)).toEqual([item])
    })

    it('removes an item by id', () => {
        const first = sampleCartItem()
        const second = sampleCartItem({ id: 'guest_p2_BLACK_M', productId: 'p2' })
        const store = createTestStore({
            cart: { cart: [first, second] },
        })

        store.dispatch(removeFromCart(first.id))

        expect(store.getState().cart.cart).toEqual([second])
    })

    it('updates the quantity of an existing item and persists it', () => {
        const store = createTestStore({
            cart: { cart: [sampleCartItem()] },
        })

        store.dispatch(updateCartQuantity({ id: 'guest_p1_BLACK_M', quantity: 4 }))

        expect(store.getState().cart.cart[0].quantity).toBe(4)
        expect(JSON.parse(localStorage.getItem('cart') as string)[0].quantity).toBe(4)
    })

    it('replaces the whole cart with upDateCart', () => {
        const store = createTestStore({
            cart: { cart: [sampleCartItem()] },
        })
        const fresh = sampleCartItem({ id: 'guest_p3_BLACK_M', productId: 'p3' })

        store.dispatch(upDateCart([fresh]))

        expect(store.getState().cart.cart).toEqual([fresh])
    })

    it('deletes one item by id', () => {
        const first = sampleCartItem()
        const second = sampleCartItem({ id: 'guest_p2_BLACK_M', productId: 'p2' })
        const store = createTestStore({
            cart: { cart: [first, second] },
        })

        store.dispatch(deleteCart(first.id))

        expect(store.getState().cart.cart).toEqual([second])
    })

    it('removes only the guest items when the guest id is passed', () => {
        const guestItem = sampleCartItem()
        const userItem = sampleCartItem({
            id: 'u1_p1_BLACK_M',
            userId: 'u1',
        })
        const store = createTestStore({
            cart: { cart: [guestItem, userItem] },
        })

        store.dispatch(deleteCartByCustomerId('guest'))

        expect(store.getState().cart.cart).toEqual([userItem])
    })

    it('removes only the items of the signed in customer', () => {
        const otherUserItem = sampleCartItem({
            id: 'u2_p1_BLACK_M',
            userId: 'u2',
        })
        const userItem = sampleCartItem({
            id: 'u1_p1_BLACK_M',
            userId: 'u1',
        })
        const store = createTestStore({
            cart: { cart: [otherUserItem, userItem] },
        })

        store.dispatch(deleteCartByCustomerId('u1'))

        expect(store.getState().cart.cart).toEqual([otherUserItem])
    })
})
