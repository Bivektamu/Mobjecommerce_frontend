import { describe, expect, it } from 'vitest'
import { getEstimatedDelivery } from './getEstimatedDelivery'

describe('getEstimatedDelivery', () => {
    it('adds five business days to a Monday order', () => {
        expect(getEstimatedDelivery(new Date(2026, 0, 12))).toBe('Monday, January 19th')
    })

    it('skips the weekend for a Friday order', () => {
        expect(getEstimatedDelivery('2026-01-16T10:00:00')).toBe('Friday, January 23rd')
    })

    it('falls back to a business day range for an invalid date', () => {
        expect(getEstimatedDelivery('not-a-date')).toBe('3 to 5 business days')
    })
})
