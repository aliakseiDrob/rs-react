# Build plan — Character Catalog (Task 2: Routing SPA)

> Working draft for us to adjust together. Estimates are rough and include reading the linked docs and
> debugging — they assume you are new to React. Each phase ends with something runnable and a commit. A
> phase that depends on a decision only starts after that decision is logged in `CHANGELOG.md`.

## Locked decisions

| Area         | Decision                                                                                                                  |
| ------------ | ------------------------------------------------------------------------------------------------------------------------- |
| Router       | React Router, **data mode** (`createBrowserRouter` + `RouterProvider` + route loaders)                                    |
| URL schema   | List: `/characters?page=2&search=rick` · Detail: `/characters/:id?page=2&search=rick` (child route rendered via `Outlet`) |
| Page default | `?page=1` is always present, including the first load                                                                     |
| Search       | `?search=...`; changing search resets `page` to `1`                                                                       |
| API          | Rick & Morty API (`https://rickandmortyapi.com/api`) — key-free, paginated, detail endpoint                               |

## Open decisions (gates)

| Decision                                                       | Needed before | Reading                 |
| -------------------------------------------------------------- | ------------- | ----------------------- |
| E2E scope & structure — which journeys, page objects vs inline | Phase 8       | Playwright docs         |
| E2E data strategy — mocked `page.route` fixtures vs live API   | Phase 8       | Playwright network docs |
| Deploy host + SPA fallback                                     | Phase 9       | host docs               |

## Phases

### Phase 0 — Baseline check (~0.5 h)

**Goal:** know the starter is green before changing anything.

- [x] `pnpm install`
- [x] Run `pnpm dev`, `pnpm test`, `pnpm lint`, `pnpm format`, `pnpm build`
- [ ] Skim `docs/TASK.md` feature list and note the point values

**Done when:** all commands pass (or any pre-existing failure is noted).
**Commit:** none needed.

### Phase 1 — Router skeleton + nested layout (~2–3 h)

**Goal:** URL-driven navigation with a shared layout.

- [x] Install React Router (data mode) following the official installation page
- [x] Create the router with `createBrowserRouter`: layout route (nav + `Outlet`), list route
      `/characters`, detail child `:id`, About, catch-all 404
- [x] Placeholder page components
- [x] Render `<RouterProvider />` in `main.tsx`
- [x] Nav links with `NavLink`; make `/` land on the list (redirect or index route — your call)
- [x] Commit

**Reading:** `docs/router.md` → _Getting Started_, RouterProvider, Outlet, Link/NavLink, Navigate.
**Done when:** nav clicks change the URL, the layout persists, unknown routes show the 404 placeholder,
back/forward works.

### Phase 2 — API types + list data via loader (~3–4 h)

**Goal:** real data on screen, page driven by the URL.

