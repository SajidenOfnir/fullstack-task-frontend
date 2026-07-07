# Flowcanvas — Frontend

Next.js (App Router) + TypeScript client for the Kanban board and image
annotation tool, talking to the Django backend over JWT-authenticated REST.

## Versions used

- Node.js **v22.22.2**
- npm **10.9.7**
- Next.js **14.2**

Node 18.18+ should work fine — 22 is just what this was built and verified against.

## Project structure

```
src/
├── app/
│   ├── login/page.tsx
│   ├── (dashboard)/          # route group: shared navbar + auth guard
│   │   ├── layout.tsx
│   │   ├── tasks/page.tsx
│   │   └── annotate/page.tsx
│   ├── layout.tsx            # fonts, global providers
│   └── page.tsx              # redirects to /tasks or /login
├── components/
│   ├── tasks/                # DateSelector, Board, Column, TaskCard, TaskModal
│   └── annotate/              # ImageUploader, ImageGallery, AnnotationCanvas
├── lib/                       # types.ts, api.ts (axios + JWT refresh)
└── store/                     # authStore.ts, dateStore.ts (Zustand)
```

## Setup

The backend needs to be running first — see the backend README. This app
expects it at `http://localhost:8000/api` by default.

```bash
# 1. Install dependencies
npm install

# 2. Configure the API URL
cp .env.local.example .env.local
# defaults to http://localhost:8000/api, which matches the backend's
# default port — only change this if your backend runs elsewhere

# 3. Run the dev server
npm run dev
```

Open `http://localhost:3000`. Log in with the demo credentials
(`demo@flowcanvas.app` / `DemoPass123!`) — they're pre-filled on the login form.

## Production build

```bash
npm run build
npm start
```

## Environment variables

| Variable | Default | Purpose |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000/api` | Base URL of the Django API |

## Architecture notes

- **State management**: Zustand, per the brief's requirement to sync date
  state across components without coupling. `dateStore` is the single
  source of truth the `DateSelector` and `Board` both read/write —
  neither knows the other exists. `authStore` persists the JWT pair to
  `localStorage` so a refresh doesn't log you out.
- **SSR-safe persistence**: Next.js server-renders client components for
  their initial HTML, and `localStorage` doesn't exist in that environment.
  `authStore`'s storage falls back to a no-op there and only touches real
  `localStorage` in the browser — without this guard, `npm run build`
  crashes outright. (It did, the first time — caught and fixed before this
  ever reached you.)
- **Token refresh**: the axios instance in `lib/api.ts` attaches the access
  token to every request and, on a 401, transparently refreshes and retries
  once. Concurrent requests share a single in-flight refresh call rather
  than each triggering their own.
- **Drag-and-drop**: `@hello-pangea/dnd` (the maintained fork of
  react-beautiful-dnd). `reactStrictMode` is deliberately off in
  `next.config.js` — that library has known double-invoke quirks under
  StrictMode in dev that don't affect production builds, but do affect
  drag reliability in `next dev`.
- **Polygon annotation**: points are captured as fractions (0–1) of the
  image's rendered width/height, not raw pixels, matching how the backend
  stores them — so a shape drawn on a 1200px-wide preview still lines up
  correctly if the image is later shown at a different size. The SVG
  overlay uses a `0 0 100 100` viewBox for the polygons themselves (safe,
  since straight-edge shapes aren't visually harmed by non-uniform scaling)
  but renders the in-progress point markers as separate absolutely-positioned
  `<div>`s rather than SVG circles, specifically so they don't render as
  ellipses on non-square images.
- **Design direction**: a deliberate "drafting table" concept rather than
  default SaaS styling — Space Grotesk + IBM Plex type pairing, a
  blueprint-blue/amber palette, a faint grid texture, and colored left-edge
  bars on task cards that double as the same visual language as the
  annotation tool's shape-color swatches. Ties the two halves of the app
  together instead of treating them as unrelated screens.

## Challenges & how they were solved

- Making the drag-and-drop position persist correctly (not just visually
  move, but survive a page refresh) meant thinking through the reorder
  payload shape before writing the backend endpoint that consumes it.
