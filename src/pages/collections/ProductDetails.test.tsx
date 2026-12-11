import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Provider } from 'react-redux'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import { fireEvent, render, screen } from '@testing-library/react'
import ProductDetails from './ProductDetails'
import { createTestStore, guestAuth, sampleCartItem, sampleProduct } from '../../test/test-utils'
import { Colour, Size, Status } from '../../store/types'
import type { RootState } from '../../store/types'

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

const product = sampleProduct({ description: 'A comfortable cotton t shirt.' })

const renderProductDetails = (preloadedState: Partial<RootState>) => {
    const store = createTestStore(preloadedState)
    return {
        store,
        ...render(
            <Provider store={store}>
                <MemoryRouter initialEntries={['/collections/classic-tee']}>
                    <HelmetProvider>
                        <Routes>
                            <Route path="/collections/:slug" element={<ProductDetails />} />
                        </Routes>
                    </HelmetProvider>
                </MemoryRouter>
            </Provider>,
        ),
    }
}

const productsState = {
    status: Status.FULFILLED,
    error: null,
    products: [product],
    action: null,
}

const selectVariant = () => {
    fireEvent.click(
        document.querySelector('input[name="color"][value="BLACK"]') as HTMLInputElement,
    )
    fireEvent.click(document.querySelector('input[name="size"][value="M"]') as HTMLInputElement)
}

const changeQuantity = (quantity: string) => {
    fireEvent.change(document.querySelector('input[name="quantity"]') as HTMLInputElement, {
        target: { value: quantity },
    })
}

const submitAddToCart = () => {
    const button = screen.getByRole('button', { name: /cart/i })
    fireEvent.submit(button.closest('form') as HTMLFormElement)
}

describe('Product details page', () => {
    beforeEach(() => {
        useMutationMock.mockReturnValue([vi.fn(), { loading: false }])
        useQueryMock.mockReturnValue({
            data: { productReviews: [] },
            loading: false,
            error: undefined,
            refetch: vi.fn(),
        })
    })

    it('renders the product title, price, and add to cart form', () => {
        renderProductDetails({ auth: guestAuth(), products: productsState })

        expect(screen.getByRole('heading', { name: 'Classic Tee' })).toBeInTheDocument()
        expect(screen.getAllByText('$29').length).toBeGreaterThan(0)
        expect(screen.getByRole('button', { name: 'Add to Cart' })).toBeInTheDocument()
        expect(screen.getByText('A comfortable cotton t shirt.')).toBeInTheDocument()
    })

    it('shows the similar products section', () => {
        renderProductDetails({ auth: guestAuth(), products: productsState })

        expect(screen.getByText('You might also like')).toBeInTheDocument()
    })

    it('does not add the product or toast while the form mounts untouched', () => {
        const { store } = renderProductDetails({
            auth: guestAuth(),
            products: productsState,
        })

        expect(store.getState().cart.cart).toHaveLength(0)
        expect(store.getState().toasts.toasts).toHaveLength(0)
    })

    it('adds the selected variant and shows one success toast', () => {
        const { store } = renderProductDetails({
            auth: guestAuth(),
            products: productsState,
        })

        selectVariant()
        changeQuantity('3')
        submitAddToCart()

        expect(store.getState().cart.cart).toEqual([
            expect.objectContaining({
                id: 'guest_p1_BLACK_M',
                productId: 'p1',
                color: Colour.BLACK,
                size: Size.MEDIUM,
                quantity: 3,
            }),
        ])
        expect(store.getState().toasts.toasts).toHaveLength(1)
        expect(store.getState().toasts.toasts[0].msg).toBe('Product added to cart')
    })

    it('updates an existing variant in place and shows one update toast', () => {
        const { store } = renderProductDetails({
            auth: guestAuth(),
            products: productsState,
            cart: { cart: [sampleCartItem()] },
        })

        selectVariant()
        changeQuantity('4')
        submitAddToCart()

        expect(store.getState().cart.cart).toHaveLength(1)
        expect(store.getState().cart.cart[0].quantity).toBe(4)
        expect(store.getState().toasts.toasts).toHaveLength(1)
        expect(store.getState().toasts.toasts[0].msg).toBe('Item updated on cart')
    })
})
