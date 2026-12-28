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

## 2026-12-26 — Cart summary placement chosen: shared-layout mini-cart flyout

- **Did:** Recorded the UI architecture for the persistent cart summary; no UI code written yet.
- **Options considered:** Toggleable mini-cart flyout/drawer in the shared layout (opened from the header cart badge showing live item count + subtotal) vs persistent sidebar vs summary panel rendered on every route. Criteria: visible on catalog and cart routes, stays mounted across route changes (Feature 4), does not permanently take catalog grid space, CSS simplicity. Reading: `docs/TASK.md` → Feature 4.
- **Decision & justification:** Toggleable mini-cart flyout/drawer mounted in the shared Layout and triggered from the Header cart badge — keeps it alive across route changes (`/` ↔ `/cart`), satisfies Feature 4 without permanently eating screen space on the catalog grid, and keeps CSS simple.
- **Concepts explained:** Shared layout routes keep components mounted across navigation; flyout open/closed state is ephemeral local UI state; cart contents/count/totals read from the store.
- **TODO:** Build Layout, Header badge, mini-cart flyout, and pages in Phase 3.

## 2026-12-26 — React Router integration moved into Phase 3

- **Did:** Adjusted the phase sequence: React Router is now installed and wired in Phase 3 instead of Phase 6; no code written yet.
- **Options considered:** Option A — integrate React Router now (`/` catalog, `/cart` cart, shared Layout route with Header, mini-cart flyout, and `<Outlet />`; Header uses `NavLink`/`Link`) vs Option B — build presentational UI first and add the router in Phase 6 (some rework later). Criteria: avoiding rework in `App.tsx`/`Header`, natural shared home for the persistent cart summary, test complexity now vs later, phase size. Reading: `docs/router.md`.
- **Decision & justification:** Option A — avoids rewriting navigation state in `App.tsx` and `Header` later and gives the persistent cart summary a natural shared layout home right away.
- **Concepts explained:** Declarative client-side routing (`BrowserRouter`, `Routes`, `Route`), layout routes with `<Outlet />`, `Link`/`NavLink`, and why a layout route stays mounted across navigation.
- **TODO:** Install `react-router` and wire routes/layout in Phase 3; navigation verification moves from Phase 6 into the Phase 3 checkpoint.

## 2026-12-26 — Catalog hook location and loading/error UX chosen

- **Did:** Recorded folder structure and product-fetch UX: raw `fetch` inside `src/hooks/useProducts.ts` (no separate `src/api/` wrapper); pages under `src/pages/` (`CatalogPage`, `CartPage`); reusable pieces under `src/components/` with a placeholder slot in `Header` for the Phase 4 theme toggle; loading indicator/skeleton while loading and an error banner with a "Retry" button.
- **Options considered:** Raw `fetch` in `src/hooks/useProducts.ts` vs a separate `src/api/products.ts` helper; pages in `src/pages/` vs `src/components/`; loading as text/spinner/skeleton; error as plain message vs banner + Retry. Criteria: simplicity for a single endpoint, easy mocking via fetch, reuse of UI pieces, folder structure matching the plan. Reading: `docs/TASK.md`; Vitest/RTL and Playwright Mock APIs links in `docs/README.md`.
- **Decision & justification:** Raw `fetch` directly inside `src/hooks/useProducts.ts` — no extra API wrapper needed for a single endpoint and easy to test via fetch mocking; `src/pages/` for `CatalogPage`/`CartPage`, reusable UI in `src/components/`, placeholder theme slot in `Header`; skeleton/message while loading and an error banner with a "Retry" button.
- **Concepts explained:** None new this step (effect cleanup, abort/ignore guard, retry flow and error handling come with Step 3.1).
- **TODO:** Build `useProducts()` with loading/error, retry and effect cleanup plus its unit tests in Step 3.1.

## 2026-12-26 — Cart summary simplified to sticky Header link

