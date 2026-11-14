import { describe, expect, it } from 'vitest'
import { Colour, ErrorCode, Size, Toast_Vairant } from '../store/types'
import { generateCartProductId, getAverageRating, getToastVariant } from './helpers'

describe('getAverageRating', () => {
    it('averages and rounds ratings to one decimal place', () => {
        expect(getAverageRating([4, 5, 5])).toBe(4.7)
        expect(getAverageRating([3, 4])).toBe(3.5)
    })

    it('returns zero for a single zero rating', () => {
        expect(getAverageRating([0])).toBe(0)
    })

    it('returns zero when ratings are missing', () => {
        expect(getAverageRating(undefined as unknown as number[])).toBe(0)
    })
})

describe('getToastVariant', () => {
    it('maps auth and server failures to danger', () => {
        expect(getToastVariant(ErrorCode.BAD_CREDENTIALS)).toBe(Toast_Vairant.DANGER)
        expect(getToastVariant(ErrorCode.NOT_AUTHENTICATED)).toBe(Toast_Vairant.DANGER)
        expect(getToastVariant(ErrorCode.NETWORK_ERROR)).toBe(Toast_Vairant.DANGER)
    })

    it('maps user input problems to warning', () => {
        expect(getToastVariant(ErrorCode.VALIDATION_ERROR)).toBe(Toast_Vairant.WARNING)
        expect(getToastVariant(ErrorCode.ALREADY_EXISTS)).toBe(Toast_Vairant.WARNING)
    })

    it('maps not found to info', () => {
        expect(getToastVariant(ErrorCode.NOT_FOUND)).toBe(Toast_Vairant.INFO)
    })
})

describe('generateCartProductId', () => {
    it('includes the user id when signed in', () => {
        const id = generateCartProductId('u1', 'p1', Colour.BLACK, Size.MEDIUM)
        expect(id).toBe('u1_p1_BLACK_M')
    })

    it('uses guest when the user is not signed in', () => {
        const id = generateCartProductId(null, 'p1', Colour.RED, Size.LARGE)
        expect(id).toBe('guest_p1_RED_L')
    })
})
