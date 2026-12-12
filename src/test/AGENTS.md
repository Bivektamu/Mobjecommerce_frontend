# Test setup

## Overview

Vitest runs the test suite in a jsdom environment with React Testing Library, jest-dom, and user-event. Tests live next to the code they cover as `*.test.ts` or `*.test.tsx`, and the shared setup and helpers live in `src/test/`.

## Key files

| File | Owns |
|---|---|
| `src/test/setup.ts` | Vitest setup file: imports jest-dom, mocks `src/data/client`, cleans up DOM and mocks after each test |
| `src/test/test-utils.tsx` | Shared store and render helpers plus sample fixtures |
| `src/test/apolloClientMock.ts` | The one shared Apollo client mock returned by `setup.ts` |

## Commands

- `npm test` runs the whole suite once.
- `npm run test:watch` runs it in watch mode.
- `npm run test:coverage` runs it with the v8 coverage report to `coverage/`.

## Conventions

- Name test files `*.test.ts` or `*.test.tsx` and keep them next to the code they cover.
- Render pages and components with `renderWithProviders`, or with `createTestStore` wrapped in a `Provider`.
- Seed the store with the state the component needs and set the relevant slice status to `Status.FULFILLED` so a mount effect does not trigger a fetch.
- Where a thunk or query must run, mock `@apollo/client` with `vi.mock` inside the test file.
- Reuse the shared fixtures (`sampleProduct`, `sampleCartItem`, `guestAuth`, `customerAuth`) from `src/test/test-utils.tsx` instead of repeating seed objects.
- The global setup stubs the Apollo client, so unit tests never hit the network.

## Gotchas

- The test config lives in `vitest.config.ts`, separate from `vite.config.ts`, so the app build never depends on test tooling.
- `setup.ts` mocks `src/data/client` for the whole suite; do not expect real client calls in a test.
- Vitest runs with `isolate: false`, so a mock module can be cached across test files. Define shared mocks as singletons: the Apollo client mock lives in `src/test/apolloClientMock.ts` and setup returns it, so tests and thunks observe the same `vi.fn()`s.
- Only one test file may own the `@apollo/client` mock. With `isolate: false` the mock is cached across files, so a per-file `useQuery` mock can end up returning another file's stubbed value. Keep a single `@apollo/client` mock, or share one singleton, instead of adding a second `vi.mock('@apollo/client')`.
- Modals render through a portal into `document.body`, not `#root`; reset `document.body.innerHTML` in a `beforeEach` before asserting on modal content.

## Related ADRs

- ADR 0001, docs/adr/0001-test-foundation/index.md