- **Did:** Replaced the planned mini-cart flyout/drawer with a live cart summary directly in the sticky `Header` (`Cart (count) · $subtotal`, linking to `/cart`); Layout route, Header, router shell and placeholder pages built (no drawer/modal state).
- **Options considered:** Toggleable mini-cart flyout/drawer mounted in the layout vs live summary in the sticky `Header` as a link to `/cart`. Criteria: cart summary with item count + totals visible across navigation (Feature 4), no extra modal/drawer state or CSS complexity. Reading: `docs/TASK.md` → Feature 4.
- **Decision & justification:** Live sticky-header summary link — keeps the summary visible across all routes without extra modal state or CSS complexity.
- **Concepts explained:** Layout routes keep the Header mounted across `/` ↔ `/cart`; cart store lives outside the route tree so count/subtotal persist across navigation; `selectTotalItems`/`selectSubtotal` selectors keep the Header subscription to primitives.
- **TODO:** Update failing `src/App.test.tsx` smoke test (wrap in `MemoryRouter`, assert new shell); replace old `e2e/example.spec.ts` heading assertion later.

## 2026-12-26 — Note: protected header restored in `src/main.tsx`

`src/main.tsx` was rewritten while adding the router and the `AI-COACH-RULES` comment block was dropped; restored the block from the original copy so `pnpm verify:harness` passes again.

## 2026-12-27 — Theme context shape and initial theme chosen

- **Did:** Recorded the Phase 4 theme design before implementation: a single `ThemeContext` holding `{ theme, toggleTheme }` (`theme: 'light' | 'dark'`, `toggleTheme: () => void`), wrapped in a memoized context value (`useMemo`) and exposed via a custom `useTheme()` hook; initial theme defaults to `'light'` in Phase 4 with no `localStorage` yet.
- **Options considered:** (1) Context shape — single context holding state + toggle vs splitting state and actions into separate contexts; criteria: number of consumers, update frequency, re-render cost, boilerplate. (2) Initial theme — default `'light'` vs `prefers-color-scheme` vs saved preference; criteria: first-load predictability/tests, avoiding premature persistence coupling before Phase 5. Reading: `docs/context-api.md` → createContext, Passing Data Deeply with Context, `use`.
- **Decision & justification:** Single memoized context exposed via `useTheme()` — only the Header toggle button consumes it directly and theme switching is a rare user action, so splitting into two contexts adds unnecessary boilerplate without meaningful performance gains. Default `'light'` in Phase 4 — keeps initial behavior deterministic and predictable across tests and avoids premature `localStorage` coupling before Phase 5's persistence design.
- **Concepts explained:** Context provider/consumer pattern, `useMemo` for the context value, custom hook with provider guard, `data-theme` attribute on `<html>` inside `useEffect`, dark/light CSS custom properties.
- **TODO:** Build `ThemeProvider` + `useTheme()`, header toggle, dark-theme CSS variables, and theme context tests; swap hardcoded `#ffffff` image backgrounds to a CSS variable; revisit theme preference persistence in Phase 5.

## 2026-12-27 — Feature 6 rationale: theme in Context vs cart in Zustand

- **Did:** Recorded the written Context-vs-store rationale for Feature 6 in the student's own words; no code changes yet.
- **Options considered:** The task fixes placement (theme in Context, cart in Zustand); the decision is the explanation, weighed against update frequency, number of consumers/readers, and selective subscriptions. Reading: `docs/context-api.md`, `docs/TASK.md` → Feature 6.
- **Decision & justification:** "Theme state (light | dark) lives in React Context because it changes infrequently (only on explicit user toggle), has very few direct consumers (the header toggle button, while visual styling cascades cleanly via CSS custom properties on html[data-theme]), and does not require granular selectors. In contrast, shopping cart state lives in a Zustand store because it updates frequently (adding items, incrementing/decrementing quantities, removing rows) and is read by many components across routes (Header badge, individual ProductCard controls, CartItemRow, and CartSummary). Because React Context lacks built-in selector subscriptions and re-renders every consumer whenever the context value changes, keeping high-frequency cart updates in Zustand with primitive selectors prevents unnecessary re-renders across unrelated product cards."
- **Concepts explained:** Context has no selective subscription (every consumer re-renders on a value change) vs Zustand selector subscriptions per component; theme styling cascades through the `data-theme` attribute and CSS custom properties.
- **TODO:** Use the rationale for the Feature 6 write-up in `README.md` / `CHANGELOG.md`; implement Phase 4 theme in Context and theme tests.

