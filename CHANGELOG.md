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

## 2026-12-20 — Phase 2–3 review

- **Did:** Reviewed the completed list loader, pagination, search bar, error page, and styles; no feature code written. Installed the Playwright Chromium binary and ran the suite: `pnpm build`, `pnpm lint`, `pnpm format`, `pnpm test`, and the smoke E2E pass; `pnpm coverage` is 68.46% statements / 68.8% lines, below the 80% threshold.
- **Options considered:** submit-based search vs debounced input; syncing the draft via `key={search}` vs an effect; push vs replace history; remove vs keep an empty `search`; pagination on a detail URL closing the detail vs staying. Criteria: request count, keyboard UX, back/forward, URL cleanliness, implementation cost.
- **Decision & justification:** submit-based search, push history, empty `search` removed on submit, pagination targets `/characters` — student's implementation; one-line reasons still owed (asked).
- **Concepts explained:** controlled input with the URL as the source of truth; remount vs effect for syncing; history semantics; loader revalidation; coverage thresholds.
- **TODO:** Add the one-line search reasons and the API reason; normalise direct `?search=` and trim `search`; decide `?page=999`; fix the card link query; add `shouldRevalidate` and a `:id` `errorElement`; optimize the logo and responsive layout; start Phase 4.

## 2026-12-21 — Phase 4 review

- **Did:** Reviewed the master-detail implementation: the card link keeps `?page`/`?search`, `characterLoader` validates `:id`, the detail renders real data with a close control, the detail loading slot and `shouldRevalidate` are wired, and `:id` has an `errorElement`. No code changes made. `pnpm build`, `pnpm lint`, `pnpm format`, and `pnpm test` pass.
- **Options considered:** not a decision point — review. Open questions raised: close-link history semantics (push vs `replace` vs `navigate(-1)`), pagination from a detail URL (close the detail vs keep it), `?page=999`/API-404 handling (redirect to page 1 vs an out-of-range message), and the shared `RouteError` copy/back link for detail failures.
- **Decision & justification:** not a decision point.
- **Concepts explained:** `shouldRevalidate` runs for each matched route and only skips that route's own loader; a skipped parent loader keeps the previous `useLoaderData`; a loader-thrown `Response` reaches `isRouteErrorResponse`; push vs replace history; redirect normalisation is only as complete as its condition.
- **TODO:** Answer the four open questions; fix the `?page=1&search=` normalisation gap; align `getCharacter` network-error handling with `getCharacters`; rename the `charcters-page` folder; run the manual deep-link/reload/back-forward checks; then tick Phase 4 and commit.

## 2026-12-21 — Unit tests & styles deep review

- **Did:** Deep-reviewed the 52 unit tests (`1ca737e`) and the style/About changes (`046b783`); no code changes made. `pnpm lint`, `pnpm format`, `pnpm build`, `pnpm test`, `pnpm coverage`, and the smoke `pnpm e2e` pass. Coverage: 86.66% statements / 86.48% lines / 81.95% branches / 95% functions; `src/router/loaders.ts` (46.87%) and `src/router/index.tsx` (40%) are mostly uncovered.
- **Options considered:** not a decision point — review.
- **Decision & justification:** not a decision point. Note: unit tests were committed before the Phase 7 testing-strategy gate was recorded — the student's reasoning for what is unit-tested and how `fetch` is mocked is still owed.
- **Concepts explained:** v8 per-file coverage vs the aggregate threshold; testing loaders directly with a `Request` and stubbed `fetch`; router-level tests with `createMemoryRouter` and the real route config to cover `shouldRevalidate` and redirects; why an undefined CSS `var(--x)` invalidates the whole declaration; flex vs grid container rules; test-only fixtures vs app data.
- **TODO:** Fix the CSS tokens removed in `046b783` that are still referenced (`--space-1`, `--space-3`, `--space-7`, `--color-badge-border`); reconcile the flex list with the dead `grid-template-columns` rules; remove the fixed-width card overflow; fix the `?page=1&search=` gap; align `getCharacter` network handling; answer the four Phase 4 questions; rename `charcters-page`; add loader + router tests and replace the network-dependent `App.test.tsx`; record the testing-strategy decision; then the Phase 8 E2E gate.

## 2026-12-21 — P0 recheck

- **Did:** Rechecked the P0 fixes in the working tree (CSS tokens/usages, list grid, fluid cards, loader URL normalisation). P0 #2–#4 verified fixed; P0 #1 partially fixed. `pnpm lint`, `pnpm build`, `pnpm test` pass; `pnpm format` fails on `CharacterCard.css` and `loaders.ts`.
- **Options considered:** not a decision point — recheck.
- **Decision & justification:** not a decision point.
- **Concepts explained:** a custom property must start with two dashes (`-color-badge-border` is an invalid declaration, so `--color-badge-border` stays undefined); comparing the full normalised query string catches every non-canonical URL in one place; the `grid-template-columns` rules now apply because the list is `display: grid`.
- **TODO:** Fix the `--color-badge-border` typo in `variables.css:12`; run `pnpm format:fix`; restore `align-items: center` on `.character-detail__close`; then move on to the P1 items and the open decisions.

