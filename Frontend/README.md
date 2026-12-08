# HimalYatra Frontend

Production-ready frontend for the **HimalYatra** tourism backend (Node.js + Express + MySQL).
Built from a complete analysis of the backend — every page, form, filter and map is wired to a
real API endpoint. **No fake data** (the only static data is a clearly-labelled sample
coordinate fallback on the Explore map when the backend has no coordinates yet).

## Stack

- React 18 + Vite 5
- React Router v6 (role-based route guards)
- Axios (JWT interceptor, error normalization)
- React Context API (auth + toasts)
- Leaflet + react-leaflet + OpenStreetMap
- `react-leaflet-cluster` (marker clustering) + `leaflet-rotatedmarker` (rotating navigation arrow)
- OSRM routing — **backend `/route` proxy first**, public OSRM fallback
- CSS design system, HimalYatra theme: primary blue `#0b6fa8` + accent green `#2ea44f`,
  white surfaces, prayer-flag & mountain motifs

## Quick start

```bash
npm install
npm run dev          # http://localhost:5173 (must stay on 5173 — backend CORS allows only this origin)
npm run build        # production build → dist/
npm run preview      # serve the production build
```

## Environment

| File | Purpose |
|---|---|
| `.env.development` | `VITE_API_URL=http://localhost:5000/api` |
| `.env.production` | `VITE_API_URL=https://your-domain.com/api` |

> ⚠️ This backend mounts routes at the **root** (no `/api` prefix). The axios client
> (`src/api/client.js`) normalizes a trailing `/api` away automatically, so the standard
> `…/api` convention works out of the box. Never hardcode URLs in components — use
> `import.meta.env.VITE_API_URL`.

Other env vars: `VITE_OSRM_API_URL` (routing fallback, default public OSRM), `VITE_MAP_TILE_URL`, `VITE_MAP_ATTRIBUTION`.

## Folder structure

```
src/
├── api/            axios client (JWT attach, 401 handling, envelope unwrap)
├── assets/         styles (tokens, ui atoms, user, admin, auth, map) + icons/maps (PNG map icons)
├── components/     UI atoms + domain components (EntityCard, ImageUpload, ReviewSection…)
├── context/        AuthContext, ToastContext
├── hooks/          useDebounce, useApi, useMutation, usePage
├── layouts/        UserLayout, AdminLayout, AuthLayout
├── maps/           MapView, MarkerLayer (clusters + PNG icons), MapPopups (card popups),
│                   NavigatorMarker (live navigation), UserLocationMarker (default zoom to you),
│                   mapIcons, geo (distance/bearing), useLiveLocation, useFollowUser, TripRouteMap
├── pages/
│   ├── admin/      Dashboard, Hotels, Places, BusStops, Users, Reviews, Trips, Settings
│   ├── user/       Home, Hotels, HotelDetail, Places, PlaceDetail, BusStops, Map, Search,
│   │               Plans, PlanBuilder, TripDetail, TripAddItems, Profile
│   └── auth/       Login, Register, ForgotPassword (email OTP flow)
├── routes/         AppRoutes + guards (RequireAuth / RequireAdmin / RedirectIfAuthed)
├── services/       one module per resource — every backend endpoint covered
└── utils/          constants (cities/categories, hero slides), formatters, storage, validators
```

## Map features (from the uploaded maps.zip, applied)

- **Inbuilt PNG icons** — hotel / place / bus-stop pins + the navigator arrow
  (`src/assets/icons/maps/*.png`), with anchors so pins sit on their coordinates.
- **Card popups** — image + name + address + rating for places; + **View Details** for
  hotels; bus icon + name + phone for bus stops; every card has a **Navigate** button.
- **Marker clustering** — visible branded cluster counter (the original ClusterIcon
  rendered an empty div; replaced).
- **Live navigation** — Navigate on a popup → rotating arrow at your live location,
  distance + status panel (travelling / nearby <1 km / arrived <0.2 km), map follows you,
  ✕ to stop.
- **User location + default zoom** — your live position is shown with the navigator arrow
  PNG and an accuracy halo; on first fix the map **flies to you and zooms to level 14**
  (📍 button re-centers anytime).
- **Sample fallback** — when the backend has no entities with coordinates, the Explore map
  shows the labelled Kathmandu sample data from `src/maps/data/sampleData.js` with a notice.

## Auth & roles

- JWT stored in localStorage (`himalyatra_token`, `himalyatra_user`); axios attaches it automatically.
- `USER` role → user panel; `ADMIN` role → `/admin` console.
- **Admin accounts must be seeded in the database** — the register API always creates `user`:
  ```sql
  UPDATE users SET role='admin' WHERE email='your-admin@email.com';
  ```
- Password reset is a real 3-step flow: `forgetPassword` (email OTP) → `verify_otp` → `setNewPassword`.

## Backend quirks handled in the client (see docs/)

- Places & bus-stop list endpoints return **raw arrays** (v1) or `{ places }`/`{ busStops }`
  (v2) — services unwrap both shapes defensively.
- `bus_stop` columns are misspelled (`adderss`, `contact_no`) — normalized to `address`/`contact`.
- Admin auth checks the JWT `roles` field (`roles:'admin'`).
- v1 review reads required a JWT; v2 makes them public (guest visitors can read reviews,
  writing still needs login).
- v1 lists returned no totals → v2 returns real `total`; pagination uses it when present,
  otherwise `hasMore = rows.length === limit`.

## Backend versions & missing-API status

This frontend targets **backend v2** (`../backend-updated`) which resolves every gap of the
original v1 backend (see `../docs/MISSING_APIS_REPORT.md`): OSRM proxy, admin trips/users/
reviews/settings APIs, combined filters, sorting, and real `total` on lists. It stays
backward compatible with v1.

| Area | v1 backend | v2 backend (recommended) |
|---|---|---|
| Routing | public OSRM fallback only | backend `GET /route` first, public OSRM fallback |
| Admin trips | empty-state page | full list/view/delete |
| Admin users | read-only | full CRUD |
| Admin reviews | read-only | list + moderation delete |
| Settings | read-only env page | real key/value editor (needs `database_changes.sql`) |

To upgrade your backend: replace the old folder with `../backend-updated`, run
`npm install`, then run `database_changes.sql` (creates the `settings` table + indexes).

Full details: `../docs/API_DOCUMENTATION.md`, `../docs/DATABASE_SCHEMA.md`, `../docs/MISSING_APIS_REPORT.md`.
