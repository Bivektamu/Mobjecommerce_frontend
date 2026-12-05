import { configureStore } from '@reduxjs/toolkit'
import austSlice, { sessionExpired } from './slices/authSlice'
import { useDispatch } from 'react-redux'
import toastSlice from './slices/toastSlice'
import productSlice from './slices/productSlice'
import userSlice from './slices/userSlice'
import cartSlice from './slices/cartSlice'
import { createAppListenerMiddleware } from './listeners'
import { onSessionExpired } from '../auth/authEvents'

const listenerMiddleware = createAppListenerMiddleware()

export const Store = configureStore({
    reducer: {
        auth: austSlice,
        toasts: toastSlice,
        user: userSlice,
        products: productSlice,
        cart: cartSlice,
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware().prepend(listenerMiddleware.middleware),
})

onSessionExpired(() => {
    Store.dispatch(sessionExpired())
})

type StoreDispatch = typeof Store.dispatch
export const useStoreDispatch = () => useDispatch<StoreDispatch>()
