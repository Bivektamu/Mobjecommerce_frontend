import { describe, expect, it } from 'vitest'
import { GET_ORDERS } from './orders.query'

// Covers feature 11 (dead page and query cleanup): GET_ORDERS must no longer
// declare the unused `limit` variable, so the query matches the running app.
const firstOperation = () => {
    const operation = GET_ORDERS.definitions[0]
    if (!operation || operation.kind !== 'OperationDefinition') {
        throw new Error('GET_ORDERS must start with an operation definition')
    }
    return operation
}

const ordersField = () => {
    const field = firstOperation().selectionSet.selections[0]
    if (!field || field.kind !== 'Field') {
        throw new Error('GET_ORDERS must select a field first')
    }
    return field
}

describe('GET_ORDERS query document', () => {
    it('declares no variables', () => {
        expect(firstOperation().variableDefinitions ?? []).toHaveLength(0)
    })

    it('queries the orders field without any argument', () => {
        const field = ordersField()

        expect(field.name.value).toBe('orders')
        expect(field.arguments ?? []).toHaveLength(0)
    })
})
