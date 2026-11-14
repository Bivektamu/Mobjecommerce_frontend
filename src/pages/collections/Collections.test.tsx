import { describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import Collections from './Collections'
import { guestAuth, renderWithProviders, sampleProduct } from '../../test/test-utils'
import { Status } from '../../store/types'

const product = sampleProduct()
const hoodie = sampleProduct({
    id: 'p2',
    title: 'Comfy Hoodie',
    slug: 'comfy-hoodie',
    category: 'Hoodies',
    price: 59,
})

describe('Collections page', () => {
    it('renders products from the seeded store state', async () => {
        renderWithProviders(<Collections />, {
            route: '/collections',
            preloadedState: {
                auth: guestAuth(),
                products: {
                    status: Status.FULFILLED,
                    error: null,
                    products: [product, hoodie],
                    action: null,
                },
            },
        })

        expect(screen.getByText('Classic Tee')).toBeInTheDocument()
        expect(screen.getByText('Comfy Hoodie')).toBeInTheDocument()
        expect(screen.getByText('Showing 2 results.')).toBeInTheDocument()
    })

    it('builds category filter options from the available products', async () => {
        renderWithProviders(<Collections />, {
            route: '/collections',
            preloadedState: {
                auth: guestAuth(),
                products: {
                    status: Status.FULFILLED,
                    error: null,
                    products: [product, hoodie],
                    action: null,
                },
            },
        })

        expect(await screen.findByRole('checkbox', { name: 'Tshirts' })).toBeInTheDocument()
        expect(screen.getByRole('checkbox', { name: 'Hoodies' })).toBeInTheDocument()
    })
})
