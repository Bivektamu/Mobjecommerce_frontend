import { describe, expect, it } from 'vitest'
import { addProduct, deleteProduct, getProducts } from './productSlice'
import { createTestStore, sampleProduct } from '../../test/test-utils'
import { Action, ErrorCode, Status } from '../types'
import type { ProductInput } from '../types'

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
})