- [x] Confirm the API and read its pagination/search/detail docs
- [x] Define explicit TS types for the response (`Character`, `Info`, `CharacterResponse`) — no `any`
- [x] API client module for the list fetch (`src/api/characters.ts`)
- [x] List route `loader`: read `page`/`search` from `request.url`, fetch, return typed data
      (the API's query parameter may differ — e.g. Rick & Morty uses `name`)
- [x] Handle the API's "no results" response as an empty state, not a crash
- [x] `errorElement` + `RouteError` for list errors
- [x] List page: `useLoaderData`, render cards, pagination controls from `info.pages`
- [x] Page changes update `?page=N` (links/`useSearchParams`)
- [x] First load without params normalises to `?page=1` (per the task FAQ) — decide where that happens
- [x] Pending UI while a navigation loads (`useNavigation`)
- [x] Commit

**Reading:** URL values, `useSearchParams`, `useNavigation`, `errorElement`.
**Done when:** `/characters?page=2` shows page 2; reload keeps it; back/forward restores pages; the URL
always matches the visible page.

### Phase 3 — Search in the URL (~1.5–2 h)

**Goal:** search text lives in the URL and filters results.

- [x] Search input bound to `?search=`
- [x] Changing search resets the page to 1 in the same navigation
- [x] Empty-search behaviour decided and consistent (form removes it; the loader normalises a direct `?search=`)
- [x] "No results" UI
- [x] Commit

**Reading:** `useSearchParams` (including functional updates).
**Done when:** `?search=rick` filters results; reload keeps the search; changing search resets the page;
back/forward behaves sensibly.

### Phase 4 — Master-detail via `Outlet` (~3–4 h)

**Goal:** click a card → detail route beside the list; close → back to the list.

- [x] Make the list route a layout: list + `<Outlet />`
- [x] Child route `:id` with its own loader and `useParams`
- [x] Loading indicator while the detail loads
- [x] Close control returns to the list, preserving `page` and `search`
- [x] First load: no item selected; the URL reflects page + selected item
- [x] Card link carries `page`/`search` into the detail URL
- [x] `shouldRevalidate` skips the list refetch when only `:id` changes
- [x] `:id` `errorElement` so a detail failure keeps the list visible
- [x] Commit

**Reading:** Outlet, `useParams`, `useNavigate`/`Navigate`.
**Done when:** `/characters/42?page=2&search=rick` opens the detail beside the list; close returns to the
same page/search; deep link + reload work.

**Review notes (2026-12-21):** implementation complete and verified — card link keeps `?page`/`?search`,
`characterLoader` validates `:id`, detail loading slot + `shouldRevalidate` work, `:id` has an
`errorElement`, and build/lint/format/test are green. The open questions were answered 2026-12-21
and logged in `CHANGELOG.md`: close = pushing `Link`, pagination closes the detail,
API 404 with `page > 1` redirects to `page=1`, shared `RouteError` with preserved query + retry.

### Phase 5 — About + 404 (~1–1.5 h)

**Goal:** the remaining static pages.

- [x] About page: author info + link to the RS School React course; reachable from the nav
- [x] 404 page: clear message + link back to the app; catch-all route
- [x] Commit

**Done when:** `/about` and an unknown URL behave correctly on direct visits (localhost).

### Phase 6 — Styling and responsive polish (~2–3 h)

**Goal:** readable, usable layout — list and detail side by side where there is room.

- [x] Plain CSS only (no component libraries)
- [ ] Style layout, cards, detail panel, pagination, search, loading/error/empty states
- [ ] Semantic HTML and keyboard/focus basics
- [ ] Commit

**Done when:** usable on narrow and wide screens; tab order is sensible.

**Review notes (2026-12-21, after P0/P1 recheck):** P0 fixed and verified. Still open from the
style/architecture list: `variables.css` only imported from `CharacterCard.css`; footer reuses
About page classes (`about-author`, `about-external-link`); `min-height: calc(100dvh - 120px)`
magic number; logo 249 kB (94 kB gzip); detail close still lacks `align-items: center` and has no
visible `:focus-visible` ring; error/loading states unstyled; `charcters-page` folder typo;
`SearchBar` remount loses focus and pushes duplicate history on the same query; status shown twice
in detail; `Built by{'  '}` double space.

### Phase 7 — Unit tests (Vitest + RTL) (~3–4 h) — **GATE**

**Goal:** routing, pagination, and the detail view are covered with the network mocked; coverage meets
the thresholds.

- [x] **Decision first:** which behaviours are unit tests, and how to mock `fetch` (logged 2026-12-21)
- [x] Render routes with `createMemoryRouter` + `RouterProvider`
- [x] Cover route rendering, page param → fetch + UI, search → URL + results, detail loader + loading state
- [x] `pnpm coverage`
- [x] Commit

**Reading:** Vitest · React Testing Library (linked in `docs/README.md`).
**Done when:** `pnpm test` and `pnpm coverage` are green and the thresholds are met.

**Review notes (2026-12-21, after deep review):** 74 tests across 13 files; `pnpm coverage` passes at
100% statements / 100% lines / 97.69% branches / 100% functions. `App.test.tsx` now renders `<App />`
and `App.tsx` is covered; the duplicate `/` redirect case was removed (`dde64d0`). Remaining test
cleanups: the mock `Character` fixture is still duplicated across ~8 files, `CharactersPage.test.tsx`
has a conditional `waitForElementToBeRemoved`, and importing `routes` from `router/index.tsx` still
creates a browser router as a side effect.

### Phase 8 — E2E tests (Playwright) (~3–4 h) — **GATE**

**Goal:** the key user journeys pass headlessly against the built app.

- [x] **Decision first:** which journeys to cover and how to organise the specs (logged 2026-12-21)
- [ ] Specs for: paginate the list, open/close a detail, search, hit a 404
- [ ] Role-based locators; user-visible behaviour only
- [ ] First run: `pnpm exec playwright install chromium`
- [ ] `pnpm e2e`
- [ ] Commit

**Reading:** Playwright docs (linked in `docs/README.md`).
**Done when:** `pnpm e2e` is green headlessly.

**Review notes (2026-12-21, after E2E review):** spec drafts exist (`pagination`, `detail`, `search`,
`not-found`, `helpers`) and `pnpm e2e` passes 8/8 incl. the live-API starter smoke test. Blocking:
`pnpm format` fails on `e2e/helpers.ts` and `e2e/pagination.spec.ts`; `pnpm lint` warns on helper
length; the `character**` route glob also intercepts avatar images and returns JSON for them.
E2E data strategy (mock vs live API) needs a logged one-line reason. Assertions to strengthen: empty
state visible, specific 404 heading, reload/back-forward, `aria-current="page"`, deep-link detail
and non-numeric `:id`. Files are still untracked and Phase 8 boxes below remain unticked until fixed
and committed.

### Phase 9 — Deploy (~1–2 h) — **GATE (host choice)**

**Goal:** a live URL where deep links and reloads work.

- [ ] Pick a host and configure the SPA fallback to `index.html`
      (GitHub Pages needs a `404.html` fallback; Netlify/Vercel have rewrite config — read the host's docs)
- [ ] Verify direct visits to nested URLs and reloads on the deployed app
- [ ] Add the live link to the PR description
- [ ] Commit

**Done when:** opening `/characters/42?page=2` directly on the deployed app works.

### Phase 10 — Final pass (~1–1.5 h)

- [ ] Re-read `docs/TASK.md` and tick each feature
- [ ] `pnpm lint`, `pnpm format`, `pnpm build`, `pnpm test`, `pnpm e2e`
- [ ] Update `CHANGELOG.md`
- [ ] Open the PR into `routing` with the live link
- [ ] Explain each decision aloud (mock cross-check)

**Done when:** the PR is ready and every check is green.

## Total

**~21–30 hours**, spread over sessions. The estimates include reading and debugging; adjust them as we go.

## Component sketch

> Draft v1 (student), reviewed before Phase 1. Open questions at the end of this section.

### 1. Routes → what's on screen

- `/` — **RootLayout**: shared header with the About link and an `<Outlet />` for
  `/characters`, `/about`, `*`.
- `/characters?page=2&search=rick` — **layout + list**: `CharactersPage` renders the search input, the
  card grid, pagination, and a nested `<Outlet />` for the selected character.
- `/characters/42?page=2&search=rick` — **leaf**: `CharacterDetailPage` inside the `/characters`
  `<Outlet />`; the filtered list stays on the left and the detail shows on the right, with a
  "Back to list" link that keeps `?page=2&search=rick`.
- `/about` — **leaf**: `AboutPage` inside the root `<Outlet />`.
- `*` (unknown URL) — **leaf**: `NotFoundPage` inside the root `<Outlet />`, with a link to
  `/characters`.

### 2. Components

- `RootLayout` — shell (header, links, `<Outlet />`); props: none.
- `CharactersPage` — list screen with search, card grid, pagination, `<Outlet />`; props: none (reads
  data with `useLoaderData()`).
- `SearchBox` — search input with delayed URL updates (debounce); props: `initialValue`,
  `onSearchChange`.
- `Pagination` — Previous/Next buttons and the current page; props: `page`, `totalPages`,
  `onPageChange`.
- `CharacterDetailPage` — portrait, status, species, location; props: none (reads data with
  `useLoaderData()`).
- `RouteError` — error block for `errorElement`; props: none (reads the error with `useRouteError()`).
- `AboutPage` — app description; props: none.
- `NotFoundPage` — 404 screen; props: none.
- A character card can stay as inline markup inside `CharactersPage` instead of a separate component.

### 3. Data and loading

- `/characters` (`charactersLoader`): reads `page` (default 1) and `search` (default "") from
  `request.url`; `CharactersPage` reads the result with `useLoaderData()`.
- `/characters/:id` (`characterDetailLoader`): reads `params.id`; `CharacterDetailPage` reads the
  result with `useLoaderData()`; `page` and `search` stay in the URL to preserve list context.
- `/about` and `*`: no loader, no server data.
- Loading via `useNavigation()`: above the list when page/search changes; in the detail area when
  `:id` changes.
- Errors: `errorElement: <RouteError />` on `/characters` and `/characters/:id`, so a detail failure
  does not break the header or the already loaded list.

### 4. State audit

- `page` — URL (`?page=2`): survives reload and shared links.
- `search` (applied query) — URL (`?search=rick`): drives the server query, survives reloads.
- `id` (selected character) — URL (`/characters/42`): an open detail works via a direct link.
- `searchDraft` (input text while typing) — local `useState` in `SearchBox`: avoids a loader call and a
  history entry per keystroke; updates the URL after a debounce and syncs back on back/forward.

### Open questions (before Phase 1 / their phases)

- [x] `/` has an index route whose loader returns `redirect('/characters?page=1')`.
- [x] `charactersLoader` redirects missing/invalid `page` to `page=1` while preserving `search`.
- [x] Detail loading indicator lives in `CharactersPage` next to `<Outlet />` (the detail element is
      not mounted while its loader runs).
- [x] `CharactersPage` compares `navigation.location` with `useLocation()`; `/characters`
      `shouldRevalidate` returns `false` when only `:id` changed (same `search`).
- [x] `SearchBar`: `key={search}` remounts the input to sync the draft on back/forward; search is
      submit-based, so there is no debounce timer to clean up.
- [x] Search history: submit pushes a new entry; an empty search removes `?search=` and resets `page=1`.
- [x] Card link carries `page`/`search` into the detail URL.
- [x] Close control: `Link` push (no `replace`) so browser Back reopens the dismissed character.
- [x] No results: the loader returns an empty `results` list when the API 404s on page 1 (empty state).
- [x] `?page=999` / API 404 on `page > 1`: `charactersLoader` redirects to `?page=1` keeping `search`.

## Working agreement

- One phase at a time; commit at the end of each.
- A decision gets logged before the code that depends on it.
- After each phase you explain the key piece back in your own words.
- I review, ask questions, and point to docs; you write the code.
