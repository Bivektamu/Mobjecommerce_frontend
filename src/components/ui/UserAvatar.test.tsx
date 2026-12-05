import { describe, expect, it, vi } from 'vitest'
import { screen } from '@testing-library/react'
import UserAvatar from './UserAvatar'
import { renderWithProviders } from '../../test/test-utils'
import client from '../../data/client'

describe('UserAvatar', () => {
    it('shows the avatar with alt text', async () => {
        vi.mocked(client.query).mockResolvedValue({
            data: { userEmail: 'jane@example.com' },
        } as never)

        renderWithProviders(<UserAvatar id="u1" />)

        expect(await screen.findByAltText('User avatar')).toBeInTheDocument()
    })
})
