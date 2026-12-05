import { gql } from '@apollo/client'

export const CREATE_PRODUCT = gql`
    mutation CreateProduct($input: CreateProduct) {
        createProduct(input: $input) {
            colors
            description
            featured
            id
            imgs {
                id
                url
            }
            price
            quantity
            sizes
            sku
            slug
            stockStatus
            title
        }
    }
`
export const EDIT_PRODUCT = gql`
    mutation EditProduct($input: EditProduct) {
        editProduct(input: $input) {
            id
            title
            slug
            description
            colors
            sizes
            price
            quantity
            imgs {
                id
                url
            }
            category
            sku
            stockStatus
            featured
        }
    }
`

export const DELETE_PRODUCT = gql`
    mutation Mutation($deleteProductId: ID) {
        deleteProduct(id: $deleteProductId) {
            success
        }
    }
`
