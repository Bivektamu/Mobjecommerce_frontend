import { renderHook } from '@testing-library/react'
import { ReactElement } from 'react'
import { describe, expect, it } from 'vitest'
import useAvatar from './useAvatar'

type AvatarElement = ReactElement<{ alt?: string; src?: string }>

describe('useAvatar', () => {
    it('returns a placeholder element without an email', () => {
        const { result } = renderHook(() => useAvatar())

        expect((result.current.avatar as AvatarElement).type).not.toBe('img')
    })

    it('returns a labelled avatar image for an email', () => {
        const { result } = renderHook(() => useAvatar('jane@example.com'))

        const avatar = result.current.avatar as AvatarElement

        expect(avatar.type).toBe('img')
        expect(avatar.props.alt).toBe('User avatar')
        expect(typeof avatar.props.src).toBe('string')
    })
})
