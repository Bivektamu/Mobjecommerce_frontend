import { describe, expect, it } from 'vitest'
import getMonth from './getMonth'

describe('getMonth', () => {
    it('returns the month name for a given number', () => {
        expect(getMonth(1)).toBe('January')
        expect(getMonth(6)).toBe('June')
        expect(getMonth(12)).toBe('December')
    })
})
