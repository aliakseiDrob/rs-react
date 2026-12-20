# Decision log — Character Catalog (Task 2)

## 2026-12-15 — Router choice

- **Did:** Chose the router for the Character Catalog; no code written yet.
- **Options considered:** React Router vs TanStack Router — criteria: the API for nested layout/`Outlet`, route params and search params; the data-loading model; learning/bundle cost; coherence with later state/query choices. Reading: `docs/router.md` → _Getting Started_ / _API Reference_ (TanStack: official docs).
- **Decision & justification:** React Router — student is new to routing in React and wants to start from the basics.
- **Concepts explained:** SPA mental model — one `index.html`, the router maps URL → components; the URL as the source of truth for page, search, and selected item.
- **TODO:** Data vs declarative mode justification; then the URL-schema decision; then the route/component plan.

## 2026-12-15 — Data vs declarative mode

- **Did:** Chose React Router **data mode** (route objects + `RouterProvider` + loaders); no code written yet.
- **Options considered:** Declarative mode (`BrowserRouter`/`Routes`, fetching inside components) vs data mode (`createBrowserRouter`, route `loader`s, `useLoaderData`, route-level `errorElement`/pending UI) — criteria: app size, where loading/error lives, testability with `createMemoryRouter`, learning cost, fit with later stack choices. Reading: `docs/router.md` → _Getting Started_ / data-router links.
- **Decision & justification:** Data mode — student's stated reason: loading/error is handled at the route level.
- **Concepts explained:** how each mode fetches and where loading/error UI lives; `useLoaderData`; route-level error handling.
- **TODO:** Student to explain the loader flow back in their own words before wiring the first route; next decision: URL schema for page/search/detail.

## 2026-12-15 — URL schema

- **Did:** Chose the URL schema for the list, pagination, search, and detail; created a draft `plan.md`.
- **Options considered:** A) list state in query params + detail as a path param (`/characters?page=2&search=rick`, `/characters/42?page=2&search=rick`); B) page as a path segment (`/characters/page/2`, detail `/characters/page/2/42`); C) everything in query params (`...&details=42`). Criteria: shareable/bookmarkable URLs, back/forward behaviour, mandatory `?page=1` default, child-route/`Outlet` fit, search-resets-page logic, implementation cost. Reading: `docs/router.md` → _Basic Routing_ (URL values) + _Hooks_ (`useSearchParams`, `useParams`).
- **Decision & justification:** Option A — student's reason: it integrates naturally with the mandatory `?page=1`, lets the character card render as a child route via `<Outlet />` beside the list, and separates the resource (`:id` in the path) from selection parameters (`page`/`search` in the query string).
- **Concepts explained:** `useParams` reads path segments; `useSearchParams` reads query params; the loader fetches and the component reads via `useLoaderData()`.
- **TODO:** Testing-strategy and E2E-scope decisions; confirm API choice; review the component sketch before Phase 1.

## 2026-12-15 — Phase 0 baseline check

- **Did:** Verified the starter baseline: `pnpm install`, `pnpm test`, `pnpm lint`, `pnpm format`, and `pnpm build` all pass.
- **Options considered:** none — verification step, not a design decision.
- **Decision & justification:** not a decision point — no design choice made.
- **Concepts explained:** none.
- **TODO:** Component sketch before Phase 1; then API choice before Phase 2.

## 2026-12-17 — Component sketch (draft)

- **Did:** Reviewed the student's component sketch and added it to `plan.md` as draft v1.
- **Options considered:** not a decision point — planning step.
- **Decision & justification:** draft only; open questions recorded in `plan.md` (root index, `?page=1` normalisation, loading-indicator placement, search sync/history, no-results handling).
- **Concepts explained:** loader lifecycle in data mode (the router waits for a loader before mounting the route element); `useNavigation` reports a pending navigation but not why; revalidation and `shouldRevalidate`; debounce cleanup and syncing a local draft with URL changes.
- **TODO:** Student to answer the blocking questions (root index, `?page=1`) and start Phase 1.

## 2026-12-17 — Phase 1 structural decisions

