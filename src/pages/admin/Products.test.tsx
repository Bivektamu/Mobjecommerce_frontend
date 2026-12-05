import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, waitFor } from '@testing-library/react'
import Products from './Products'
import { renderWithProviders, sampleProduct } from '../../test/test-utils'
import { Action, Status } from '../../store/types'
import client from '../../data/client'

const product = sampleProduct()

const resolveProducts = () => {
    vi.mocked(client.query).mockResolvedValue({ data: { products: [product] } } as never)
}

describe('admin Products page', () => {
    beforeEach(() => {
        resolveProducts()
    })

    // covers: AC-4
    it('fetches the product list exactly once on first load', async () => {
        const { store } = renderWithProviders(<Products />, {
            preloadedState: {
                products: { status: Status.IDLE, error: null, products: [], action: null },
            },
        })

        await waitFor(() => expect(store.getState().products.action).toBe(Action.FETCH))

        expect(client.query).toHaveBeenCalledTimes(1)
    })

    // covers: AC-4
    it('refetches exactly once after a mutation so the list is fresh', async () => {
        const { store } = renderWithProviders(<Products />, {
            preloadedState: {
                products: {
                    status: Status.FULFILLED,
                    error: null,
                    products: [product],
                    action: Action.ADD,
                },
            },
        })

        await waitFor(() => expect(store.getState().products.action).toBe(Action.FETCH))

        expect(client.query).toHaveBeenCalledTimes(1)
    })

    // covers: AC-4
    it('does not fetch again when the last action was a plain fetch', async () => {
        renderWithProviders(<Products />, {
            preloadedState: {
                products: {
                    status: Status.FULFILLED,
                    error: null,
                    products: [product],
                    action: Action.FETCH,
                },
            },
        })

        await act(async () => {
            await Promise.resolve()
        })

        expect(client.query).not.toHaveBeenCalled()
    })
})
