import { describe, expect, it, vi } from 'vitest'
import { addProduct, deleteProduct, editProduct, getProducts } from './productSlice'
import { createTestStore, sampleProduct } from '../../test/test-utils'
import { Action, ErrorCode, Status } from '../types'
import type { ProductEditInput, ProductInput } from '../types'
import client from '../../data/client'

const productForm: ProductInput = {
    title: 'New Hoodie',
    slug: 'new-hoodie',
    description: 'A warm hoodie',
    colors: [],
    sizes: [],
    sku: 'SKU-HOODIE',
    category: 'Hoodies',
    featured: false,
    quantity: 5,
    price: 49,
    stockStatus: true,
    imgs: [],
}

describe('product slice', () => {
    it('stores products after a successful fetch', () => {
        const store = createTestStore()
        const product = sampleProduct()

        store.dispatch(getProducts.fulfilled([product], 'request-id', undefined))

        const products = store.getState().products
        expect(products.status).toBe(Status.FULFILLED)
        expect(products.action).toBe(Action.FETCH)
        expect(products.products).toHaveLength(1)
        expect(products.products[0].title).toBe('Classic Tee')
    })

    it('records the error when a fetch fails', () => {
        const store = createTestStore()
        store.dispatch({
            type: getProducts.rejected.type,
            payload: { message: 'Down', code: ErrorCode.NETWORK_ERROR },
        })

        const products = store.getState().products
        expect(products.status).toBe(Status.REJECTED)
        expect(products.error?.code).toBe(ErrorCode.NETWORK_ERROR)
    })

    it('adds a product to the list', () => {
        const store = createTestStore()
        const added = sampleProduct({ id: 'p9', title: 'New Hoodie' })

        store.dispatch(addProduct.fulfilled(added, 'request-id', productForm))

        const products = store.getState().products
        expect(products.action).toBe(Action.ADD)
        expect(products.products).toEqual([added])
    })

    it('marks a delete as fulfilled', () => {
        const store = createTestStore()
        store.dispatch(deleteProduct.fulfilled({ success: true }, 'request-id', 'p1'))

        expect(store.getState().products.action).toBe(Action.DELETE)
    })

    it('never resets the whole Apollo store on a product mutation', () => {
        const store = createTestStore()
        const added = sampleProduct({ id: 'p9' })
        const editInput = { ...added, oldImgs: [], newImgs: [] } as ProductEditInput

        store.dispatch(getProducts.fulfilled([added], 'request-id', undefined))
        store.dispatch(addProduct.fulfilled(added, 'request-id', productForm))
        store.dispatch(editProduct.fulfilled(added, 'request-id', editInput))
        store.dispatch(deleteProduct.fulfilled({ success: true }, 'request-id', added.id))

        expect(client.resetStore).not.toHaveBeenCalled()
    })

    it('fetches products with a network only policy', async () => {
        const store = createTestStore()
        const product = sampleProduct()
        vi.mocked(client.query).mockResolvedValue({ data: { products: [product] } } as never)

        await store.dispatch(getProducts())

        expect(client.query).toHaveBeenCalledWith(
            expect.objectContaining({ fetchPolicy: 'network-only' }),
        )
    })

    it('evicts the deleted product and collects garbage', async () => {
        const store = createTestStore()
        vi.mocked(client.mutate).mockResolvedValue({
            data: { deleteProduct: { success: true } },
        } as never)

        await store.dispatch(deleteProduct('p1'))

        expect(client.cache.evict).toHaveBeenCalledWith({ id: 'Product:p1' })
        expect(client.cache.gc).toHaveBeenCalledTimes(1)
    })

    // covers: AC-7
    it('updates the edited product in place instead of appending a duplicate', () => {
        const store = createTestStore({
            products: {
                status: Status.FULFILLED,
                error: null,
                products: [sampleProduct()],
                action: null,
            },
        })
        const edited = sampleProduct({ title: 'Updated Tee' })
        const editInput = { ...edited, oldImgs: [], newImgs: [] } as ProductEditInput

        store.dispatch(editProduct.fulfilled(edited, 'request-id', editInput))

        const products = store.getState().products.products
        expect(products).toHaveLength(1)
        expect(products[0].title).toBe('Updated Tee')
    })
})
