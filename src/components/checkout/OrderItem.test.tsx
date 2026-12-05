import { describe, expect, it, vi } from 'vitest'
import { within } from '@testing-library/react'
import OrderItem from './OrderItem'
import { renderWithProviders, sampleProduct } from '../../test/test-utils'
import { Colour, OrderItem as OrderItemType, Size } from '../../store/types'

const { useQueryMock } = vi.hoisted(() => ({ useQueryMock: vi.fn() }))

vi.mock('@apollo/client', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@apollo/client')>()
    return { ...actual, useQuery: useQueryMock }
})

const item: OrderItemType = {
    productId: 'p1',
    color: Colour.BLACK,
    quantity: 2,
    size: Size.MEDIUM,
}

describe('checkout OrderItem', () => {
    it('renders the product details with alt text and computed total', () => {
        useQueryMock.mockReturnValue({ data: { product: sampleProduct() }, loading: false })

        const { container } = renderWithProviders(<OrderItem item={item} />)
        const queries = within(container)

        expect(queries.getByAltText('Classic Tee')).toBeInTheDocument()
        expect(queries.getByText('Classic Tee')).toBeInTheDocument()
        expect(queries.getByText('Size: M')).toBeInTheDocument()
        expect(queries.getByText('Quantity: 2')).toBeInTheDocument()
        expect(queries.getByText('$58')).toBeInTheDocument()
    })

    it('shows the loader while the product is loading', () => {
        useQueryMock.mockReturnValue({ data: undefined, loading: true })

        const { container } = renderWithProviders(<OrderItem item={item} />)

        expect(within(container).queryByAltText('Classic Tee')).not.toBeInTheDocument()
    })
})
