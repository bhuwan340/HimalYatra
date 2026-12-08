# HimalYatra Backend (v2)

Node.js + Express + MySQL REST API for the HimalYatra tourism platform — hotels,
tourist places, bus stops, travel plans (trips), reviews, JWT auth with roles
(USER / ADMIN), Cloudinary image upload, email OTP password reset, and an OSRM
routing proxy.

> v2 resolves every gap reported for the v1 backend: admin dashboard / trips /
> users / reviews / settings APIs, combined filters, sorting, real pagination
> totals, public review reads, configurable CORS and the `/route` OSRM proxy.

---

## Tech stack

| Layer | Technology |
|---|---|
| Runtime | Node.js ≥ 18 (uses built-in `fetch` for the OSRM proxy) |
| Framework | Express 5 (`express@^5`) |
| Database | MySQL 8+ / MariaDB 10+ via `mysql2` (pool) |
| Auth | `jsonwebtoken` (7-day tokens), `bcrypt` password hashing |
| Uploads | `multer` + Cloudinary (`cloudinary` v2 SDK) |
| Email | `nodemailer` (Gmail SMTP app password) — OTP password reset |
| Other | `cors`, `dotenv`, `resend`, `bcryptjs` |

## Folder structure

```
Backend/
├── server.js                 # entry point — mounts all routers, configurable CORS
├── .env                      # all configuration (never commit real secrets)
├── database_changes.sql      # v2: settings table + indexes + seed (run once)
├── Routes/                   # adminRotes, userRoutes, getHotelRoutes, getPalceRoutes,
│                             # getBusRoutes, tripRoutes, reviewRoutes, osrmRoutes
├── controller/               # hotelCon, placeCon, busStopCon, tripCon, reviewCon,
│                             # user, adminCon, settingsCon
├── repository/               # per-resource data access (optionally transactional)
├── sql/                      # SQL statement constants + dynamic filter builders
├── middleware/               # auth (verifyToken, isAdmin, verifyTokenOptional)
├── services/                 # response helpers, Cloudinary, email
├── config/                   # mysql pool, multer, cloudinary, mailSMTP
```

---

## 1. Requirements

- Node.js ≥ 18 (tested on Node 20)
- MySQL 8+ / MariaDB 10+
- A Cloudinary account (image uploads)
- A Gmail account with an **App Password** (OTP email) — or any SMTP account

## 2. Installation

```bash
# 1) Clone / extract the project, then install dependencies
npm install

# 2) Create the database and run the schema changes
mysql -u <user> -p < "HimalYatra.sql"        


## 3. Environment variables (`.env`)

##set env veriables

> ⚠️ The frontend dev server **must run on http://localhost:5173** (the default
> `CORS_ORIGINS`). Add more origins (e.g. `https://your-domain.com`) if needed.

## 4. Run

```bash
node server.js
# or
npm start
```

Server starts on `http://localhost:5000`. On boot it prints the connected
database name.

> There is no `npm start` script in package.json by default — `node server.js`
> is the canonical command (add `"start": "node server.js"` if you prefer).

## 5. First admin account

The register endpoint **always creates `user` accounts** — seed your admin
directly in the database:

```sql
-- Promote an existing user:
UPDATE users SET role = 'admin' WHERE email = 'admin@himalyatra.com';

-- Or insert a new admin (bcrypt-hash the password first with any bcrypt tool):
INSERT INTO users (name, country, email, password, role) VALUES
('Admin', 'Nepal', 'admin@himalyatra.com', '<BCRYPT_HASH>', 'admin');
```

The admin middleware checks the JWT payload field `roles` — it must be `"admin"`.

## 6. API overview

Base URL: `http://localhost:5000` (no `/api` prefix). Every response uses the
envelope `{ success, message, data }`.

| Module | Prefix | Auth | Description |
|---|---|---|---|
| Hotels | `/Hotels` | public | list/search/by-city/by-category/by-price + combined filters, sorting, `total` |
| Places | `/Places` | public | same capabilities (table is `place`) |
| Bus stops | `/BusStops` | public | list/search/by-city + filters, sorting, `total` |
| Routing | `/route` | public | OSRM proxy: `GET /route?stops=lat,lng;lat,lng&profile=driving` |
| Auth | `/user` | mixed | register, login, logout, forgot-password OTP flow, profile, dashboard |
| Trips | `/trips` | JWT | create/list/get/update/delete + add/remove hotels, places, bus stops |
| Reviews | `/reviews` | reads public, writes JWT | hotel & place reviews, my reviews, edit/delete own |
| Admin | `/admin` | JWT + `roles:'admin'` | dashboard, hotels, places, bus stops, trips, users CRUD, reviews moderation, settings |


## 7. Database

Tables (14 + `settings`): `users`, `otp`, `hotels`, `hotel_images`, `place`,
`place_images`, `bus_stop`, `destination`, `trips`, `trip_hotels`, `trip_places`,
`trip_bus_stops`, `hotel_reviews`, `place_reviews`, `settings`.
