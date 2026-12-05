import { describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import ProductCard from './ProductCard'
import { renderWithProviders, sampleProduct } from '../../test/test-utils'

describe('ProductCard', () => {
    it('names the product link with the product title image alt', () => {
        renderWithProviders(<ProductCard item={sampleProduct()} />)

        expect(screen.getByAltText('Classic Tee')).toBeInTheDocument()
        expect(screen.getByRole('link', { name: 'Classic Tee' })).toHaveAttribute(
            'href',
            '/collections/classic-tee',
        )
    })

    it('shows the in stock label and price', () => {
        renderWithProviders(<ProductCard item={sampleProduct()} />)

        expect(screen.getByText('in stock')).toBeInTheDocument()
        expect(screen.getByText('$29')).toBeInTheDocument()
    })

    it('shows the out of stock label when unavailable', () => {
        renderWithProviders(<ProductCard item={sampleProduct({ stockStatus: false })} />)

        expect(screen.getByText('out of stock')).toBeInTheDocument()
    })
})
