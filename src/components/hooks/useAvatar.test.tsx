import { act, renderHook } from '@testing-library/react'
import { ReactElement } from 'react'
import { describe, expect, it } from 'vitest'
import useAvatar from './useAvatar'

type AvatarElement = ReactElement<{ alt?: string; src?: string }>

describe('useAvatar', () => {
    it('returns a placeholder element until an email is set', () => {
        const { result } = renderHook(() => useAvatar())

        expect((result.current.avatar as AvatarElement).type).not.toBe('img')
    })

    it('returns a labelled avatar image once an email is set', () => {
        const { result } = renderHook(() => useAvatar())

        act(() => {
            result.current.setAvatarEmail('jane@example.com')
        })

        const avatar = result.current.avatar as AvatarElement

        expect(avatar.type).toBe('img')
        expect(avatar.props.alt).toBe('User avatar')
        expect(typeof avatar.props.src).toBe('string')
    })
})