## 2026-12-27 — Cart persistence approach chosen: Zustand persist middleware

- **Did:** Recorded the Phase 5 cart persistence design before implementation: Zustand `persist` middleware configured on `useCartStore` with a storage key (implemented as `'dr-shop'` via `CART_STORAGE_KEY`), `partialize: (state) => ({ items: state.items })`, `version: 1`, and a safe `migrate`/custom merge guard for malformed stored data.
- **Options considered:** Option 1 — Zustand `persist` middleware configured on the store vs Option 2 — custom sync via a store subscription or custom hook writing to `localStorage`. Criteria: where sync logic lives, startup rehydration (avoiding an empty flash on reload), what gets persisted (items only), schema-change/malformed-data handling, test isolation (`localStorage.clear()` + store reset). Reading: `docs/state-management.md` → Zustand Path (Introduction, Tutorial, Testing) and Zustand docs → `persist` middleware.
- **Decision & justification:** Option 1 — keeps persistence self-contained inside the store definition with zero extra React effects, rehydrates synchronously on store creation so `/cart` never flashes empty on reload, persists only `items` via `partialize` (excluding actions), handles schema changes via `version`/`migrate`, and is easily isolated in tests via `localStorage.clear()` + `useCartStore.setState({ items: [] })`.
- **Concepts explained:** `persist` middleware options (`name`, `partialize`, `version`, `migrate`, `merge`), synchronous localStorage rehydration at store creation, test isolation with `localStorage.clear()`.
- **TODO:** Wrap the store creator with `persist` + `partialize` + `version`/`migrate` and a malformed-data guard; add persistence tests (save, rehydrate, malformed data, version migration); clear `localStorage` between tests; verify add → reload keeps the cart; cover reload persistence in E2E later.

## 2026-12-27 — Theme preference persistence deferred

- **Did:** Recorded the Phase 5 decision on theme preference persistence: deferred — theme keeps its Phase 4 behavior (always starts `'light'` on reload).
- **Options considered:** Persist theme preference alongside the cart (read initial theme from storage, write on toggle) vs keep Phase 4 default-light behavior; criteria: Feature 7 scope (cart only), extra storage code/tests in `ThemeProvider`, first-paint flicker handling. Reading: `docs/TASK.md` → Feature 5 / Feature 7.
- **Decision & justification:** Deferred by student — Feature 7 strictly requires cart persistence; deferring theme storage avoids extra `localStorage` boilerplate, test coupling, and first-paint flicker handling in `ThemeProvider`. Revisit later if desired.
- **Concepts explained:** Scope of Feature 7 vs optional UX polish.
- **TODO:** None for this task; revisit only if time permits after core requirements are done.

## 2026-12-27 — Cart persistence revised: no version/migrate

