# NextGen Cinema (CLAUDE.md)

Cinema ticket booking for three cinemas in Nepal: seats, snacks, payment, and an emailed ticket with a QR code. Roles: `user`, `admin` (runs one cinema), `superadmin` (bootstrapped from env).

---

## Global Stack & Workspace Layout

- _Monorepo:_ Turborepo + npm workspaces
- _Backend:_ Hono (/apps/api), dev port **8700**. OpenAPI via @hono/zod-openapi, Scalar docs at `/docs`
- _Frontend:_ Next.js 16 App Router, Turbopack, React Compiler (/apps/web), dev port **3700**
- _Shared package:_ /packages/shared (`@repo/shared`): enums, money, Nepal time, seat and price rules, form Zod schemas
- _Local database:_ /packages/local-db runs a real Postgres on port **55433** (embedded-postgres). `npm run dev` starts it only when `DATABASE_URL` points at this computer
- _Database:_ Neon (US East) through `apps/api/.env`. PostgreSQL + Drizzle with `pg`, one trip per query (casing `snake_case`). App tables use `timestamp({ mode: 'string' })`, Better-Auth tables use Date mode
- _Auth:_ Better-Auth, email/password + Google when `GOOGLE_CLIENT_ID/SECRET` are set
- _Payments:_ Stripe Connect with Accounts v2 and direct charges (test keys only): Checkout on the cinema's own account + webhook + confirm on return. Without `STRIPE_SECRET_KEY` a demo card runs the same fulfilment (`ALLOW_DEMO_PAYMENTS`)
- _Mail:_ react-email through SMTP (Brevo), or Resend, or saved to `apps/api/outbox`. Sample accounts (`@nextgencinema.app`) are never really emailed
- _Storage:_ Cloudflare R2 or Vercel Blob when connected, otherwise the `uploads` table in the database. Never the disk: Vercel has none, and several computers share the database. Image columns use `db/image-url.ts`, which stores our own pictures without a host and adds `API_URL` on read
- _Pictures on the web:_ always `components/ui/photo.tsx`, never `next/image` directly. It shows a fallback when a picture is missing
- _Cache:_ `middlewares/public-cache.ts` keeps public reads (Vercel's CDN live, memory locally) and clears them after a staff write. A new public GET belongs in its list; anything that depends on who is asking must never be. Public pages are ISR (`revalidate = 60`), so nothing in them may depend on today's date before the browser has it (`use-booking-days.ts`)
- _UI:_ Tailwind CSS v4 + @base-ui/react wrappers in `components/ui`, vaul, motion
- _State (web):_ TanStack Query for server state, nuqs for URL state
- _Design:_ read `DESIGN.md` before changing any screen
- _Deployment:_ not deployed. `vercel.web.json` and `vercel.api.json` are ready

---

## Repo Layout

`apps/api/src/{config,db,documents,emails,features,lib,middlewares}`, `apps/web/src/{app,components,features,hooks,lib,providers,types}`, `packages/shared/src/{lib,schemas}`.

Web route groups:

- `app/(site)`: `/` (film banner, quick book, now showing), `/movies`, `/movies/[slug]`, `/cinemas`, `/cinemas/[slug]`, `/snacks`
- `app/(site)/(account)` (signed in): `/tickets`, `/tickets/[id]`, `/tickets/[id]/snacks`, `/account`, `/notifications`
- `app/(auth)`: `/login`, `/signup`
- `app/(hall)`: `/book/[showtimeId]` (dark hall: seats and optional snacks, each with a Pay button), `/pay/[paymentId]`
- `app/admin`: sales, `showtimes`, `door`, `bookings`, `payouts`, `movies`, `screens`, `snacks`
- `app/admin/(super)`: `cinemas`, `people`, `promos`, `settings`

---

## Backend Feature Pattern

Every feature in `apps/api/src/features/<feature>/` has exactly 6 files: `.types.ts`, `.routes.ts`, `.handlers.ts`, `.service.ts`, `.repository.ts`, `index.ts`. Only repositories import `db`. Errors are thrown as `HTTPException`. Role checks use `requireUser` / `requireRole`, and `assertCinemaAccess` keeps an admin inside their own cinema.

| Feature          | Endpoints under `/api/<name>`                                                                                                                                                                                   |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| platform         | `GET /config`, `GET /home`                                                                                                                                                                                      |
| users            | `GET/PATCH /me`; super: `GET /`, `POST /admins`, `PATCH /{id}/access`, `PATCH /{id}/ban`                                                                                                                        |
| movies           | `GET /`, `GET /slug/{slug}`; admin: `GET /manage`, `POST /`, `PUT/DELETE /{id}`                                                                                                                                 |
| cinemas          | `GET /`, `GET /slug/{slug}`; admin: `GET /manage`, `PUT /{id}`, `POST /{id}/screens`, `PUT/DELETE /screens/{screenId}`; super: `POST /`                                                                         |
| showtimes        | `GET /`, `GET /{id}/seats`; admin: `GET /manage`, `POST /`, `PATCH/DELETE /{id}`                                                                                                                                |
| snacks           | `GET /`; admin: `POST /`, `PUT/DELETE /{id}`                                                                                                                                                                    |
| bookings         | `POST /quote`, `POST /`, `GET /mine`, `GET /{id}`, `DELETE /{id}/hold`, `POST /{id}/snacks`, `/{id}/cancel`, `/{id}/email`, `GET /{id}/ticket.pdf`; admin: `GET /manage`, `POST /check-in`, `POST /{id}/refund` |
| checkout         | `GET /{id}`, `POST /{id}/start`, `/{id}/demo`, `/{id}/confirm`, `POST /webhook`                                                                                                                                 |
| payouts          | admin: `GET /?cinemaId`, `POST /connect`                                                                                                                                                                        |
| promos, settings | super only, except `GET /settings`                                                                                                                                                                              |
| reviews          | `GET/PUT /movie/{movieId}`, `DELETE /{id}`                                                                                                                                                                      |
| notifications    | `GET /`, `POST /read`                                                                                                                                                                                           |
| reports          | admin: `GET /?days&cinemaId`                                                                                                                                                                                    |
| uploads          | admin: `POST /presign`, `POST /local`, public: `GET /image/:name`                                                                                                                                               |

### Business rules

- Prices are integer cents (USD), always worked out on the server. The web shows the result of `/bookings/quote`.
- Seat price = base price × class: standard 1, premium 1.2, recliner 1.5. At most 8 seats in a booking.
- Paying starts with a hold: 10 minutes, or 31 with Stripe (its shortest checkout). Expired holds are released on the next read (`releaseExpiredHolds` checks first and only writes when one has run out). The unique index `booking_seats_one_holder` makes it impossible to sell a seat twice.
- A customer's own unpaid seats are not shown to them as taken, and a new order for the same show replaces the old hold.
- `fulfil` in `checkout.service.ts` is safe to run twice. A payment that arrives after the seats are gone is refunded.
- A cinema can only sell when `cinemas.stripeCardPayments` is `active`, read from Stripe by `refreshAccount`. The booking fee is sent as `application_fee_amount`. Refunds give the same share of it back.
- `settle` checks the Stripe account and the amount, because a cinema can create payments of its own in Stripe. Every webhook event id is stored in `stripe_events` and handled once.
- All Stripe calls go through `callStripe`. Never use live keys, v1 account types, the Charges API or `on_behalf_of`, and never take an account id from the browser.
- The PDF ticket (`src/documents/ticket-pdf.tsx`) is attached to the ticket email and can be downloaded by its owner. If it cannot be made, the email still goes out.
- Trending snacks are the three most ordered in the last 30 days.
- Fee and tax are percentages in settings. Snacks added later have tax but no fee.
- Refund on cancelling: all before `freeCancelHours`, part before `partialCancelHours`, then nothing. Staff refunds are always full.
- Two points for each dollar. Refunds take the points back.
- The QR code holds a random ticket token. The door also accepts the `NG-XXXXXX` code. A ticket works once, on its own day.
- All times are Nepal time (UTC+5:45). Use the helpers in `packages/shared/src/lib/time.ts`.
- The super admin account cannot use Google sign-in. A suspended account cannot sign in.

---

## Frontend Feature Pattern

`apps/web/src/features/<feature>/{components,hooks}`. Query hooks are built with `entityQuery` (`lib/query-entity.ts`) and export `<entity>Key`, `use<Entity>`, `fetch<Entity>`, `get<Entity>State`, `update<Entity>State`, `prefetch<Entity>`, `invalidate<Entity>`. Mutations toast on success and error. Deletes, refunds and cancellations go through `confirmAction()`.

Dialog handles live in `lib/dialog-handlers.ts`. Customer dialogs are mounted in `components/global-dialogs.tsx`, staff dialogs in `features/admin/components/admin-dialogs.tsx`.

The order being made is in `features/bookings/hooks/use-order-draft.ts`: seats and step in the URL, snacks and promo code in sessionStorage.

---

## Type Flow

`apps/api/src/index.ts` re-exports every `*.types.ts`, and `apps/web/src/types/index.d.ts` aliases them in the `Types` namespace. Never hand-write API response shapes in the web app. The web reads `apps/api/dist/index.d.ts`, so run `npm run typecheck` (it builds the API first) after changing API types. Rebuild shared after editing it: `npm run build -w @repo/shared`.

---

## Guardrails

- No TODO or stubs, no redundant comments, `any` is forbidden.
- The API reads env only through `src/config/env.config.ts`.
- Aggregate counts are cast `::int` in SQL.
- `db:seed` wipes a local database. A remote one is only filled while it has no accounts and no films. Never weaken that check in `apps/api/src/db/seed/index.ts`.
- Test against a local database (`DATABASE_URL` in the shell wins over `.env`), not against Neon.

---

## Website design skills (required for all website and UI work)

Ronit wants these guides used whenever a page is built or restyled. They are in `.claude/skills/`: `impeccable` (always read `reference/craft-floor.md`), `design-taste-frontend` with `taste-copywriting`, `awesome-design-md`, `scrolltide-ai-studio`. Ronit's request and this file come first, then `DESIGN.md`, then the skills. `impeccable/scripts/impeccable` downloads a program on first run: ask Ronit before running it.
