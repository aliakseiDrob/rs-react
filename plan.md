# Task 3 — Mini-shop implementation plan

Roadmap for building the Mini-shop (product list, cart with quantities and totals, light/dark theme)
in this repository, one small verified step at a time. No implementation code lives in this file.

## Current state of the repository

- **Branch:** `state-management_aliakseiDrob`, clean working tree, one commit (`Initialize state-management`).
- **`src/main.tsx`** — entry point; mounts `<App />` inside `<StrictMode>`.
- **`src/App.tsx`** — placeholder heading: "Mini-shop — start here".
- **`src/App.test.tsx`** — one Vitest smoke test asserting the placeholder heading.
- **`e2e/example.spec.ts`** — one Playwright smoke test asserting the same heading.
- **`package.json`** — only React and React DOM installed; no state library and no router yet. pnpm only.
- **`vite.config.ts`** — Vitest + jsdom + RTL setup; picks up `src/**/*.{test,spec}.{ts,tsx}`; coverage
  thresholds: statements ≥ 80%, lines ≥ 80%, branches ≥ 50%, functions ≥ 50%.
- **`playwright.config.ts`** — specs in `e2e/`, Chromium, builds and serves the app on port 4173.
- **Tooling:** Oxlint, Oxfmt, Husky hooks, strict TypeScript.
- **`CHANGELOG.md`** — title only; no decisions logged yet.

## Plain-language primer

- **Global state** — data needed by several distant parts of the UI (e.g. the cart badge in a header
  and the "Add" buttons on product cards, or the theme across the whole page). Passing it through
  props at every level ("prop drilling") gets messy.
- **Store** — a container outside React components that holds shared state. Components read only the
  parts they need via **selectors** and request changes through defined actions/updates. That
  selective subscription means changing one part of the state does not needlessly re-render
  unrelated UI.
- **Context** — React's built-in way for a parent to share a value with any descendant without
  passing props. Every component reading the context re-renders when its value changes; there is no
  selective subscription.
- **Derived values** — numbers calculated from other state (cart total, item count). Computing them
  from the cart keeps one source of truth.
- **Persistence / rehydration** — saving state to `localStorage` so a page reload does not lose it,
  and loading it back when the app starts.

## How we work through the phases

For each phase:

1. Read the linked material.
2. Make the phase's decision (if it has one): pick an option, give a one-line reason, and record it
   in `CHANGELOG.md`.
3. Build only that phase's piece.
4. Run the checkpoint and explain the result before moving on.

No phase's code starts before its decision is logged in `CHANGELOG.md`.

## Phase 0 — First decisions (no code yet)

**Why first:** every new file depends on which state library holds the shared state and whether the
app has routes.

### Decision 1 — State library

- **Options:** Redux Toolkit or Zustand.
- **Criteria:** structure vs boilerplate; how each gives selective subscriptions (partial updates);
  immutability model; tooling/middleware; how the store is tested and reset between tests.
- **Pairing reminder (neutral):** Task 4 pairs Redux Toolkit with RTK Query and Zustand with
  TanStack Query. Weigh whether that matters to you.
- **Reading:** `docs/state-management.md` → _Theory_ (both paths) and _Questions to weigh_, plus the
  official docs it links.

### Decision 2 — Routing (light; may be deferred)

- **Options:** React Router, TanStack Router, or no router.
- **Criteria:** what "cart summary persists across navigation" (Feature 4) actually requires; setup
  cost vs what you know from the Routing module; how it fits the rest of your stack.
- **Reading:** `docs/router.md`.
- May be consciously deferred; revisit in Phase 6 once the cart UI exists.

**Checkpoint 0:** both picks + one-line reasons given; recorded in `CHANGELOG.md`.

## Phase 1 — Data model and store shape (design before code)

**Why:** before putting anything in a store, decide what data exists and where each piece belongs.

### Decision 3 — Product source

- **Options:** FakeStore API (suggested in the task) or a local `products.json`.
- **Criteria:** real network behavior vs a local file; predictable data for unit tests and E2E;
  offline development; how much setup you want.
- **Reading:** `docs/TASK.md`; Playwright _Mock APIs_ link in `docs/README.md` (relevant for Phase 7).

### Decision 4 — Store shape

- **Criteria:** what is server data (products) vs client state (cart); cart item shape (product id +
  quantity vs a full product copy); what is derived (totals, item count) rather than stored; which
  selectors components need.
