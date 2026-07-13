# Garage App - Backend

REST API for the Garage App platform, built with Node.js, Express, and Mongoose (MongoDB).

Implements a layered architecture (`domain`, `application`, `infrastructure`) migrated from the original Next.js full-stack app, now served as an independent Express API.

## Requirements

- Node.js 20+
- A running MongoDB instance
- A Google Maps API key with Geocoding enabled

## Setup

```bash
npm install
cp .env.example .env
# fill in MONGODB_URI, GOOGLE_MAPS_API_KEY, JWT_SECRET, CORS_ORIGIN
npm run dev
```

The API listens on `http://localhost:4000` by default (`PORT` env var).

## Scripts

```bash
npm run dev     # start with hot reload (tsx watch)
npm run build   # compile TypeScript to dist/
npm run start   # run compiled server (dist/server.js)
npm run lint    # run ESLint
npm test        # run Jest tests
```

## Project structure

- `src/domain`: entities and repository interfaces.
- `src/application`: DTOs and use cases (business logic).
- `src/infrastructure`: Mongoose models/repositories, DB connection, security helpers (hash, JWT, sanitize).
- `src/routes`: Express routers, one per resource.
- `src/middleware/requireAuth.ts`: Bearer token auth middleware.
- `src/app.ts` / `src/server.ts`: Express app wiring and process entry point.

## API Reference

### `GET /api/health`
Checks MongoDB connectivity.

### `POST /api/maps`
Resolves an address using Google Geocoding. Body: `{ "address": "..." }`.

### `POST /api/auth/register`
Registers a business owner (user + business). See `src/routes/auth.ts` for the full payload shape.

### `POST /api/auth/login`
Body: `{ "email": "...", "password": "..." }`. Returns `{ user, token }`.

### `GET /api/business/locations`
Public list of registered businesses (for the map view).

### `GET /api/business/me`
Requires `Authorization: Bearer <token>`. Returns the authenticated user's business.

### `GET /api/profile/me` / `PATCH /api/profile/me`
Requires `Authorization: Bearer <token>`. Read/update the authenticated user's profile and business.

### `GET /api/appointments` / `POST /api/appointments`
Requires `Authorization: Bearer <token>`. List/create appointments for the authenticated business.

## Notes

- Passwords are hashed with bcrypt before persistence.
- Input is validated with Zod in each route.
- CORS origin is configurable via `CORS_ORIGIN` (comma-separated list), set it to your frontend's URL.
