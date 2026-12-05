import { ApolloClient, ApolloLink, InMemoryCache, fromPromise } from '@apollo/client'
import { onError } from '@apollo/client/link/error'
import { setContext } from '@apollo/client/link/context'
import createUploadLink from 'apollo-upload-client/createUploadLink.mjs'
import { getAccessToken, setAccessToken } from '../auth/tokenManager'
import { REFRESH_TOKEN } from './mutation/auth.mutation'
import { ErrorCode } from '../store/types'
import { emitSessionExpired } from '../auth/authEvents'
import { createRefreshManager } from '../auth/refreshManager'

const uri = import.meta.env.PROD ? import.meta.env.VITE_PROD_URI : import.meta.env.VITE_DEV_URI

// used only for refresh
const refreshClient = new ApolloClient({
    uri,
    credentials: 'include',
    cache: new InMemoryCache(),
})

const refreshAccessToken = async (): Promise<void> => {
    const response = await refreshClient.mutate({ mutation: REFRESH_TOKEN })
    const newAccessToken = response.data?.refreshToken?.accessToken
    if (!newAccessToken) {
        throw new Error('Refresh did not return an access token')
    }
    setAccessToken(newAccessToken)
}

// One refresh path for the whole app. If it fails the token is cleared, every
// queued request rejects instead of hanging, and the store is told to sign out.
const refreshManager = createRefreshManager(refreshAccessToken, () => {
    setAccessToken(null)
    emitSessionExpired()
})

const errorLink = onError(({ graphQLErrors, operation, forward }) => {
    const unauthenticated = graphQLErrors?.some(
        (err) => err.extensions?.code === ErrorCode.NOT_AUTHENTICATED,
    )

    if (!unauthenticated) return

    return fromPromise(refreshManager.run()).flatMap(() => forward(operation))
})

const authLink = setContext((_, { headers }) => {
    const accessToken = getAccessToken()
    return {
        headers: {
            ...headers,
            authorization: accessToken ? `Bearer ${accessToken}` : '',
            'Apollo-Require-Preflight': 'true',
        },
    }
})

// Create an upload link for handling file uploads
const uploadLink = createUploadLink({
    uri,
    credentials: 'include',
})

// Use ApolloLink.from to concatenate multiple links
const link = ApolloLink.from([
    errorLink,
    authLink,
    uploadLink,
    // httpLink,
])

const client = new ApolloClient({
    link: link,
    cache: new InMemoryCache(),
})

export default client
