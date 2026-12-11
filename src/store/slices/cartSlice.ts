import { createSlice } from '@reduxjs/toolkit'
import { RootState, CartSlice } from '../types'
import { useSelector } from 'react-redux'

const initialState: CartSlice = {
    cart: JSON.parse(localStorage.getItem('cart') as string) || [],
}

const cartSlice = createSlice({
    name: 'cart',
    initialState: initialState,
    reducers: {
        addToCart: (state, action) => {
            state.cart.push(action.payload)
        },

        removeFromCart: (state, action) => {
            state.cart = state.cart.filter((cartItem) => cartItem.id !== action.payload)
        },

        updateCartQuantity: (state, action) => {
            const cart = state.cart.find((cart) => cart.id === action.payload.id)
            if (cart) cart.quantity = action.payload.quantity
        },
        upDateCart: (state, action) => {
            state.cart = action.payload
        },
        deleteCart: (state, action) => {
            const carts = state.cart.filter((cart) => cart.id !== action.payload)
            state.cart = carts
        },
        deleteCartByCustomerId: (state, action) => {
            let carts = state.cart
            if (action.payload === 'guest') {
                carts = state.cart.filter((cart) => cart.userId)
            } else {
                carts = state.cart.filter((cart) => cart.userId !== action.payload)
            }
            state.cart = carts
        },
    },
})

export const {
    addToCart,
    removeFromCart,
    updateCartQuantity,
    upDateCart,
    deleteCart,
    deleteCartByCustomerId,
} = cartSlice.actions

export const useCart = () => useSelector((state: RootState) => state.cart)

export default cartSlice.reducer