## 2026-12-21 — P0/P1 recheck

- **Did:** Rechecked commits `f553b63` (CSS tokens/format, loader normalisation) and `06c80d0` (shared `fetchJson` network handling, context-aware `RouteError` with retry), plus the uncommitted test work (`loaders.test.ts`, `index.test.tsx`, rewritten `App.test.tsx`). `pnpm format`, `pnpm lint`, `pnpm build`, and `pnpm coverage` pass: 75 tests, 99.35% statements / 99.34% lines / 97.69% branches / 97.67% functions.
- **Options considered:** not a decision point — recheck. Outstanding decisions still need the student's reasons: error-UI shape (generic copy + context-preserving back link + retry, now implemented), close-link history semantics, pagination on a detail URL, `?page=999`/API-404 redirect, testing strategy (unit vs E2E + fetch mocking), API and search justifications.
- **Decision & justification:** not a decision point.
- **Concepts explained:** shared `fetchJson` helper keeping AbortError semantics; error recovery via `useRevalidator`; comparing the full normalised query string; why `useLocation()` in an `errorElement` still gives the failing URL's search; loader tests with `new Request()` and a stubbed `fetch`; importing `routes` from `router/index.tsx` also instantiates the browser router.
- **TODO:** Commit the new tests; decide whether `App.test.tsx` should render `<App />` (it duplicates `index.test.tsx` and leaves `App.tsx` at 0%) or be removed; remaining P1 items: shared test fixtures, the conditional wait in `CharactersPage.test.tsx`, `variables.css` import location, footer classes, logo size, close-button alignment/focus ring, `charcters-page` rename, search focus/duplicate history; answer the open decisions before Phase 8.

## 2026-12-21 — Phase 4 remaining decisions

- **Did:** Recorded the student's decisions for the open Phase 4 questions (code already in place from `06c80d0` and earlier commits).
- **Options considered:** Error UI — one shared `RouteError` vs per-route copy; criteria: message accuracy, keeping list context on a detail 404, DRY. Close control — pushing `Link` vs `replace` vs `navigate(-1)`; criteria: Back-button behaviour, direct deep links. Pagination from a detail URL — close the detail vs keep it open; criteria: user expectation, URL-as-truth. `?page=999` / API 404 — silent redirect to `?page=1` vs an out-of-range message; criteria: surprise vs dead ends, consistency with the search empty state.
- **Decision & justification:** Error UI — shared `RouteError` on `/characters` and `:id` with neutral copy, a back link that preserves `location.search`, and retry via `useRevalidator().revalidate()` so detail errors keep the list mounted. Close link — a pushing `<Link>` (no `replace`) so browser Back reopens the dismissed character. Pagination — `buildPageHref` targets `/characters` while keeping `search`, closing the open detail panel on page change. `?page=999` / API 404 — `charactersLoader` redirects 404 responses with `page > 1` to `page=1` (keeping `search`) and returns an empty list on `page=1` for unmatched searches.
- **Concepts explained:** per-route error boundaries and recovery via `useRevalidator`; push vs replace history entries; pagination as a list-level action that closes the detail; redirect-based normalisation vs empty-state rendering.
- **TODO:** none for Phase 4.

## 2026-12-21 — Testing strategy (Phase 7 gate)

- **Did:** Recorded the Phase 7 testing-strategy decision; unit tests are in place (`1ca737e` plus the uncommitted `loaders.test.ts` / `index.test.tsx` / `App.test.tsx`).
- **Options considered:** Unit vs E2E split and how to mock the network — criteria: what is testable without a browser, coverage of routing/loader logic, speed and isolation, avoiding duplication between the two layers. Reading: Vitest · React Testing Library (linked in `docs/README.md`), Playwright docs.
- **Decision & justification:** Vitest + Testing Library test API helpers, guards, loaders, `shouldRevalidate`, and components offline via `vi.stubGlobal('fetch', ...)` and `createMemoryRouter(routes)`; Playwright E2E covers the full browser flows.
- **Concepts explained:** offline unit tests with a stubbed `fetch`; `createMemoryRouter(routes)` exercising the real route tree; keeping E2E to user-visible journeys while loaders/router logic stays in Vitest.
- **TODO:** Commit the remaining test files; minor test cleanups (App.tsx coverage, shared fixtures, conditional wait in `CharactersPage.test.tsx`).

## 2026-12-21 — API & search justifications

- **Did:** Recorded the student's reasons for the API choice and the search behaviour.
- **Options considered:** API — Rick & Morty REST API vs another key-free API; criteria: no key, pagination, search and detail endpoints, response shape, fit with the URL schema. Search — submit-only form vs debounced input, trimming/dropping empty search, resetting page to 1; criteria: request count, history entries, URL cleanliness, keyboard UX. Reading: `docs/TASK.md` API note, Rick & Morty API docs, `useSearchParams`.
- **Decision & justification:** API — unauthenticated Rick and Morty REST API (`/api/character`, `/api/character/:id`) validated with runtime type guards (`isCharacterResponse`, `isCharacter`). Search — submit-only `<search>` form (no debounce) that trims input, drops empty search, and resets `page=1`.
- **Concepts explained:** runtime type guards at the API boundary; submit-based search avoiding per-keystroke requests and history entries; search always resetting pagination.
- **TODO:** none — the earlier one-line justifications are now closed.

