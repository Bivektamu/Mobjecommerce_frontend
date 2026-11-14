import { describe, expect, it } from 'vitest'
import validateForm from './validate'
import { ValidateSchema } from '../store/types'

const buildSchema = (
    overrides: Partial<ValidateSchema<unknown>> = {},
): ValidateSchema<unknown>[] => [
    {
        name: 'email',
        type: 'email',
        value: '',
        ...overrides,
    },
]

describe('validateForm', () => {
    it('requires a value when the field is empty', () => {
        const errors = validateForm(buildSchema({ name: 'firstName', value: '' }))
        expect(errors).toEqual({ firstName: 'Please insert firstName.' })
    })

    it('rejects an empty email', () => {
        const errors = validateForm(buildSchema({ value: '' }))
        expect(errors).toEqual({ email: 'Please insert email.' })
    })

    it('rejects a malformed email', () => {
        const errors = validateForm(buildSchema({ value: 'not-an-email' }))
        expect(errors).toEqual({ email: 'Please insert email in correct format.' })
    })

    it('accepts a well formed email', () => {
        const errors = validateForm(buildSchema({ value: 'jane@example.com' }))
        expect(errors).toEqual({})
    })

    it('requires a password when it is missing', () => {
        const schema: ValidateSchema<unknown>[] = [
            { name: 'password', type: 'password', value: '' },
        ]
        expect(validateForm(schema)).toEqual({ password: 'Please insert password.' })
    })

    it('enforces password strength rules', () => {
        const schema: ValidateSchema<unknown>[] = [
            { name: 'password', type: 'password', value: 'short' },
        ]
        const errors = validateForm(schema)
        expect(errors.password).toMatch(/Minimum 8 characters/)
    })

    it('accepts a strong password', () => {
        const schema: ValidateSchema<unknown>[] = [
            { name: 'password', type: 'password', value: 'Str0ng!Pass' },
        ]
        expect(validateForm(schema)).toEqual({})
    })

    it('rejects a number that is zero or negative', () => {
        const schema: ValidateSchema<unknown>[] = [{ name: 'quantity', type: 'number', value: 0 }]
        expect(validateForm(schema)).toEqual({ quantity: 'Please insert valid quantity.' })
    })

    it('accepts a positive number', () => {
        const schema: ValidateSchema<unknown>[] = [{ name: 'quantity', type: 'number', value: 3 }]
        expect(validateForm(schema)).toEqual({})
    })

    it('requires at least one checkbox to be chosen', () => {
        const schema: ValidateSchema<unknown>[] = [{ name: 'colors', type: 'checkbox', value: [] }]
        expect(validateForm(schema)).toEqual({ colors: 'Please choose colors.' })
    })

    it('requires a file upload', () => {
        const schema: ValidateSchema<unknown>[] = [{ name: 'images', type: 'file', value: [] }]
        expect(validateForm(schema)).toEqual({ images: 'Please upload images.' })
    })

    it('uses the custom message when one is provided', () => {
        const errors = validateForm(
            buildSchema({ name: 'color', value: '', msg: 'Please select color' }),
        )
        expect(errors).toEqual({ color: 'Please select color' })
    })

    it('rejects a non alpha numeric string', () => {
        const schema: ValidateSchema<unknown>[] = [
            { name: 'orderNumber', type: 'alphaNumeric', value: 'no-digits-here' },
        ]
        const errors = validateForm(schema)
        expect(errors.orderNumber).toBe('Please insert value in alpha numeric format.')
    })

    it('accepts an alpha numeric string that starts with a letter and ends with a digit', () => {
        const schema: ValidateSchema<unknown>[] = [
            { name: 'orderNumber', type: 'alphaNumeric', value: 'order123' },
        ]
        expect(validateForm(schema)).toEqual({})
    })

    it('accumulates errors for several invalid fields', () => {
        const schema: ValidateSchema<unknown>[] = [
            { name: 'email', type: 'email', value: '' },
            { name: 'password', type: 'password', value: 'weak' },
        ]
        const errors = validateForm(schema)
        expect(Object.keys(errors)).toEqual(['email', 'password'])
    })
})
