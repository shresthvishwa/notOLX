# notoLX

**Peer-to-peer campus marketplace for Thapar students, verified, with no outside clutter.** Students usually buy and sell textbooks, calculators, cycles, and hostel essentials across scattered WhatsApp groups and generic classifieds: unverified accounts waste time, search misses campus shorthand, and buyers have no way to broadcast what they need. **notoLX** puts verified `@thapar.edu` listings, real-time price negotiation, and an automated campus Wanted Board in one place.

- **Buyers** get tokenized Smart Search with campus synonym expansion, condition and price filters, 1-on-1 real-time chat with structured counter-offers and Thapar meetup spots (COS Canteen, Nava Nalanda Central Library, Hostel quads), peer ratings, and a **Campus Requests** board that emails them the moment a matching item is listed.
- **Sellers** get a **My Selling Space** dashboard to publish listings with client-side compressed multi-photo uploads, manage item status (`available`, `reserved`, `sold`), spot active student demand on the Wanted Board, negotiate offers in real time, and build campus trust through verified reviews.

- **Backend & Cloud:** Node.js + Express 5 (`server/index.js` with JSON store), Supabase (PostgreSQL, Google OAuth restricted to `thapar.edu`, Realtime subscriptions), Nodemailer (Gmail/SMTP + Ethereal dev previews), Vercel Serverless Functions (`api/`)
- **Frontend:** React 19, Vite 8, Lucide icons, `canvas-confetti`, bespoke Vintage Parchment & Maroon theme (`src/index.css`), and a client-side Smart Search & heuristic request-matching engine (`src/utils/smartSearch.js`)
- **API & Docs:** [API_REFERENCE.md](API_REFERENCE.md) · OpenAPI 3.0 specification in [`public/openapi.json`](public/openapi.json) (served at `/api/openapi.json` on Express)

## For evaluators

How the project addresses each engineering and product dimension, with artifacts you can inspect or run:

| Criterion | In one line |
|---|---|
| Conceptual strength | Solves a real campus pain point (`@thapar.edu`-only trust, dual-sided supply + Wanted Board demand matching, safe public campus meetup spots, and INR pricing) |
| Contractual completeness and consistency | REST endpoints documented in [`API_REFERENCE.md`](API_REFERENCE.md) and [`public/openapi.json`](public/openapi.json); PostgreSQL tables, foreign keys, and Realtime publications defined in [`supabase_schema.sql`](supabase_schema.sql) |
| Span and fitness of evaluation | Three-tier runtime parity (Supabase Realtime + Express REST + `localStorage` fallback), cross-tab storage sync, Nodemailer SMTP verification (`/api/test-email`), and `oxlint` static checks |
| SE principles | Centralized state and sync adapters in `AppContext`, isolated search/matching heuristics in `src/utils/smartSearch.js`, shared Nodemailer transport reused across Express, Vite dev middleware, and Vercel functions (DRY) |
| Revisited and redefined | 91 commits across Pre-MST and Post-MST iterations (Aug 18 – Dec 2, 2026), transitioning from a basic supply-only board to dual-sided matching with Gmail SMTP alerts and a Vintage Parchment redesign ([GIT_DIFF_SUMMARY.md](GIT_DIFF_SUMMARY.md)) |

## Try it in 5 minutes (no accounts or keys needed)

```bash
cp .env.example .env       # placeholder values run the app locally without Supabase or SMTP keys
npm install
npm run server             # terminal 1: Express backend on http://localhost:5000
npm run dev                # terminal 2: Vite frontend on http://localhost:5173
```

1. **Sign in as a student:** Click **Continue with Google (@thapar.edu)** on the landing page (or **Sign In** in the navbar) and enter any `@thapar.edu` email (e.g., `shresth.vishwakarma@thapar.edu`). Non-`@thapar.edu` domains are blocked.
2. **Post and manage a listing:** Click **Post a Listing** (or **Sell Item**), fill in title, category, condition, INR (`₹`) price, and campus pickup spot, upload photos from your device, then manage the item under **My Selling Space** (`Reserve`, `Mark Sold`, `Edit`, `Delete`).
3. **Smart Search & filter:** Search using campus shorthand—for example, `"bike"` matches `"cycle"`, `"calc"` matches `"Casio FX-991EX"`, and `"dsa"` matches `"Data Structures & Algorithms"`—and refine by category, condition, max price, or sort order.
4. **Negotiate and review:** Sign in with a second `@thapar.edu` email in another browser/incognito tab, open a listing, click **Chat with Seller**, send messages or open the **Offer** widget to propose a `₹` counter-offer and campus meetup spot, then mark **Sold** to submit a 5-star **Rate Trade** review.
5. **Campus Wanted Board & email alerts:** Open **Campus Requests** → **Post Request** (or click **Request on Campus** from an empty search), then list a matching item from another account. Without SMTP credentials, Nodemailer logs an Ethereal email preview URL in the dev terminal; with Gmail SMTP credentials in `.env`, real emails arrive in the requester's inbox.

