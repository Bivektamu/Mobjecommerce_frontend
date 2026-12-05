# AGENTS.md

## Stack

GraphQL data access through Apollo Client. The client setup is in `src/data/client.ts`. GraphQL documents are split between `src/data/query` and `src/data/mutation`.

## Structure

- `src/data/client.ts` the Apollo Client instance with auth, error, and upload links.
- `src/data/query/*.ts` read queries as `gql` templates.
- `src/data/mutation/*.ts` write mutations as `gql` templates.
- `src/data/payment.graphql.ts` payment intent mutations.

## Rules

- Put every GraphQL document in a named `gql` template export. Never inline GraphQL in a component or thunk.
- Use `client.query` for reads and `client.mutate` for writes from inside Redux thunks.
- The error link auto refreshes the access token when a request returns `NOT_AUTHENTICATED`. Do not duplicate refresh logic elsewhere.
- The error link is the only refresh path. On refresh failure it clears the token, rejects the queued requests instead of leaving them pending, and emits the session expired signal through `src/auth/authEvents.ts`.
- Keep `REFRESH_TOKEN` imported and used only by `src/data/client.ts`.
- Set `credentials: "include"` so the httpOnly refresh token cookie is sent.
- The auth link adds the bearer token from `src/auth/tokenManager.ts` to every request.
- File uploads go through the upload link from `apollo-upload-client`.