- **Reading:** `docs/state-management.md` → your chosen library's guide.

**Likely new files:** `src/types/` for product and cart types; `src/api/` or a local data module once
the product source is chosen.

**Checkpoint 1:** written sketch of the data model and store shape, own-words explanation of what
lives in the store, logged in `CHANGELOG.md`.

## Phase 2 — Store setup

**Why:** create the shared container outside components and make it reachable from the React tree.

- Install the chosen library with pnpm (only after Decision 1 is logged).
- Create `src/store/` and wire the store into `src/main.tsx` the way the chosen library requires.
- Implement product/cart state, update actions/functions, and selectors from Phase 1.

**Checkpoint 2:** store unit tests (add / remove / change quantity; selectors for count and totals;
store reset between tests); `pnpm test`, `pnpm lint`, `pnpm build` pass; you can explain what each
update does.

## Phase 3 — Connect the UI to the store

**Why:** render the products and let users add, remove, and change quantities while a cart summary
shows item count and totals.

- Install and wire React Router (`/` catalog, `/cart` cart) with a shared layout route: sticky
  `Header` (navigation links + live cart summary `Cart (count) · $subtotal` linking to `/cart` +
  placeholder theme slot) and `<Outlet />`.
- Fetch products via `src/hooks/useProducts.ts` (raw `fetch`, `products`/`isLoading`/`error`, retry
  and effect cleanup); pages in `src/pages/` (`CatalogPage`, `CartPage`), reusable UI in
  `src/components/` (`ProductCard`, `CartItemRow`, `CartSummary`, ...). Plain CSS only; components
  read only the state they need via selectors.
- Loading skeleton/message while fetching; error banner with a Retry button on failure.
- Replace the placeholder `src/App.tsx` with the router/app shell.
- Update the smoke tests (`src/App.test.tsx`, `e2e/example.spec.ts`) that expect the placeholder
  heading.

**Checkpoint 3:** manual pass via `pnpm dev` (add, remove, change quantity; count/total correct;
`/` ↔ `/cart` navigation keeps the layout and cart summary alive); component tests for those flows;
you can explain why unrelated components do not re-render when the cart changes.

## Phase 4 — Theme via React Context

**Why:** the theme is needed across the whole app and changes rarely; contrasting it with the store
is what Feature 6 grades.

### Decision 5 — Context-vs-store rationale (your words)

- The task fixes the placement (theme in Context, cart in store). Your decision is the explanation:
  why theme fits Context and cart belongs in the store.
- **Reading:** `docs/context-api.md` → _Understanding Context API_ (and the React docs it links).

### Build

- Create `src/context/` (context + provider + a hook to read it).
- Wrap the app and add the theme toggle at the top of the UI.
- Use a `useEffect` to set the theme attribute on `<html>` (the one allowed direct DOM use); style
  light/dark with CSS variables. Keep the effect safe under `<StrictMode>` (runs twice in dev).

**Checkpoint 4:** toggle changes the whole app; tests for the context/provider and toggle; short
rationale drafted in your own words for `README.md` or `CHANGELOG.md`; logged.

## Phase 5 — Cart persistence

**Why:** a reload wipes in-memory state; save the cart and restore it on startup.

### Decision 6 — Persistence approach

- **Options:** the chosen library's persistence middleware/store subscription vs a custom hook
  syncing to `localStorage`.
- **Criteria:** where the sync logic lives, rehydration on load, testability.
- **Reading:** `docs/state-management.md` → your chosen library's docs.

### Build

- Implement save-on-change and rehydration on app start using the chosen approach.

**Checkpoint 5:** add items → reload → cart intact; tests clear `localStorage` between runs;
decision logged.

## Phase 6 — Navigation verification (moved into Phase 3)

**Status:** React Router integration was pulled forward into Phase 3 (see `CHANGELOG.md`); routes,
shared layout and sticky Header with live cart summary are built there. This phase now only verifies
navigation behavior.

**Checkpoint 6 (covered in Checkpoint 3):** navigate `/` ↔ `/cart` — the sticky Header cart
summary, item count and totals persist across route changes; navigation tests pass. Reload
persistence is verified after Phase 5.

## Phase 7 — Testing strategy and E2E

**Why:** unit/component tests prove pieces in isolation; E2E proves real user journeys in a browser
against the built app.

