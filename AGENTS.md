# AGENTS.md

## Stack

This is a React single page application written in TypeScript. It is the frontend for the Mobje Commerce platform and talks to a GraphQL backend.

- Build tool and dev server: Vite with the SWC React plugin.
- UI library: React 18.
- Language: TypeScript with strict mode on.
- State management: Redux Toolkit using slices and async thunks.
- Data fetching: Apollo Client over GraphQL, with file upload support.
- Styling: Tailwind CSS.
- Routing: React Router DOM v6 with lazy loaded routes.
- Payments: Stripe.
- Animation: framer-motion.
- SEO and meta tags: react-helmet-async.
- Analytics: Google Tag Manager via react-gtm-module.
- Charts: recharts, used on the admin dashboard.

## Build approach

Safety net first: establish tests, lint, formatting, and CI before risky changes, then refactor in small behavior preserving merges. Recorded in the roadmap header under `docs/roadmap/roadmap.md`.

## Commands

- `npm run dev` starts the local Vite dev server.
- `npm run build` type checks with `tsc` then builds with Vite.
- `npm run lint` runs ESLint and fails on any warning.
- `npm run format` rewrites files with Prettier.
- `npm run format:check` checks formatting without writing; CI runs it and fails on any drift.
- `npm run typecheck` runs `tsc --noEmit` without emitting.
- `npm test` runs the Vitest suite once.
- `npm run test:coverage` runs Vitest with the v8 coverage report to `coverage/`.
- `npm run preview` serves the production build locally.

## Environment variables

Environment variables are read through `import.meta.env.VITE_*`. The `.env` file is gitignored, so never commit secrets.

- `VITE_DEV_URI` the GraphQL API URL used in development.
- `VITE_PROD_URI` the GraphQL API URL used in production.
- `VITE_GOOGLE_CLIENT_ID` the Google OAuth client id.
- `VITE_STRIPE_PUBLISHABLE_KEY` the Stripe publishable key.
- `VITE_GTM_ID` the Google Tag Manager container id, read in `src/main.tsx`.

`.env.example` lists every variable with empty values. Copy it to `.env` and fill in real values. All of these are public, browser side values, so no server secret belongs here.

## Rules

- TypeScript is strict. Do not use `any`, and keep unused locals and parameters out.
- Use named exports for GraphQL documents, thunks, and selectors. Redux slices default export their reducer.
- Put async work in a Redux `createAsyncThunk`, not in inline `useEffect` calls. Catch Apollo errors in the thunk and reject with a `ResponseError` shape.
- Strip Apollo `__typename` with `stripTypename` before storing data in Redux.
- Keep GraphQL documents in `src/data/query` and `src/data/mutation`. Never inline GraphQL strings in a component.
- Forms use the `validateForm` helper from `src/utils/validate.ts` and render field errors from a `FormError` object.
- Show user feedback through the Redux toast system, not ad hoc alerts.
- Protect admin routes by checking the user role against `Role.ADMIN` in a route wrapper.
- Store the access token in memory only, see `src/auth/tokenManager.ts`. The refresh token lives in an httpOnly cookie.
- Write tests with Vitest and React Testing Library, named `*.test.ts` or `*.test.tsx` and placed next to the code they cover. Smoke tests seed a real Redux store; the Apollo client is stubbed globally in `src/test/setup.ts`, so tests never touch the network.
- Keep customer flows accessible: icon only controls need an `aria-label`, images need an `alt` (empty when decorative), modals use `role="dialog"` with `aria-modal`, and toasts announce through `role="status"`. Keep the visible `:focus-visible` ring defined in `src/index.css`.
- The frontend does not depend on server or database libraries such as `mongoose`. Product image input ids (`ProductImageInput._id`) are plain strings generated with `uuid`; do not reintroduce `Types.ObjectId`.

## Context files

- [src/store/AGENTS.md](src/store/AGENTS.md) Redux Toolkit state management conventions.
- [src/data/AGENTS.md](src/data/AGENTS.md) GraphQL and Apollo Client conventions.
- [src/test/AGENTS.md](src/test/AGENTS.md) test setup, shared helpers, and mocking conventions.

## Agent skills

- installed: find-skills (global), plus the built in AiderDesk and extension skills.
- declined: none recorded yet.

## MCP servers

- connected: none.
- declined: none recorded yet.
