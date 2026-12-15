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

## Open decisions (gates)

| Decision                                                       | Needed before | Reading                        |
| -------------------------------------------------------------- | ------------- | ------------------------------ |
| API choice — Rick & Morty or another key-free paginated API    | Phase 2       | API docs; `docs/TASK.md`       |
| Unit-testing strategy — what to test, how to mock the network  | Phase 7       | Vitest · React Testing Library |
| E2E scope & structure — which journeys, page objects vs inline | Phase 8       | Playwright docs                |
| Deploy host + SPA fallback                                     | Phase 9       | host docs                      |

## Phases

### Phase 0 — Baseline check (~0.5 h)

**Goal:** know the starter is green before changing anything.

- [ ] `pnpm install`
- [ ] Run `pnpm dev`, `pnpm test`, `pnpm lint`, `pnpm format`, `pnpm build`
- [ ] Skim `docs/TASK.md` feature list and note the point values

**Done when:** all commands pass (or any pre-existing failure is noted).
**Commit:** none needed.

### Phase 1 — Router skeleton + nested layout (~2–3 h)

**Goal:** URL-driven navigation with a shared layout.

- [ ] Install React Router (data mode) following the official installation page
- [ ] Create the router with `createBrowserRouter`: layout route (nav + `Outlet`), list route
      `/characters`, detail child `:id`, About, catch-all 404
- [ ] Placeholder page components
- [ ] Render `<RouterProvider />` in `main.tsx`
- [ ] Nav links with `NavLink`; make `/` land on the list (redirect or index route — your call)
- [ ] Commit

**Reading:** `docs/router.md` → _Getting Started_, RouterProvider, Outlet, Link/NavLink, Navigate.
**Done when:** nav clicks change the URL, the layout persists, unknown routes show the 404 placeholder,
back/forward works.

### Phase 2 — API types + list data via loader (~3–4 h)

**Goal:** real data on screen, page driven by the URL.

- [ ] Confirm the API and read its pagination/search/detail docs
- [ ] Define explicit TS types for the response (`Character`, `Info`, `CharacterResponse`) — no `any`
- [ ] List route `loader`: read `page`/`search` from `request.url`, fetch, return typed data
      (the API's query parameter may differ — e.g. Rick & Morty uses `name`)
- [ ] Handle the API's "no results" response as an empty state, not a crash
- [ ] List page: `useLoaderData`, render cards, pagination controls from `info.pages`
- [ ] Page changes update `?page=N` via `useSearchParams`
- [ ] First load without params normalises to `?page=1` (per the task FAQ) — decide where that happens
- [ ] Pending UI while a navigation loads (`useNavigation`)
- [ ] Commit

**Reading:** URL values, `useSearchParams`, `useNavigation`, `errorElement`.
**Done when:** `/characters?page=2` shows page 2; reload keeps it; back/forward restores pages; the URL
always matches the visible page.

### Phase 3 — Search in the URL (~1.5–2 h)

**Goal:** search text lives in the URL and filters results.

- [ ] Search input bound to `?search=`
- [ ] Changing search resets the page to 1 in the same navigation
- [ ] Empty-search behaviour decided and consistent (param removed or left empty)
- [ ] "No results" UI
- [ ] Commit

**Reading:** `useSearchParams` (including functional updates).
**Done when:** `?search=rick` filters results; reload keeps the search; changing search resets the page;
back/forward behaves sensibly.

### Phase 4 — Master-detail via `Outlet` (~3–4 h)

**Goal:** click a card → detail route beside the list; close → back to the list.

- [ ] Make the list route a layout: list + `<Outlet />`
- [ ] Child route `:id` with its own loader and `useParams`
- [ ] Loading indicator while the detail loads
- [ ] Close control returns to the list, preserving `page` and `search`
- [ ] First load: no item selected; the URL reflects page + selected item
- [ ] Commit

**Reading:** Outlet, `useParams`, `useNavigate`/`Navigate`.
**Done when:** `/characters/42?page=2&search=rick` opens the detail beside the list; close returns to the
same page/search; deep link + reload work.

### Phase 5 — About + 404 (~1–1.5 h)

**Goal:** the remaining static pages.

- [ ] About page: author info + link to the RS School React course; reachable from the nav
- [ ] 404 page: clear message + link back to the app; catch-all route
- [ ] Commit

**Done when:** `/about` and an unknown URL behave correctly on direct visits (localhost).

### Phase 6 — Styling and responsive polish (~2–3 h)

**Goal:** readable, usable layout — list and detail side by side where there is room.

- [ ] Plain CSS only (no component libraries)
- [ ] Style layout, cards, detail panel, pagination, search, loading/error/empty states
- [ ] Semantic HTML and keyboard/focus basics
- [ ] Commit

**Done when:** usable on narrow and wide screens; tab order is sensible.

### Phase 7 — Unit tests (Vitest + RTL) (~3–4 h) — **GATE**

**Goal:** routing, pagination, and the detail view are covered with the network mocked; coverage meets
the thresholds.

- [ ] **Decision first:** which behaviours are unit tests, and how to mock `fetch`
- [ ] Render routes with `createMemoryRouter` + `RouterProvider`
- [ ] Cover route rendering, page param → fetch + UI, search → URL + results, detail loader + loading state
- [ ] `pnpm coverage`
- [ ] Commit

**Reading:** Vitest · React Testing Library (linked in `docs/README.md`).
**Done when:** `pnpm test` and `pnpm coverage` are green and the thresholds are met.

### Phase 8 — E2E tests (Playwright) (~3–4 h) — **GATE**

**Goal:** the key user journeys pass headlessly against the built app.

- [ ] **Decision first:** which journeys to cover and how to organise the specs
- [ ] Specs for: paginate the list, open/close a detail, search, hit a 404
- [ ] Role-based locators; user-visible behaviour only
- [ ] First run: `pnpm exec playwright install chromium`
- [ ] `pnpm e2e`
- [ ] Commit

**Reading:** Playwright docs (linked in `docs/README.md`).
**Done when:** `pnpm e2e` is green headlessly.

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

## Component sketch — fill in before Phase 1

Starting from the routes you chose, sketch which components exist, which hold local state, which get
data from loaders, and where loading/error/empty UI lives. We will review it together before any feature
code.

- Layout: …
- List route: …
- Detail route: …
- Shared pieces (cards, pagination, search, states): …

## Working agreement

- One phase at a time; commit at the end of each.
- A decision gets logged before the code that depends on it.
- After each phase you explain the key piece back in your own words.
- I review, ask questions, and point to docs; you write the code.