## Features

| Feature | What it does | Where it lives |
|---|---|---|
| `auth` | `@thapar.edu` domain validation, Google OAuth (`hd: thapar.edu`) via Supabase, direct email sign-in fallback, account deletion | `GoogleSignInModal.jsx`, `AuthModal.jsx`, `src/lib/supabase.js`, `POST /api/auth/login` |
| `landing` | Vintage editorial landing page with pill navigation, distressed logo, and `@thapar.edu` sign-in modal | `LandingPage.jsx` |
| `marketplace` | Responsive product grid, trust pillars, category pills, condition/price/sort filter bar, product detail modal | `App.jsx`, `FilterBar.jsx`, `ProductCard.jsx`, `ProductDetailModal.jsx` |
| `smart-search` | Query tokenization, stop-word filtering, campus synonym expansion, and weighted relevance scoring | `src/utils/smartSearch.js` |
| `listings` | Create/edit listings with client-side `<canvas>` image compression (`maxDim: 1024`, JPEG `0.78`), status lifecycle (`available` / `reserved` / `sold`) | `CreateEditListingModal.jsx`, `GET/POST/PUT/DELETE /api/listings` |
| `my-selling-space` | Seller dashboard with live counts (Total, Available, Reserved, Sold), status tabs, quick reserve/sold/re-list/edit/delete controls | `MySellingItemsModal.jsx` |
| `chat` | Real-time 1-on-1 buyer ↔ seller messaging, structured price counter-offers + campus meetup spots, 400ms throttling, `client_msg_id` deduplication, 1s active polling | `ChatModal.jsx`, `GET/POST /api/conversations`, `POST /api/messages` |
| `reviews` | Mutual buyer/seller 1–5 star ratings, preset feedback tags, comments, and profile rating aggregation | `ReviewModal.jsx`, `POST /api/reviews` |
| `profile` | Verified student profile card, user listings tab, received feedback tab, logout, and permanent account deletion | `ProfileModal.jsx` |
| `item-requests` | Campus Wanted Board to browse, search, filter, post, fulfill (`Got It`), or delete wanted item requests | `CampusRequestsModal.jsx`, `CreateItemRequestModal.jsx`, `/api/item-requests` |
| `email-notifications` | Heuristic match scanner (on both request creation and listing creation) + branded HTML confirmation & match alert emails | `server/emailService.js`, `POST /api/notify-request-created`, `POST /api/notify-request-match`, `GET /api/test-email` |
| `api-docs` | Interactive/machine-readable REST API reference and OpenAPI 3.0 spec | `API_REFERENCE.md`, `public/openapi.json`, `GET /api/openapi.json` |
| `local-sandbox-mode` | Seamless offline/local operation via `localStorage` + cross-tab `storage` events and Express `server/db.json` when Supabase is not configured | `AppContext.jsx`, `server/index.js`, `server/db.json` |

## Documentation

| Type | Where |
|---|---|
| Overview, tutorial, setup, checks, deploy | this README |
| REST API reference (endpoints, payloads, responses) | [API_REFERENCE.md](API_REFERENCE.md) |
| OpenAPI 3.0 specification | [public/openapi.json](public/openapi.json) (and `GET /api/openapi.json`) |
| Supabase PostgreSQL schema & Realtime setup | [supabase_schema.sql](supabase_schema.sql) |
| Pre-MST & Post-MST commit logs and architecture summary | [GIT_DIFF_SUMMARY.md](GIT_DIFF_SUMMARY.md), [project.diff](project.diff) |
| Repository Git workflow rules | [AGENTS.md](AGENTS.md) |

## Repository layout

```
api/                Vercel Serverless Functions (item-requests, notify-request-created, notify-request-match)
public/             Static brand/background assets and openapi.json
server/             Express 5 API (index.js), Nodemailer service (emailService.js), JSON store (db.json)
src/
  components/       UI modules (Auth, Chat, Common, Landing, Marketplace, Product, Profile, Requests, Reviews)
  context/          AppContext.jsx (auth, listings, requests, chat, reviews, Supabase + Express + storage sync)
  data/             mockData.js (categories, TIET campus meetup spots)
  lib/              supabase.js (client setup, @thapar.edu check, Google OAuth helper)
  utils/            smartSearch.js (synonym expansion & relevance scoring)
supabase_schema.sql PostgreSQL tables, RLS policies, and Realtime publication script
vite.config.js      Vite config with local email/request dev middleware and /api proxy to port 5000
vercel.json         Vercel build and SPA rewrite configuration
```

