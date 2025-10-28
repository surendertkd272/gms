## Quick orientation

This is a Next.js single-repo app that simulates an equestrian tournament management system. The UI is React/TypeScript (Top-level UI in `App.tsx`) and the server/API layer is implemented as in-process Next.js API routes that use an in-memory singleton DB (`lib/db.ts`).

Keep these facts top-of-mind when coding:

- Frontend components live in `components/` and import typed models from `types.ts`.
- Two API layers exist: a client-side mock service (`services/api.client.ts`) used by the UI, and a thin HTTP wrapper (`services/api.ts`) that calls `http` (see `services/http.ts`). Server routes are in `pages/api/*` and commonly delegate to `lib/db.ts`.
- The in-memory DB is a singleton: `export const db = InMemoryDatabase.getInstance();` — edits to `lib/db.ts` affect server behavior immediately while running `next dev`.

## Key developer workflows

- Install and run locally:
  - npm install
  - npm run dev  (starts Next.js — server logs and API route logs appear in the terminal)
- Build and run production locally:
  - npm run build
  - npm start
- Lint: `npm run lint` (placeholder script; repo currently prints "No lint configured").

Notes: The README references setting `GEMINI_API_KEY` in `.env.local` for an AI Studio deployment path — not required for local UI/API behavior unless you add AI features.

## Architecture & data flow (concise)

1. App mounts in `App.tsx`. It initializes UI state and calls `apiService` methods to fetch initial data (events, riders, horses, accreditations).
2. Client-side calls typically go to `services/api.client.ts` (in-memory async methods that mimic latency and call local state setters). For a real API, `services/api.ts` uses `http` to call `pages/api/*` endpoints.
3. Server-side API routes (e.g., `pages/api/registrations.ts`) call into `lib/db.ts` which keeps canonical data in memory and exposes CRUD-like methods (getEvents, createRegistration, addEntriesToClass, finalizeClass, etc.).
4. To add or debug an endpoint: add `pages/api/<route>.ts` and use `db` from `lib/db.ts`. The repository also includes a diagnostic catch-all route `pages/api/[[...catchall]].ts` that echoes requests for quick debugging.

## Project-specific conventions & patterns

- In-memory singleton DB (lib/db.ts) is authoritative for server logic — treat it like the source of truth when updating business rules.
- There are two `apiService` implementations:
  - `services/api.client.ts`: client-side mock that holds its own state and requires `init({ setRiders, setHorses, ... })` from `App.tsx` to sync UI state.
  - `services/api.ts`: real client that uses `http` and maps to Next.js API endpoints. Be explicit which one a component imports.
- Use types from `types.ts` for all public interfaces (Event, Class, Entry, Accreditation, Score). The codebase relies on these types heavily for component props and API shapes.
- UI permission model: `App.tsx` contains a `permissions` object (map of view to allowed roles). Check it before changing UI routes or access logic.

## Examples (copy/paste-ready)

- Add a server endpoint that creates an accreditation:
  - Create `pages/api/accreditations.ts` and call `const { success, accreditation } = db.createAccreditation(req.body)`.

- Call client mock API from a component (existing pattern):
  - In `App.tsx` the app does `apiService.getEvents()` after `apiService.init({...})` — follow that pattern when adding new initial data fetches.

## Debugging tips

- Run `npm run dev` and watch the terminal for console logs from API routes (the catch-all route logs requests). Server-side exceptions log to the same terminal.
- To inspect the current in-memory state, read `lib/db.ts` or add temporary console.log statements inside its methods — state persists for the dev server process.

## Integration points to know

- `lib/db.ts`: business logic and the data model used by server API routes.
- `services/api.client.ts`: client-side mock implementation used by the UI; it mutates local arrays and exposes async methods mirroring server endpoints.
- `services/api.ts` + `services/http.ts`: pattern for switching to a real HTTP backend — keep consistent route names (e.g., `/events`, `/registrations`).

## What I looked for (so future agents can merge safely)

- No existing `.github/copilot-instructions.md` or AGENT/CLAUDE files were found. If you add a newer instructions file, keep the short sections above (orientation, workflows, examples) and prefer small concrete examples over generic guidance.

If any part of this is unclear or you'd like more detail (example PRs, tests, or common refactors), tell me which area to expand and I will iterate.
