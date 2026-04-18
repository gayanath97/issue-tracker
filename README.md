# Issue Tracker

Full-stack issue tracker with **React + Vite + TypeScript**, **Express + TypeScript**, **MongoDB (Mongoose)**, **JWT authentication**, and **TanStack Query + Zustand** on the client.

## Features

- **Issues**: create, list (pagination), detail, update, delete; fields include title, description, status, priority, and severity.
- **Dashboard counts**: Open, In progress, Resolved, and Closed totals via a dedicated stats endpoint.
- **UX**: debounced title search, filters, sorting, badge styling, confirmation dialogs before marking **Resolved** / **Closed** or deleting.
- **Export**: download the current filter set as **JSON** or **CSV** (server caps export volume for safety).
- **Security**: bcrypt password hashing, password strength rules, JWT bearer auth, Helmet + rate limiting.

## Prerequisites

- Node.js 20+ (recommended)
- npm 10+
- MongoDB 7+ (local via Docker Compose or [MongoDB Atlas](https://www.mongodb.com/products/platform/atlas))

## Quick start (development)

1. **Start MongoDB** (local):

   ```bash
   docker compose up -d
   ```

2. **Configure the API** — copy the example env file and edit secrets:

   ```bash
   cp server/.env.example server/.env
   ```

   - `MONGODB_URI` — for Compose, `mongodb://localhost:27017/issue-tracker` works out of the box.
   - `JWT_SECRET` — use a long random string (do not commit real secrets).

3. **Install dependencies** (from repo root):

   ```bash
   npm install
   ```

4. **Run client + API together**:

   ```bash
   npm run dev
   ```

   - Client: `http://localhost:5173` (proxies `/api` → `http://localhost:4000`)
   - API: `http://localhost:4000/health`

5. **Register a user** from the UI, then start creating issues.

### Client environment

- [`client/.env.example`](client/.env.example) — in local dev you can leave `VITE_API_BASE_URL` empty to use the Vite dev proxy.
- For production builds talking to a separate API host, set `VITE_API_BASE_URL` to that origin (no trailing slash), e.g. `https://api.example.com`.

## Production build (single process demo)

From the repo root:

```bash
npm run build
```

Then run the API with static hosting enabled:

```bash
SERVE_CLIENT=1 npm run start -w server
```

Open `http://localhost:4000` — the Express app serves the Vite build and continues to expose `/api/*` routes. Set `CLIENT_ORIGIN` to the URL users type in the browser (for this mode, `http://localhost:4000`).

## API overview

Base path: `/api`

**OpenAPI / Swagger UI**: with the API running, open `http://localhost:4000/api-docs` (or `http://localhost:5173/api-docs` in dev via the Vite proxy). Raw spec: `GET /openapi.json`.

### Auth

- `POST /api/auth/register` — `{ email, password }`
- `POST /api/auth/login` — `{ email, password }`
- `GET /api/auth/me` — requires `Authorization: Bearer <token>`

### Issues (all require JWT)

- `GET /api/issues` — query: `page`, `pageSize`, `q` (title substring), `status`, `priority`, `severity`, `sort`
- `GET /api/issues/stats` — `{ open, inProgress, resolved, closed }`
- `GET /api/issues/export?format=json|csv&...filters` — attachment download (same filter keys as list, without pagination)
- `GET /api/issues/:id`
- `POST /api/issues`
- `PATCH /api/issues/:id`
- `DELETE /api/issues/:id`

## Scripts

| Command            | Description                                      |
| ------------------ | ------------------------------------------------ |
| `npm run dev`      | Run API + Vite dev servers with hot reload       |
| `npm run build`    | Build server (`dist/`) and client (`client/dist`) |
| `npm run start -w server` | Run compiled API (`node server/dist/index.js`) |
| `npm run lint -w client`  | ESLint for the React app                      |

## Deployment notes (optional / bonus)

Typical split deployment:

1. **Database**: MongoDB Atlas — whitelist API server egress IPs or use `0.0.0.0/0` for a small demo (understand the trade-off).
2. **API**: Render, Railway, Fly.io, or any Node host — set `MONGODB_URI`, `JWT_SECRET`, `PORT`, and `CLIENT_ORIGIN` to your **frontend URL** for CORS.
3. **Frontend**: Vercel or Netlify — set `VITE_API_BASE_URL` at build time to the public API origin.

If you use the single-process `SERVE_CLIENT=1` mode behind one public URL, set `CLIENT_ORIGIN` to that same URL and you can leave the client env base URL empty so the browser calls `/api` on the same host.

## Project structure

```text
client/          Vite + React + TS UI
server/          Express + Mongoose API
docker-compose.yml
README.md
```

## Manual test checklist

- Register + login + logout
- Create issue → appears in list with correct badges
- Search debounces (watch network tab while typing)
- Filters + pagination + stats update after mutations
- Detail page: edit, mark resolved/closed (confirm), delete (confirm)
- Export JSON/CSV downloads

## License

MIT — suitable for take-home submissions; adjust as needed for your employer.
