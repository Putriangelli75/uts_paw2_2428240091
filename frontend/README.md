# KebunKita frontend

React/Vite frontend for the Express API in the repository root.

## Run locally

1. Start the backend from the repository root with `npm run dev`. Configure
   `DB_URI` and a `JWT_SECRET` of at least 32 bytes in the root `.env`.
2. In `frontend/`, install dependencies with `npm install`.
3. Run `npm run dev` and open the URL printed by Vite (by default
   `http://localhost:5173`).

Vite proxies `/api/*` to `http://localhost:3000/*`, so the frontend does not
need a separately configured API URL or cross-origin credentials.

Register or log in to access the dashboard. The JWT is kept in local storage,
verified with `GET /auth/me` at startup, and sent as a Bearer token on
protected requests. Use the profile menu to end the session.

The UI follows the available API: bibit supports list, create, update and
delete; kebun supports list and create only. No edit/delete controls are shown
for kebun because the backend does not expose those operations.

## Checks

```bash
npm run lint
npm test
npm run build
```
