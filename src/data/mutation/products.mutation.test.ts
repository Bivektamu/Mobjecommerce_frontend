import { describe, expect, it } from 'vitest'
import { Kind } from 'graphql'
import type { DocumentNode, FieldNode, OperationDefinitionNode, SelectionSetNode } from 'graphql'
import { EDIT_PRODUCT } from './products.mutation'
import { GET_PRODUCT_BY_ID } from '../query/products.query'

const rootSelection = (document: DocumentNode, root: string): SelectionSetNode | undefined => {
    const operation = document.definitions.find(
        (definition): definition is OperationDefinitionNode =>
            definition.kind === Kind.OPERATION_DEFINITION,
    )

    const field = operation?.selectionSet.selections.find(
        (selection): selection is FieldNode =>
            selection.kind === Kind.FIELD && selection.name.value === root,
    )

    return field?.selectionSet
}

const topLevelFields = (document: DocumentNode, root: string): string[] => {
    const selection = rootSelection(document, root)
    if (!selection) return []
    return selection.selections
        .filter((item): item is FieldNode => item.kind === Kind.FIELD)
        .map((item) => item.name.value)
        .sort()
}

describe('product mutations', () => {
    // covers: AC-7
    it('selects the same product fields after an edit as the detail query', () => {
        expect(topLevelFields(EDIT_PRODUCT, 'editProduct')).toEqual(
            topLevelFields(GET_PRODUCT_BY_ID, 'product'),
        )
    })
})
