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
