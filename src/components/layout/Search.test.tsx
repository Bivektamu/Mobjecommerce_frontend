import { describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Search from './Search'
import { renderWithProviders, sampleProduct } from '../../test/test-utils'

const products = [
    sampleProduct(),
    sampleProduct({ id: 'p2', title: 'Autumn Jacket', slug: 'autumn-jacket' }),
]

describe('Search', () => {
    it('labels the search input for screen readers', () => {
        renderWithProviders(<Search data={products} />)

        expect(screen.getByLabelText('Search products')).toBeInTheDocument()
    })

    it('lists products that match the typed text', async () => {
        const user = userEvent.setup()
        renderWithProviders(<Search data={products} />)

        await user.type(screen.getByLabelText('Search products'), 'jacket')

        expect(screen.getByRole('link', { name: 'Autumn Jacket' })).toBeInTheDocument()
    })

    it('shows a no results message when nothing matches', async () => {
        const user = userEvent.setup()
        renderWithProviders(<Search data={products} />)

        await user.type(screen.getByLabelText('Search products'), 'zzz')

        expect(screen.getByText('No found result')).toBeInTheDocument()
    })
})
