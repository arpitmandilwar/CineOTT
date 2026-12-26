# CineOTT

A personal movie and web-series review website. One owner writes all reviews and ratings.
Visitors need no account; their watchlist is stored in their own browser.

## Stack
React, Vite, Tailwind CSS, Node.js, Express, MongoDB Atlas (Mongoose).

## Features
- Catalogue, search, filters, sorting, related titles, watchlist
- CineOTT Rating out of 5: equal-weight average of seven category ratings, one decimal
- Web series: one review per season; the overall rating averages the published seasons
- Single-owner admin: titles, reviews, drafts, publishing
- SEO meta tags, sitemap and robots.txt

## Run locally
Needs Node.js 20.19 or newer and a MongoDB Atlas database.

```bash
cd backend
npm install
cp .env.example .env      # Windows: copy .env.example .env
npm run hash              # prints ADMIN_PASSWORD_HASH for .env
npm run dev

# second terminal
cd frontend
npm install
npm run dev
```
Open http://localhost:5173. Admin login: http://localhost:5173/admin/login

## Environment variables
Backend (`backend/.env`, or the Render dashboard):

| Name | Purpose |
|---|---|
| `NODE_ENV` | `production` on the server |
| `MONGODB_URI` | Atlas connection string |
| `ADMIN_EMAIL` | Owner's login email |
| `ADMIN_PASSWORD_HASH` | From `npm run hash` |
| `JWT_SECRET` | 32 or more random characters |
| `SESSION_MINUTES` | Login length, default 120 |
| `SITE_URL` | Public website address, no trailing slash. Required in production |
| `TRUST_PROXY_HOPS` | Optional, default 1 (see "After deploying") |

Frontend: `VITE_CONTACT_EMAIL` (optional, public). Never put secrets in frontend variables.

## Ratings saved on the old 10-point scale
They display correctly without any change. To convert the stored values:
```bash
cd backend
node scripts/convertRatings.js          # preview only
node scripts/convertRatings.js --apply  # backs up to backend/backups, then converts
```

## Production build
```bash
cd frontend
npm install
npm run build     # output: frontend/dist
```

## Deploy on Render
In MongoDB Atlas > Network Access, allow the outbound IP ranges Render shows for the backend service.

**Backend: Web Service**
- Root directory: `backend`
- Runtime: Node (not Docker: the backend also reads a file in `frontend/src`)
- Build command: `npm install`
- Start command: `npm start`
- Health check path: `/api/health`
- Variables: the backend table above, plus `NODE_VERSION=22`

**Frontend: Static Site**
- Root directory: `frontend`
- Build command: `npm install && npm run build`
- Publish directory: `dist`
- Variables: `NODE_VERSION=22`, optional `VITE_CONTACT_EMAIL`

**Static site rewrite rules, in this order** (replace BACKEND with the backend address):

| Source | Destination | Action |
|---|---|---|
| `/api/*` | `https://BACKEND.onrender.com/api/*` | Rewrite |
| `/sitemap.xml` | `https://BACKEND.onrender.com/sitemap.xml` | Rewrite |
| `/robots.txt` | `https://BACKEND.onrender.com/robots.txt` | Rewrite |
| `/*` | `/index.html` | Rewrite |

The browser only talks to the static site, so no CORS settings are needed and the
admin cookie stays `HttpOnly`, `Secure`, `SameSite=Strict`.

Optional, in the static site's Headers tab, path `/*`: `X-Frame-Options: DENY`
and `X-Content-Type-Options: nosniff`.

### After deploying
- Log in as admin, save a draft, log out.
- Login limiter check: enter a wrong password 5 times using mobile data, then log in
  from another network. If that is blocked too, set `TRUST_PROXY_HOPS=2` and retest.
- A free backend sleeps after 15 minutes without traffic; the next visit waits about a minute.
- With a separate static site, link previews of title pages show the general site
  details, not the title's poster.

## Before pushing
```bash
node scripts/check-repo.mjs
```