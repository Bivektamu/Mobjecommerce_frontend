import { describe, expect, it, vi } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import WishListItem from './WishListItem'
import { renderWithProviders, sampleProduct } from '../../test/test-utils'
import { LikedProduct, Status } from '../../store/types'

const item: LikedProduct = { id: 'p1', createdAt: new Date('2024-01-01') }

const renderItem = (removeFromWishList = vi.fn()) =>
    renderWithProviders(<WishListItem item={item} removeFromWishList={removeFromWishList} />, {
        preloadedState: {
            products: {
                status: Status.FULFILLED,
                error: null,
                products: [sampleProduct()],
                action: null,
            },
        },
    })

describe('WishListItem', () => {
    it('renders the product image with the product title as alt text', () => {
        renderItem()

        expect(screen.getByAltText('Classic Tee')).toBeInTheDocument()
        expect(screen.getByText('Classic Tee')).toBeInTheDocument()
    })

    it('removes the item through its labelled button', async () => {
        const user = userEvent.setup()
        const removeFromWishList = vi.fn()
        renderItem(removeFromWishList)

        const [removeButton] = screen.getAllByRole('button', { name: 'Remove Item' })
        await user.click(removeButton)

        expect(removeFromWishList).toHaveBeenCalledWith(expect.anything(), 'p1')
    })
})
