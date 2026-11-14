import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Provider } from 'react-redux'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import { render, screen } from '@testing-library/react'
import ProductDetails from './ProductDetails'
import { createTestStore, guestAuth, sampleProduct } from '../../test/test-utils'
import { Status } from '../../store/types'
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
    return render(
        <Provider store={store}>
            <MemoryRouter initialEntries={['/collections/classic-tee']}>
                <HelmetProvider>
                    <Routes>
                        <Route path="/collections/:slug" element={<ProductDetails />} />
                    </Routes>
                </HelmetProvider>
            </MemoryRouter>
        </Provider>,
    )
}

const productsState = {
    status: Status.FULFILLED,
    error: null,
    products: [product],
    action: null,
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
})