- **Did:** Settled the routing-skeleton questions before Phase 1: root index redirect, page normalisation, detail loading-indicator placement, and list revalidation.
- **Options considered:** Root `/`: index redirect vs list at `/`; page normalisation: loader redirect vs effect; detail loading indicator: inside `CharacterDetailPage` vs parent `CharactersPage`; revalidation: default vs `shouldRevalidate` on `/characters`. Criteria: URL as the source of truth, the task FAQ (`?page=1` always), data-mode loader lifecycle, avoiding redundant list fetches.
- **Decision & justification:** `/` uses an index route whose loader redirects to `/characters?page=1`; `charactersLoader` redirects missing/invalid `page` to `page=1` while preserving `search`; the detail loading indicator lives in `CharactersPage` next to the Outlet because the detail element is not mounted while its loader runs; `/characters` uses `shouldRevalidate` returning `false` when only `:id` changed (same `search`), and `CharactersPage` compares `navigation.location` with `useLocation()` to tell list vs detail pending states.
- **Concepts explained:** loader redirects; `shouldRevalidate`; `useNavigation` vs `useLocation`; route elements mount after their loader resolves.
- **TODO:** Preserve the pathname in the normalisation redirect for direct detail URLs; Phase 1 skeleton; update the placeholder smoke tests.

## 2026-12-18 — API choice

- **Did:** Chose the Rick & Morty API as the data source for the catalog; no API code written yet.
- **Options considered:** Rick & Morty API (the task's suggested key-free API: paginated list, `name` search, detail endpoint) vs another key-free paginated API — criteria: pagination/search/detail endpoints, no key or backend, response shape, how cleanly it maps to the `page`/`search`/`:id` URL schema. Reading: `docs/TASK.md` (API note) and the Rick & Morty API docs.
- **Decision & justification:** Rick & Morty API — chosen as the API recommended by the task; student's own one-line justification still owed (asked).
- **Concepts explained:** loader as the fetch boundary; parsing `request.url` and redirecting to normalise `page`; API 404 for "no results" vs real errors; route `errorElement`; pending UI with `useNavigation`.
- **TODO:** Student to give a one-line reason for the API choice; Phase 2 — replace the local fixture with API data via loaders, fix the build error and stale smoke test.

## 2026-12-20 — Phase 2 progress review

- **Did:** Reviewed the new API client, response guard, shared types, and list loader; no code changes made. `pnpm build`, `pnpm lint`, `pnpm format`, and `pnpm test` pass; `pnpm e2e` is blocked by a missing Playwright browser and a stale smoke-test heading.
- **Options considered:** not a decision point — review.
- **Decision & justification:** not a decision point.
- **Concepts explained:** URL normalisation via a thrown loader `redirect`; where the HTTP error type belongs; type guards vs the real API response shape; loader data typing.
- **TODO:** Fix the unused `name` parameter, the `ApiError` mismatch, the `info.pages` type, and the missing `?page=1` redirect; add `RouteError`/`errorElement`, pagination, pending UI, and the page heading; remove or move the unused fixture; finish Phase 2.

## 2026-12-20 — Phase 2 pagination review

- **Did:** Reviewed the new pagination, API error factory, and type fixes; no code changes made. `pnpm build`, `pnpm lint`, `pnpm format`, and `pnpm test` pass; `pnpm e2e` is still blocked by the missing Chromium binary.
- **Options considered:** not a decision point — review.
- **Decision & justification:** not a decision point.
- **Concepts explained:** structural error types vs `instanceof`; URL normalisation vs silent defaulting; deriving page state from the URL consistently; pagination links on the detail route.
- **TODO:** Unify the `ApiError` definitions; add the `?page=1` redirect; add `RouteError`/`errorElement`, `<h1>`, pending UI; decide pagination behaviour on the detail route; fix the card link query; remove or move the fixture; install Chromium and update the smoke test.

## 2026-12-20 — Phase 2 loader fixes

- **Did:** Reviewed the unified `isApiError` guard, the `?page=1` redirect, the typed loader payload, and the pagination retargeting; no code changes made. `pnpm build`, `pnpm lint`, and `pnpm test` pass; `pnpm format` fails on five files; `pnpm e2e` is still blocked by the missing Chromium binary.
- **Options considered:** not a decision point — review.
- **Decision & justification:** not a decision point.
- **Concepts explained:** structural error guards vs `instanceof`; loader-owned URL normalisation; returning normalised data vs re-parsing the URL in the component.
- **TODO:** Run `pnpm format:fix`; add `<h1>`, pending UI, `RouteError`/`errorElement`; decide `?page=999` and pagination-on-detail behaviour; fix the card link query; remove or move the fixture; install Chromium; commit Phase 2.