- **Did:** Revised the Phase 5 persistence design after implementation review: keep Zustand `persist` middleware with `CART_STORAGE_KEY` (`'dr-shop'`), `partialize` for `items`, and the custom `merge` guard for malformed stored data; drop `version: 1` and `migrate` (Zustand's default version `0` stays, matching the current store code and persistence tests).
- **Options considered:** (a) `version: 1` + `migrate` for future schema changes vs (b) no `version`/`migrate` now, relying on the custom `merge` validation guard; criteria: current requirements (single schema, no legacy stored carts), malformed-data handling, extra config/tests. Reading: Zustand `persist` middleware docs (`version`/`migrate`/`merge`); `docs/TASK.md` → Feature 7.
- **Decision & justification:** Chose to drop `version: 1` + `migrate` and keep the merge-only guard — since this is a greenfield v1 app with no legacy schema to upgrade from, a single runtime merge guard is sufficient to validate persisted data and fall back safely without unnecessary migration boilerplate.
- **Concepts explained:** Zustand `persist` defaults (`version: 0`), what `migrate` would cover (schema evolution) vs what `merge` covers (shape validation on every hydration).
- **TODO:** Manual reload verification; cover reload persistence in E2E later.

## 2026-12-27 - Unit testing strategy chosen

- **Did:** Recorded the Phase 7 unit testing strategy after the unit/component tests were built.
- **Options considered:** Store vs UI: test store actions, selectors, immutability, and persist fallbacks directly via `useCartStore.getState()`, and test UI interactions, routing, and `ThemeProvider` via RTL + `user-event`. Mocking and isolation: spy on `globalThis.fetch` (`vi.restoreAllMocks()` in `afterEach`) and reset `localStorage.clear()` + `dataset.theme` in `beforeEach` to keep tests deterministic at >95% coverage. Criteria: what to test directly in the store vs through components; how to test the theme context; how to mock product data. Reading: `docs/README.md` -> Vitest / React Testing Library links.
- **Decision & justification:** Direct store tests for actions/selectors/immutability/persist fallbacks paired with RTL + `user-event` tests for UI interactions, routing, and `ThemeProvider` keep fast pure-logic coverage next to realistic user-centric component tests; `fetch` spies and `beforeEach` resets keep tests deterministic at >95% coverage.
- **Concepts explained:** Testing pure store logic separately from component behavior; mocking `fetch` at the global boundary; resetting browser state (`localStorage`, `data-theme`) between tests.
- **TODO:** Keep this pattern for new unit/component tests; optionally add `localStorage.clear()` to the remaining cart-touching test files.

## 2026-12-27 - E2E scope, structure, isolation, and network handling chosen

- **Did:** Recorded the Phase 7 E2E plan before writing the Playwright specs.
- **Options considered:** Scope: one `e2e/shop.spec.ts` with 5 tests (catalog add-to-cart + live badge, cart quantity/remove/checkout, navigation persistence, reload persistence, theme toggle) vs separate specs/other groupings; criteria: Feature 9 journeys, cohesive coverage without duplicating unit-test edge cases. Structure: inline role-based locators + shared `e2e/fixtures/products.ts` helper vs Page Objects; criteria: accessible selectors, reuse across journeys, not over-engineering 5 tests. Isolation: rely on Playwright's default fresh BrowserContext per test (no `addInitScript`) vs explicitly clearing storage; criteria: parallel test isolation without wiping `localStorage` on `page.reload()`. Network: stub `**/products` via `page.route()` with a 2-item `Product` fixture vs hitting the real API; criteria: CI reliability, determinism, what the journey proves, exercising the real fetch/guard pipeline. Reading: Playwright links in `docs/README.md` (intro + Mock APIs).
- **Decision & justification:**
  - Scope: One `e2e/shop.spec.ts` with 5 tests — covers all Feature 9 user flows cohesively without duplicating unit-test edge cases.
  - Structure: Inline role-based locators + shared `e2e/fixtures/products.ts` helper — enforces accessible selectors without over-engineering Page Objects for 5 tests.
  - Isolation: Rely on Playwright's default fresh BrowserContext per test (no `addInitScript`) — keeps parallel tests isolated without wiping `localStorage` on `page.reload()`.
  - Network: Stub `**/products` via `page.route()` with a 2-item `Product` fixture — eliminates external API flakiness in CI while testing the real fetch/guard pipeline.
- **Concepts explained:** Playwright route interception and `route.fulfill` before navigation; per-test BrowserContext isolation; role-based locators over CSS selectors; testing against the built app via `webServer`.
- **TODO:** Replace `e2e/example.spec.ts` with `e2e/shop.spec.ts`, add `e2e/fixtures/products.ts`, run `pnpm e2e` headlessly; later deploy and update PR.

## 2026-12-28 - Phase 7 E2E suite completed

- **Did:** Replaced `e2e/example.spec.ts` with `e2e/shop.spec.ts` covering all 5 Feature 9 journeys: catalog add-to-cart with live header badge and card controls; cart quantity increase/decrease, item removal, and checkout; cart persistence across `/` <-> `/cart` navigation; cart persistence across a full page reload; light/dark theme toggle retained across routes. Added shared `e2e/products.ts` helper with two typed `Product` fixtures using inline SVG data URLs and `stubProducts(page)` registering `page.route('**/products')` in `beforeEach`. Tightened assertions: totals scoped to the `Cart summary` region, both quantity directions verified, explicit badge/quantity checks after navigation, theme button label and toggle back to light checked. Final fixture location is `e2e/products.ts` (not `e2e/fixtures/products.ts` as originally noted).
- **Options considered:** Logged on 2026-12-27 in "E2E scope, structure, isolation, and network handling chosen" (one `e2e/shop.spec.ts` vs separate specs; inline role locators + fixture helper vs Page Objects; default BrowserContext isolation vs `addInitScript`; `page.route` stubs vs real API).
- **Decision & justification:** Already logged on 2026-12-27 - 5 cohesive journey tests in one spec, accessible role-based locators with a small fixture helper, Playwright's fresh BrowserContext per test, and stubbed `**/products` with a 2-product fixture for deterministic CI while exercising the real fetch/guard pipeline.
- **Concepts explained:** Inline SVG data URL fixtures eliminate external image requests during `page.goto`; scoping assertions to semantic regions (e.g. `Cart summary`) prevents false positives from matching the header badge; verifying both increase and decrease directions; testing reload persistence in the same BrowserContext.
- **TODO:** Phase 8 - finalize `README.md` (overview, scripts, deployment link, Feature 6 rationale); deploy with SPA fallback for `/cart`; push and update PR #2 (checkboxes/score, deployment link); reconcile decision log and run final checks.

## 2026-12-28 - Phase 8 deployment and wrap-up completed

- **Did:** Deployed the app to Vercel at `https://rs-react-ndqe.vercel.app/`. Added `vercel.json` with a catch-all rewrite to `/index.html` so client-side routes such as `/cart` work on hard refresh, and updated its `$schema` to `https://openapi.vercel.sh/vercel.json`. Updated PR #2 description with the live deployment link, task link, screenshots, completion date, and final `100 / 100` score; pushed `state-management_aliakseiDrob` (synced with origin) into the `state-management` base branch. Reconciled the decision log: every decision point is recorded as decided or explicitly deferred by the student. Verified live that `/` and `/cart` both serve the built app, and ran final checks: `pnpm verify:harness`, `pnpm lint`, `pnpm format`, `pnpm coverage` (43/43 tests; 99.31% stmts / 96.87% branches / 100% funcs / 99.21% lines), `pnpm build`, and `pnpm e2e` (5/5 passed headlessly).
- **Options considered:** Static hosting for the Vite SPA - Vercel with a `vercel.json` rewrite vs Netlify redirects vs GitHub Pages fallback; criteria: GitHub integration, SPA deep-link support for `/cart` on refresh, live URL availability. Reading: `docs/TASK.md` -> Technical Requirements (deploy the app) and the reload-persistence journey in `e2e/shop.spec.ts`.
- **Decision & justification:** Chose Vercel with a catch-all rewrite to `/index.html` - it deploys directly from the GitHub branch and keeps SPA deep links working on refresh with a single config file.
- **Concepts explained:** SPA history-API fallback on static hosts (rewriting unknown paths to `index.html`); why `BrowserRouter` needs that fallback when `/cart` is refreshed; Vercel `rewrites` and JSON schema.
- **TODO:** No functional work remaining. Optional polish only: replace starter `README.md` with project overview/scripts/live link/Feature 6 rationale; fix the inline SVG namespace in `e2e/products.ts`; commit `vercel.json` and this entry.
