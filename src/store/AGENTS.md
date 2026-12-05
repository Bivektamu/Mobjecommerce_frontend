# AGENTS.md

## Stack

Redux Toolkit slices hold client state. Slices live in `src/store/slices/`. Shared types live in `src/store/types.ts`.

## Structure

- `src/store/index.ts` configures the store and exports the typed `useStoreDispatch` hook.
- `src/store/listeners.ts` the listener middleware factory that performs every external write: access token, cart localStorage, and the cache reset on `sessionExpired`.
- `src/store/slices/authSlice.ts` auth state and async auth thunks.
- `src/store/slices/userSlice.ts` user and user list state.
- `src/store/slices/productSlice.ts` product list and admin product mutations.
- `src/store/slices/cartSlice.ts` cart state.
- `src/store/slices/toastSlice.ts` toast notifications.
- `src/store/types.ts` all shared interfaces, enums, and type aliases.

## Rules

- Each slice is its own file. Register a new reducer in `src/store/index.ts`.
- Ship a co-located `src/store/slices/<slice>.test.ts` for each slice that dispatches actions and asserts the resulting state; seed the store so thunks do not actually run.
- Use `createAsyncThunk` for every async action. Each thunk declares an input type and a `rejectValue` of `ResponseError`.
- Catch Apollo errors inside the thunk and reject with `{ message, code, extras }` from the first GraphQL error, or a network or internal error fallback.
- Define `pending`, `fulfilled`, and `rejected` cases in `extraReducers`. Track load state with the `Status` enum.
- Call `stripTypename` on fulfilled payloads that came from GraphQL.
- Export a selector hook from each slice, for example `useAuth` or `useProduct`, using `useSelector`.
- Dispatch with the typed `useStoreDispatch` hook from `src/store/index.ts`.
- Put new state types in `src/store/types.ts`, not in the slice file.
- Keep reducers pure. Never call `client.resetStore`, `setAccessToken`, or `localStorage.setItem` inside a slice. External writes live only in the listener middleware from `src/store/listeners.ts`.
- The listener middleware is wired into both the real store and `createTestStore`, so slice tests get token, cart persistence, and `sessionExpired` behavior without mocking Apollo.
- `sessionExpired` clears auth state; the listener clears the token and resets the Apollo cache. The cart is intentionally preserved.
- `getProducts` reads with `fetchPolicy: 'network-only'`. `deleteProduct` evicts `Product:<id>` and calls `cache.gc()` instead of resetting the whole cache.