## Setup

### Prerequisites
- Node.js 20+ and npm
- Optional: a [Supabase](https://supabase.com) project (for multi-device cloud DB, Realtime, and Google OAuth) and a Gmail App Password (for real inbox email delivery)

### Environment (one file)
```bash
cp .env.example .env      # root .env for Supabase (VITE_SUPABASE_*) and Nodemailer (SMTP_*)
```
Both the Vite frontend (`VITE_*`) and the email/Express layer (`SMTP_*`) read from this single root `.env`.

### Backend (Express + Email Service)
```bash
npm install
npm run server            # starts Express on http://localhost:5000
```
- Health check: `GET http://localhost:5000/api/health`
- Email service check: `GET http://localhost:5000/api/test-email`
- **Dev middleware parity:** When running `npm run dev`, [`vite.config.js`](vite.config.js) also intercepts `/api/notify-request-created`, `/api/notify-request-match`, `/api/test-email`, and `GET /api/item-requests` directly and proxies remaining `/api/*` requests to `http://localhost:5000`.
- **Sample/local mode:** Without Supabase credentials, listings, chats, reviews, and item requests sync through `server/db.json` (when the Express server is running) and browser `localStorage` across tabs.

### Frontend
```bash
npm run dev               # http://localhost:5173
```

## Checks

| Check | Command |
|---|---|
| Lint (Oxlint React + Oxc rules) | `npm run lint` |
| Production bundle build | `npm run build` |
| Preview production build | `npm run preview` |
| Backend health & SMTP verification | `curl http://localhost:5000/api/health` · `curl http://localhost:5000/api/test-email` |

> Note: There is currently no automated unit/E2E test runner configured in `package.json`; verification relies on `oxlint`, Vite production builds, and live API/SMTP checks.

## Deploying

1. **Database (Supabase):** Execute [`supabase_schema.sql`](supabase_schema.sql) in the Supabase SQL Editor to create `profiles`, `listings`, `conversations`, `messages`, `reviews`, and `item_requests` along with Realtime publications. In Supabase → Authentication → Providers, enable **Google** and add your deployed domain to Redirect URLs.
2. **Frontend & Email API (Vercel):** [`vercel.json`](vercel.json) runs `npm run build`, serves `dist/`, and rewrites non-`/api/` routes to `/index.html`, while [`api/`](api/notify-request-match.js) exposes the serverless notification endpoints.
3. **Environment variables (Vercel / host):**
   - Frontend/Supabase: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and optionally `VITE_API_URL` (if hosting `server/index.js` separately)
   - Email delivery: `SMTP_USER`, `SMTP_PASS` (16-character Google App Password; spaces are stripped automatically), `SMTP_HOST` (e.g. `smtp.gmail.com`), `SMTP_PORT` (`465`), `SMTP_SECURE` (`true`)
4. **Verify deployment:** Redeploy after setting environment variables and test `POST /api/notify-request-created` or `GET /api/test-email` (on Express) to confirm SMTP inbox delivery.

## Security notes

- **Institutional access control:** Authentication checks `@thapar.edu` in [`src/lib/supabase.js`](src/lib/supabase.js) (`isThaparEmail` + Google OAuth `hd: 'thapar.edu'`), [`AppContext.jsx`](src/context/AppContext.jsx) (`onAuthStateChange` auto-signs out non-`@thapar.edu` sessions), and `POST /api/auth/login` in [`server/index.js`](server/index.js).
- **Messaging safeguards:** Chat sends apply a `400ms` client-side rate-limit throttle and `client_msg_id` deduplication to prevent duplicate submissions.
- **Database & API hardening notice:** [`supabase_schema.sql`](supabase_schema.sql) currently defines permissive `USING (true)` / `WITH CHECK (true)` RLS policies and [`server/index.js`](server/index.js) does not verify session tokens or row ownership on `PUT`/`DELETE` routes—before opening a public production deployment, tighten Supabase RLS policies to `auth.uid()` and add JWT/session verification on Express mutation endpoints.
- **Secrets hygiene:** `.env` is gitignored via `.gitignore`; only commit `.env.example`.
