# Crowd Management System

React + Tailwind frontend for live and historical crowd analytics: secure login, an Overview dashboard (live occupancy, today's footfall, average dwell time, occupancy and demographics timelines) and a paginated Crowd Entries table. Real-time updates arrive over Socket.IO.

## Tech stack

React 18, Vite 5, Tailwind CSS 3, React Router 6, TanStack React Query 5, Axios, Socket.IO Client, Framer Motion, Recharts, Lucide React, React Hot Toast.

## Folder structure

```
src/
  components/{common,layout,dashboard,entries}   reusable UI
  pages/            Login, Overview, CrowdEntries
  layouts/          DashboardLayout (sidebar + header + page transition)
  routes/           AppRoutes (lazy routes), ProtectedRoute
  services/         apiClient, authService, dashboardService, entriesService, socketService, contract
  hooks/            useAuth, useDashboard, useEntries, useSocket
  context/          AuthContext, SocketContext
  utils/            constants, formatters, motion variants
```

## UI notes

- Layout follows the Kloudspot reference: teal sidebar (collapsible on tablet, drawer on mobile), compact header with site selector, **date filter** (Today by default; picking another day re-requests analytics for that calendar day in the site's timezone, still as epoch-ms `fromUtc`/`toUtc`), KPI cards, occupancy chart with a LIVE marker (today + socket connected), demographics donut (share computed from the backend series) and analysis chart.
- Crowd Entries shows avatars only when the API returns an image URL; otherwise initials. Dwell cells are `HH:MM`; the KPI is `MMmin SSsec`.
- The logo is a placeholder: replace `src/components/layout/Logo.jsx` with the official asset.
- Recharts' built-in draw animation is off; charts fade in with Framer Motion (respects reduced motion).

## Setup

```bash
npm install
cp .env.example .env      # then fill in values
npm run dev               # http://localhost:5173
npm run lint
npm run build
npm run preview
```

## Environment

| Variable            | Purpose                                                                                                                                                                                         |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `VITE_API_BASE_URL` | REST host (`https://hiring-dev.internal.kloudspot.com`)                                                                                                                                         |
| `VITE_SOCKET_URL`   | Socket.IO server URL. **Not in the assignment** - get it from the backend team / Swagger / Figma comments. If empty, the app runs without live updates and the header shows "Live updates off". |

## API endpoints

| Purpose                           | Endpoint                                |
| --------------------------------- | --------------------------------------- |
| Login                             | `POST /api/auth/login`                  |
| Sites (fetched right after login) | `GET /api/sites`, `GET /api/sites/{id}` |
| Today's footfall                  | `POST /api/analytics/footfall`          |
| Average dwell time                | `POST /api/analytics/dwell`             |
| Occupancy timeline                | `POST /api/analytics/occupancy`         |
| Demographics timeline             | `POST /api/analytics/demographics`      |
| Entries (server-side paginated)   | `POST /api/analytics/entry-exit`        |

- The site id always comes from `GET /api/sites` (first site by default; a selector appears in the header if several are returned). Nothing is hardcoded.
- Analytics are read-only aggregates of historical simulator data. They never emit live events; live data comes only from Socket.IO.
- `fromUtc` / `toUtc` are **epoch milliseconds**, produced only by `src/utils/dates.js` ("today so far" in the site's timezone; seconds are rejected by an assertion).
- Each analytics endpoint has its own payload builder in `src/services/contract.js`, so schemas can differ.
- Every failed request produces an error with HTTP status, backend message, method + endpoint and the request **field names** (never values, credentials or tokens), shown in the UI under the error message.

### Verifying against staging

```bash
CMS_USER='<login id>' CMS_PASS='<password>' npm run verify:api
```

This logs in, loads sites, and calls all five analytics endpoints with the same builders and parsers the app uses. It prints PASS/FAIL, HTTP status and response key names only. A `PARSER MISMATCH` line means the response keys differ from what `contract.js` expects.

### Remaining backend dependencies (CONFIRM in `src/services/contract.js`)

The Swagger UI page could not be read as a spec when this update was made, so these are still unverified: exact request schema per analytics endpoint, response keys for occupancy/demographics/dwell/entries, pagination field names and base, dwell unit (`DWELL_UNIT`), login token field, socket event payloads and whether `live_occupancy` carries a `siteId`, and how the socket authenticates.

## Socket.IO

- `socketService.js` keeps a single connection (singleton) with automatic reconnection; `SocketContext` connects only while signed in and removes every listener on cleanup.
- `live_occupancy` updates the Live Occupancy KPI instantly and appends a point to the occupancy chart.
- `alert` shows a toast: entry vs exit icon/title, severity colour.
- The header badge shows Live / Connecting / Offline / Live updates off.

## Authentication

The token returned by login is kept in `sessionStorage` (cleared when the tab closes), attached to every request by the Axios interceptor, and never logged. Any 401 on a protected call clears the session and redirects to `/login`. All routes except `/login` are wrapped in `ProtectedRoute`.

## Deployment

`npm run build` outputs static files in `dist/`. Deploy to Netlify, Vercel, Render, Firebase Hosting, etc. Because this is a single-page app, add a rewrite of all paths to `/index.html` (Netlify: `/* /index.html 200`; Vercel: a rewrite to `/index.html`). Set the env variables in the host's dashboard. If the browser blocks calls because of CORS, the backend must allow your deployed origin.


## UI reference notes (pixel-matched design)
- Font: IBM Plex Sans (bundled via `@fontsource/ibm-plex-sans`, no external request).
- Sidebar gradient, header (site selector, bell, user avatar), date filter, table column widths, row height and pagination were measured from the reference screenshot.
- **Bell**: the red dot appears when an `alert` Socket.IO event arrives; clicking it clears it.
- **User avatar**: taken from the login JWT claims (`picture`, or initials from `name`/`email`) when present; otherwise a generic icon.
- **Visitor avatars**: shown only when the entry-exit API returns an image URL (keys tried: `avatar`, `avatarUrl`, `photo`, `photoUrl`, `imageUrl`, `image`, `profileImage`, `picture`, `profilePic`); otherwise initials.
- **Rows per page**: `VITE_ENTRIES_PAGE_SIZE` (default 11, as in the reference).
- The English/Arabic pill in the header is visual only (no translations exist). Remove `LanguagePill` in `src/components/layout/Header.jsx` to drop it.
- The Crowd Entries page heading reads "Overview" to match the reference; change it in `src/pages/CrowdEntries.jsx`.
