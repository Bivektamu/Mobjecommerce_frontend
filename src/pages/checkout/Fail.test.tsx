import { describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import Fail from './Fail'
import { renderWithProviders } from '../../test/test-utils'

describe('Failed order page', () => {
    it('shows the failure message and links back to shopping', () => {
        renderWithProviders(<Fail />, { route: '/checkout/fail' })

        expect(screen.getByRole('heading', { name: 'Failed Order' })).toBeInTheDocument()
        expect(screen.getByText(/problem processing your order/)).toBeInTheDocument()
        expect(screen.getByRole('link', { name: 'Back to cart' })).toHaveAttribute('href', '/cart')
        expect(screen.getByRole('link', { name: 'Continue shopping' })).toHaveAttribute(
            'href',
            '/collections',
        )
    })
})
