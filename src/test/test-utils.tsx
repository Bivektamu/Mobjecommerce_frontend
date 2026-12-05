/* eslint-disable react-refresh/only-export-components */
import { ReactElement, ReactNode } from 'react'
import { configureStore } from '@reduxjs/toolkit'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import { render, RenderOptions } from '@testing-library/react'
import authReducer, { sessionExpired } from '../store/slices/authSlice'
import toastReducer from '../store/slices/toastSlice'
import userReducer from '../store/slices/userSlice'
import productReducer from '../store/slices/productSlice'
import cartReducer from '../store/slices/cartSlice'
import { createAppListenerMiddleware } from '../store/listeners'
import { onSessionExpired } from '../auth/authEvents'
import {
    Auth,
    Cart,
    Colour,
    Product,
    Role,
    RootState,
    Size,
    Status,
    ToastSlice,
} from '../store/types'

const rootReducer = {
    auth: authReducer,
    toasts: toastReducer,
    user: userReducer,
    products: productReducer,
    cart: cartReducer,
}

export const makeDefaultRootState = (): RootState => ({
    auth: { isLoggedIn: false, user: null, status: Status.IDLE, error: null },
    toasts: { toasts: [] },
    user: {
        status: Status.IDLE,
        error: null,
        users: [],
        user: null,
        action: null,
    },
    products: {
        status: Status.IDLE,
        error: null,
        products: [],
        action: null,
    },
    cart: { cart: [], action: null },
})

export const mergeRootState = (base: RootState, overrides: Partial<RootState>): RootState => ({
    auth: { ...base.auth, ...overrides.auth },
    toasts: { ...base.toasts, ...overrides.toasts },
    user: { ...base.user, ...overrides.user },
    products: { ...base.products, ...overrides.products },
    cart: { ...base.cart, ...overrides.cart },
})

export const createTestStore = (preloadedState?: Partial<RootState>) => {
    const state = preloadedState
        ? mergeRootState(makeDefaultRootState(), preloadedState)
        : makeDefaultRootState()
    const listenerMiddleware = createAppListenerMiddleware()
    const store = configureStore({
        reducer: rootReducer,
        preloadedState: state,
        middleware: (getDefaultMiddleware) =>
            getDefaultMiddleware().prepend(listenerMiddleware.middleware),
    })

    onSessionExpired(() => {
        store.dispatch(sessionExpired())
    })

    return store
}

export type TestStore = ReturnType<typeof createTestStore>

type CustomRenderOptions = {
    preloadedState?: Partial<RootState>
    route?: string
    renderOptions?: Omit<RenderOptions, 'wrapper'>
}

const AllTheProviders = ({
    store,
    route,
    children,
}: {
    store: TestStore
    route: string
    children: ReactNode
}) => (
    <Provider store={store}>
        <MemoryRouter initialEntries={[route]}>
            <HelmetProvider>{children}</HelmetProvider>
        </MemoryRouter>
    </Provider>
)

export const renderWithProviders = (ui: ReactElement, options: CustomRenderOptions = {}) => {
    const store = createTestStore(options.preloadedState)
    const route = options.route || '/'
    return {
        store,
        ...render(ui, {
            wrapper: ({ children }) => (
                <AllTheProviders store={store} route={route}>
                    {children}
                </AllTheProviders>
            ),
            ...options.renderOptions,
        }),
    }
}

// Auth seeds

export const customerAuth = (overrides: Partial<Auth> = {}): Auth => ({
    isLoggedIn: true,
    user: { id: 'u1', role: Role.CUSTOMER },
    status: Status.FULFILLED,
    error: null,
    ...overrides,
})

export const guestAuth = (overrides: Partial<Auth> = {}): Auth => ({
    isLoggedIn: false,
    user: null,
    status: Status.FULFILLED,
    error: null,
    ...overrides,
})

export const toastSliceState = (overrides: Partial<ToastSlice> = {}): ToastSlice => ({
    toasts: [],
    ...overrides,
})

// Data factories

export const sampleProduct = (overrides: Partial<Product> = {}): Product => ({
    id: 'p1',
    imgs: [{ id: 'img1', url: 'http://example.com/tee.png', fileName: 'tee.png' }],
    title: 'Classic Tee',
    slug: 'classic-tee',
    description: 'A comfortable cotton t shirt in a classic cut.',
    colors: [Colour.BLACK],
    sizes: [Size.MEDIUM],
    price: 29,
    quantity: 10,
    sku: 'SKU-TEE-001',
    stockStatus: true,
    category: 'Tshirts',
    featured: true,
    ...overrides,
})

export const sampleCartItem = (overrides: Partial<Cart> = {}): Cart => ({
    id: 'guest_p1_BLACK_M',
    productId: 'p1',
    userId: null,
    color: Colour.BLACK,
    quantity: 2,
    size: Size.MEDIUM,
    price: 29,
    imgUrl: 'http://example.com/tee.png',
    ...overrides,
})