## 2026-12-21 — E2E scope & structure (Phase 8 gate)

- **Did:** Recorded the student's Phase 8 E2E scope and structure decisions; no E2E code written yet. The earlier test work was committed (`e2515c3`, `7a2820d`).
- **Options considered:** Scope — (a) one spec per journey (pagination, detail open/close, search, 404 with invalid `:id` beside detail/404), (b) one chained browse spec plus edge-case specs, (c) other; criteria: failure isolation, parallel runtime, mapping to the task's journey list. Structure — (a) inline role-based locators only, (b) small action helpers with inline role-based locators in assertions, (c) full page-object classes; criteria: setup duplication, assertion readability, abstraction cost, ease of defence in review. Reading: Playwright docs (linked in `docs/README.md`) — locators, best practices, page object models.
- **Decision & justification:** Scope (a) — one spec file per journey (pagination, open/close detail, search, 404, with invalid `:id` beside detail/404): isolates failures to the broken flow, runs specs in parallel, and maps 1:1 to the task's journey list. Structure (b) — small action helpers (e.g. `submitSearch`, `openCharacter`) with inline role-based locators in assertions: avoids repeating setup steps across journeys while keeping `expect()` calls transparent without full Page Object boilerplate.
- **Concepts explained:** role-based locators vs CSS selectors and auto-waiting; the existing `webServer` config (built app on port 4173, Chromium, `fullyParallel`); helpers vs page objects; E2E asserting user-visible behaviour only.
- **TODO:** Write the four specs plus helpers in `e2e/`, replace or keep the starter smoke test, run `pnpm e2e` headless, commit; then the Phase 9 host decision.

## 2026-12-21 — E2E data strategy (supplemental gate)

- **Did:** Noted that the new E2E specs mock the Rick & Morty API via `page.route` fixtures while the starter smoke test still calls the live API; no design choice about how E2E obtains data was logged at the Phase 8 gate. No code changes made.
- **Options considered:** mocked `page.route` fixtures vs live API vs hybrid; criteria: determinism, offline speed, stable fixtures, separating app bugs from API outages. Reading: Playwright network mocking docs.
- **Decision & justification:** Unresolved (not student's call) — the E2E data strategy was not asked at the Phase 8 gate; the specs mock via `page.route`, and a one-line reason is still needed to close the gap.
- **Concepts explained:** `page.route` URL glob semantics (`**` matches `/`, so a `character**` glob also intercepts `character/avatar/*.jpeg`); matching only API fetch/XHR requests or exact API URL regexes; why mocked fixtures keep E2E deterministic and fast.
- **TODO:** Student to confirm the `page.route` mocking choice with a one-line reason; fix the avatar interception and decide the starter smoke test.

## 2026-12-21 — E2E implementation deep review

- **Did:** Deep-reviewed the uncommitted E2E work (`e2e/helpers.ts`, `pagination.spec.ts`, `detail.spec.ts`, `search.spec.ts`, `not-found.spec.ts`, plus starter `example.spec.ts`) and the latest test changes (`dde64d0`). No code changes made. `pnpm build` passes; `pnpm coverage` passes at 100% statements / 97.69% branches / 100% functions / 100% lines with 74 tests in 13 files; `pnpm e2e` passes 8/8 headlessly in 7.8s. `pnpm format` fails on `e2e/helpers.ts` and `e2e/pagination.spec.ts`; `pnpm lint` reports two `max-lines-per-function` warnings in `e2e/helpers.ts`.
- **Options considered:** not a decision point — review.
- **Decision & justification:** not a decision point.
- **Concepts explained:** Playwright glob routing vs regex/resource-type matching (a broad `character**` route fulfills avatar image requests with JSON); why a mocked E2E helper should only intercept API data calls; `getByRole('heading', { name: ... })` vs a generic heading role; web-first assertions for visible empty state rather than only asserting a hidden item; testing `aria-current="page"` and reload/back/forward to prove URL-driven state; passing `routes` and creating a browser router as an import side effect in `App.test.tsx`; `rerender`/history isolation concerns around a module-level router.
- **TODO:** Fix P0: run `pnpm format:fix`, split `mockCharactersApi` so lint has no warnings, and stop the route mock from intercepting avatar image requests. E2E follow-ups: remove/replace the live-API `example.spec.ts`; strengthen assertions (`Page not found` heading name, `Nothing found.` visible, reload + back/forward, `aria-current="page"`, deep link, `/characters/abc`); update `plan.md` Phase 8 and commit the untracked specs. Remaining source P1s: move `variables.css` import to the entry, footer CSS classes, `charcters-page` folder typo, detail close alignment/focus ring, duplicate status in detail, unstyled loading/error/empty states, magic `calc(100dvh - 120px)`, oversized logo, search focus/duplicate-history, test fixture extraction, conditional wait in `CharactersPage.test.tsx`, and optional split of `routes` from the browser router.
