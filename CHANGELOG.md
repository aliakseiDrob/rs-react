# Decision log — Mini-shop (Task 3)

## 2026-12-26 — State library chosen: Zustand

- **Did:** Recorded the state library decision; no store code written yet (setup comes after the Phase 1 store-shape sketch).
- **Options considered:** Redux Toolkit vs Zustand. Criteria: structure vs boilerplate, how each gives selective subscriptions (partial updates), immutability model, tooling/middleware, how the store is tested and reset between tests, and pairing with the Task 4 query library (Redux Toolkit → RTK Query, Zustand → TanStack Query). Reading: `docs/state-management.md` → Theory (both paths) + Questions to weigh and the official docs it links.
- **Decision & justification:** Zustand — minimal boilerplate, hook-based selective subscriptions to avoid unnecessary re-renders, and future pairing with TanStack Query in Task 4.
- **Concepts explained:** Global state, store, selectors/selective subscriptions (partial updates), derived values, persistence/rehydration (primer in `plan.md`).
- **TODO:** Decide the product source and store shape (Phase 1); persistence approach (Phase 5); testing strategy and E2E scope (Phase 7).

## 2026-12-26 — Routing chosen: React Router

- **Did:** Recorded the routing decision; no router installed yet (routes come in Phase 6).
- **Options considered:** React Router vs TanStack Router vs no router. Criteria: what "cart summary persists across navigation" (Feature 4) actually requires, setup cost vs prior Routing module knowledge, fit with the rest of the stack. Reading: `docs/router.md`.
- **Decision & justification:** React Router — the standard SPA routing solution; real URL navigation between catalog and cart views lets me verify cart persistence across routes.
- **Concepts explained:** None new this step; reading assigned (`docs/router.md`).
- **TODO:** Configure routes/layout with a shared cart summary (Phase 6); decide the product source and store shape (Phase 1).

## 2026-12-26 — Product source chosen: FakeStore API

- **Did:** Recorded the product data source decision; no fetching code written yet.
- **Options considered:** FakeStore API vs local `products.json`. Criteria: real network behavior, predictable test/E2E data, offline development, setup cost. Reading: `docs/TASK.md`; Playwright Mock APIs link in `docs/README.md`. Also noted Playwright `page.route` interception for E2E (E2E scope and network strategy to be finalized in Phase 7).
- **Decision & justification:** FakeStore API, with Playwright route interception for E2E tests — chosen over a static `products.json` so the app exercises realistic async loading/error UX and real HTTP boundaries rather than synchronous local imports.
- **Concepts explained:** Server/async state vs client state vs ephemeral local UI state; derived state; storage snapshots in the cart and their trade-off.
- **TODO:** Implement the fetch hook and catalog UI in Phase 3; finalize E2E network stubbing in Phase 7.

## 2026-12-26 — Store shape decided (Zustand cart store)

- **Did:** Recorded the data model and store shape design; no store code written yet.
- **Options considered:** Criteria: server data vs client state, cart item shape (id + quantity vs product snapshot), derived vs stored values, actions and selectors. Reading: `docs/state-management.md` → Zustand path (Introduction, Updating State, Best Practices, TypeScript Guide); `docs/TASK.md` Features 3, 4, 7. Weighed keeping only cart items + actions in `useCartStore`; catalog fetch/loading/error in the catalog's fetching layer; search/filter/sort/button feedback in local component state; cart item as product snapshot + quantity; derived count/totals/in-cart state computed from `items`.
- **Decision & justification:** The Zustand store holds `items` plus actions `addItem`, `removeItem`, `updateQuantity`, `clearCart` — read by distant components (header badge, catalog buttons, cart page), changes frequently, must survive route changes and reloads. Product list/loading/error stays in the catalog's fetching layer; ephemeral UI (search, category, sort, button feedback) stays in local component state. Cart items store a product snapshot + quantity so `/cart` renders from localStorage immediately without waiting for the catalog API and the cart is decoupled from the catalog fetch — accepted trade-off: a persisted snapshot keeps the old price/title if server data changes (acceptable for a demo). `items` is the single source of truth; item count, subtotal/grand total, line totals and in-cart state are derived. `addItem` increments an existing item or adds it with quantity 1; `removeItem` removes it completely; `updateQuantity` sets the quantity and delegates to `removeItem` when quantity ≤ 0; `clearCart` empties the list.
- **Concepts explained:** Zustand selector equality (`Object.is`) — select primitives or stable references (count number, `items` reference, a single product's quantity number) and avoid selectors that create new objects/arrays on each call (or use `useShallow`); action references stay stable, so subscribing only to actions avoids re-renders; immutable updates (`map`/`filter`/spread) instead of mutating `items`.
- **TODO:** Confirm Zustand `persist` middleware for localStorage in Phase 5 (alternative: custom hook); finalize E2E scope + `page.route` stubbing in Phase 7.

## 2026-12-26 — Cart item shape finalized

- **Did:** Finalized `CartItem` as a flat snapshot `{ id, title, price, image, quantity }`; no code written yet.
- **Options considered:** Nested `{ product, quantity }` vs flat `{ id, title, price, image, quantity }`. Criteria: id lookup and immutable update clarity without extra nesting; which product fields the cart UI actually renders. Reading: `docs/state-management.md` → Zustand path.
- **Decision & justification:** Flat `{ id, title, price, image, quantity }` — keeps id lookups and immutable updates (`item.id === id`) cleaner without extra nesting, and snapshots only the four fields the cart UI renders (drops catalog-only description, category, and rating).
- **Concepts explained:** None new this step.
- **TODO:** Define `Product` and `CartItem` in `src/types/` in Phase 2.

## 2026-12-26 — Catalog fetch approach chosen: custom `useProducts()` hook

- **Did:** Recorded how the catalog will load products: a plain `fetch` inside a small `useProducts()` custom hook managing `products`, `isLoading`, and `error` with `useState`/`useEffect`; no hook code written yet.
- **Options considered:** Plain `fetch` in a custom hook vs adding a query library now vs fetching directly inside catalog components. Criteria: keeping the focus on Zustand for client state, dependency overhead now vs Task 4, isolating network logic so unit and E2E tests can mock fetch or intercept requests. Reading: `docs/TASK.md`; Playwright Mock APIs link in `docs/README.md`.
- **Decision & justification:** Plain `fetch` inside a small custom hook (`useProducts()`) managing `products`, `isLoading`, and `error` — keeps the focus strictly on Zustand for client state without TanStack Query overhead early, while isolating network logic cleanly so unit and E2E tests can easily mock fetch or intercept network requests.
- **Concepts explained:** Async/server state vs client state; custom hooks for isolating fetch logic; loading/error states; effect cleanup and StrictMode double-invocation in development.
- **TODO:** Build `useProducts()` in Phase 3 (loading/error states and safe effect cleanup); define types in Phase 2; finalize E2E network stubbing in Phase 7.
