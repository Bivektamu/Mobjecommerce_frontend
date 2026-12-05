import { createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit'
import { AuthStatusResponse, RootState } from './types'
import {
    getAuthStatus,
    logInGoogleUser,
    logInUser,
    loginAdmin,
    logOutUser,
    sessionExpired,
} from './slices/authSlice'
import {
    addToCart,
    deleteCart,
    deleteCartByCustomerId,
    removeFromCart,
    upDateCart,
    updateCartQuantity,
} from './slices/cartSlice'
import { setAccessToken } from '../auth/tokenManager'
import client from '../data/client'

/**
 * The single place where external writes happen. Reducers stay pure and every
 * token, storage, or cache write is triggered by an action the store observes.
 */
export const createAppListenerMiddleware = () => {
    const listener = createListenerMiddleware<RootState>()

    listener.startListening({
        matcher: isAnyOf(loginAdmin.fulfilled, logInUser.fulfilled, logInGoogleUser.fulfilled),
        effect: (action) => {
            const payload = action.payload as AuthStatusResponse
            setAccessToken(payload.accessToken ?? null)
        },
    })

    listener.startListening({
        matcher: isAnyOf(
            loginAdmin.rejected,
            logInUser.rejected,
            logInGoogleUser.rejected,
            logOutUser.fulfilled,
            logOutUser.rejected,
            getAuthStatus.rejected,
        ),
        effect: () => {
            setAccessToken(null)
        },
    })

    listener.startListening({
        matcher: isAnyOf(
            addToCart,
            removeFromCart,
            updateCartQuantity,
            upDateCart,
            deleteCart,
            deleteCartByCustomerId,
        ),
        effect: (_action, listenerApi) => {
            localStorage.setItem('cart', JSON.stringify(listenerApi.getState().cart.cart))
        },
    })

    listener.startListening({
        actionCreator: sessionExpired,
        effect: () => {
            setAccessToken(null)
            client.cache.reset()
        },
    })

    return listener
}
