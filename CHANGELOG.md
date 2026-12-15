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