### Decision 7 — Unit testing strategy

- **Criteria:** what to test directly in the store (actions, selectors) vs through components; how
  to test the theme context; how to mock product data.
- **Reading:** `docs/README.md` → Vitest / React Testing Library links.

### Decision 8 — E2E scope and structure

- **Criteria:** which journeys to cover (add to cart, change quantity, cart persists across
  navigation and reload, theme toggle); page-object helper vs inline selectors; isolating tests
  (`localStorage` clean per test); network handling — stub the API with Playwright `page.route` vs
  hit the real API (CI reliability, what the spec is actually proving).
- **Reading:** Playwright links in `docs/README.md` (intro + Mock APIs).

### Build

- Replace the smoke tests in `src/App.test.tsx` and `e2e/example.spec.ts`.
- Colocate unit/component tests as `src/**/*.test.ts(x)`; put journey specs in `e2e/`.

**Checkpoint 7:** `pnpm coverage` meets thresholds; `pnpm e2e` passes headlessly; `pnpm lint`,
`pnpm format`, `pnpm build` all green.

## Phase 8 — Wrap-up and submission

- Finalize the Feature 6 rationale in `README.md` or `CHANGELOG.md`.
- Reconcile every decision point in `CHANGELOG.md` (no open entries left unrecorded).
- Deploy the app (GitHub Pages / Netlify / Vercel) and add the live link to the PR description.
- Open the PR from `state-management_aliakseiDrob` into `state-management`.
- Run `pnpm verify:harness` and all checks.

## Decision-point tracker

| Decision                      | Phase | Status                                                       | Reading                         |
| ----------------------------- | ----- | ------------------------------------------------------------ | ------------------------------- |
| State library                 | 0     | Decided — Zustand                                            | `docs/state-management.md`      |
| Routing (integrated in Ph. 3) | 0 / 3 | Decided — React Router                                       | `docs/router.md`                |
| Product source                | 1     | Decided — FakeStore API                                      | `docs/TASK.md`                  |
| Store shape / slices          | 1     | Decided — cart store                                         | `docs/state-management.md`      |
| Catalog fetch approach        | 1     | Decided — fetch hook                                         | `docs/TASK.md`                  |
| Cart summary placement        | 3     | Decided — sticky Header                                      | `docs/TASK.md`                  |
| Hook location + loading/error | 3     | Decided — see CHANGELOG                                      | `docs/README.md`                |
| Context-vs-store rationale    | 4     | Decided — see CHANGELOG                                      | `docs/context-api.md`           |
| Theme context shape + default | 4     | Decided — see CHANGELOG                                      | `docs/context-api.md`           |
| Cart persistence approach     | 5     | Decided — Zustand persist + merge guard (no version/migrate) | `docs/state-management.md`      |
| Theme persistence             | 5     | Deferred by student                                          | `docs/TASK.md`                  |
| Unit testing strategy         | 7     | Open                                                         | `docs/README.md` → Vitest / RTL |
| E2E scope, structure, network | 7     | Open                                                         | `docs/README.md` → Playwright   |

## File map

| Piece                 | Location                                                |
| --------------------- | ------------------------------------------------------- |
| App entry / providers | `src/main.tsx` (exists)                                 |
| App shell             | `src/App.tsx` (exists, placeholder)                     |
| Store                 | `src/store/` (new, after Decision 1)                    |
| Theme context         | `src/context/` (new)                                    |
| UI components         | `src/components/` (new)                                 |
| Pages / router        | `src/pages/`, `src/router/` (new, if routing is chosen) |
| Types / data access   | `src/types/`, `src/api/` or local JSON (new)            |
| Unit tests            | colocated `src/**/*.test.ts(x)`                         |
| E2E specs             | `e2e/` (replace `e2e/example.spec.ts`)                  |
| Decision log          | `CHANGELOG.md`                                          |
| Written rationale     | `README.md` or `CHANGELOG.md`                           |

## Verification commands

- `pnpm dev` — manual check in the browser
- `pnpm test` — unit/component tests once
- `pnpm coverage` — unit tests with coverage thresholds
- `pnpm lint` — Oxlint
- `pnpm format` — Oxfmt check (`pnpm format:fix` to write)
- `pnpm build` — type-check + production build
- `pnpm e2e` — Playwright against the built app (first run: `pnpm exec playwright install chromium`)
- `pnpm verify:harness` — repository integrity check
