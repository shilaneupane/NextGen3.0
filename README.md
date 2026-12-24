# NextGen Cinema

Online cinema booking: see what is on, choose seats and see the screen from them, add snacks, pay, and get a ticket with a QR code by email. Cinema admins run showtimes, screens, bookings and the door. The super admin runs everything.

## Start

```bash
npm install
npm run setup   # first time only: makes the database and fills it with sample films
npm run dev
```

Open http://localhost:3700. The API runs on http://localhost:8700, with its docs at `/docs`.

The app uses the Neon database set as `DATABASE_URL` in `apps/api/.env`. `npm run setup` fills it only while it is empty, and never deletes anything in it.

To work without the internet, change `DATABASE_URL` to the local address in the same file. A Postgres database then runs from inside the project, in `packages/local-db/data`. On that one, `npm run setup` deletes everything and starts again.

The two settings files are already on this computer. On a new one, copy them first:

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
```

## Sign in

| Who                   | Email                                      | Password                   |
| --------------------- | ------------------------------------------ | -------------------------- |
| Super admin           | from `SUPERADMIN_EMAIL` in `apps/api/.env` | from `SUPERADMIN_PASSWORD` |
| Admin, City Center    | `admin.bharatpur@nextgencinema.app`        | `Cinema@2026`              |
| Admin, Luxe Riverside | `admin.riverside@nextgencinema.app`        | `Cinema@2026`              |
| Customer              | `aarav@nextgencinema.app`                  | `Cinema@2026`              |

Sample promo codes: `NEXTGEN20`, `IMAX15`, `SNACK10`.

## Connect the real services

Everything works without these. Put the values in `apps/api/.env` and restart. The super admin's Settings page shows what is connected.

**Google login.** Already connected on this computer. While the Google app is in testing, only the test users you list there can sign in. For a new one: in Google Cloud Console make an OAuth client of type "Web application". Add the redirect address `http://localhost:8700/api/auth/callback/google`. Fill in `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`. The Google button then appears.

**Email.** Tickets are sent by themselves after every payment, through any SMTP service. This computer uses Brevo (free, 300 emails a day). Fill in `SMTP_USER` (the login on Brevo's SMTP page), `SMTP_PASS` (the SMTP key) and `MAIL_FROM` (a sender verified in Brevo). Without them, and for the sample accounts, each email is saved in `apps/api/outbox`. With your own domain set up in Brevo, fewer emails land in spam.

**Stripe.** Each cinema is paid through its own Stripe account (Stripe Connect, direct charges), and NextGen keeps the booking fee. Put the test key (`sk_test_…`) in `STRIPE_SECRET_KEY`. Live keys are refused. Without a key the demo card is used.

- The three sample cinemas share the "Test connected account full" from the sandbox, so test cards work at once. Pay with `4242 4242 4242 4242`, any later date and any CVC.
- A new cinema connects under Stripe payouts in the staff area. Stripe needs a public https address to come back to, so set `STRIPE_RETURN_ORIGIN` to the Vercel site or a tunnel first. Nobody can book at a cinema until Stripe reports its card payments as active.
- Stripe does not support Nepal. Real payments need cinemas registered in a supported country.
- Webhooks: one address, `/api/checkout/webhook`. On this computer:
  `stripe listen --forward-to localhost:8700/api/checkout/webhook --forward-connect-to localhost:8700/api/checkout/webhook --forward-thin-to localhost:8700/api/checkout/webhook --thin-events '*'`
  Put the printed `whsec_…` in `STRIPE_WEBHOOK_SECRET`. Tickets also arrive without it, because the app asks Stripe when the customer comes back. Refunds made in the Stripe dashboard, disputes and failed payouts need it.
- On Vercel, make two webhook destinations for connected accounts, both with API version `2026-12-16.endive`: one for payment events, and one for the `v2.core.account` events, whose secret goes in `STRIPE_ACCOUNT_WEBHOOK_SECRET`.

## Before it goes public

- Change the super admin email to one you own and choose a strong password.
- Replace the sample films. Their stories are made up, but some use the names of real actors, directors and film series.
- Make a new Neon password, Google client secret, Brevo SMTP key and Stripe key, because the first ones were shared in a chat.
- The sample accounts above have a public password. Delete them or change it.

## Vercel

Make two Vercel projects from this folder, one for `apps/api` and one for `apps/web`, using `vercel.api.json` and `vercel.web.json`. The browser only talks to the web address, which passes `/api` on to the API. That keeps sign-in working.

`WEB` is the web project's address and `API` is the API project's address, both with `https://` and no slash at the end.

| API project                                                                   | Value                                                                 |
| ----------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| `NODE_ENV`                                                                    | `production`                                                          |
| `DATABASE_URL`                                                                | the Neon address                                                      |
| `BETTER_AUTH_SECRET`                                                          | a new long random string                                              |
| `API_URL`, `FRONTEND_URL`, `FRONTEND_URLS`                                    | `WEB`                                                                 |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`                                    | from Google                                                           |
| `SUPERADMIN_EMAIL`, `SUPERADMIN_PASSWORD`                                     | your own email and a strong password                                  |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`               | needed for ticket emails, since nothing is saved to a folder there    |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_ACCOUNT_WEBHOOK_SECRET` | the test key and the two webhook secrets                              |
| `BLOB_READ_WRITE_TOKEN` or the `R2_` keys                                     | needed for picture uploads                                            |
| `ALLOW_DEMO_PAYMENTS`                                                         | `true` only for showing the site. Anyone can then book without paying |

| Web project                                           | Value |
| ----------------------------------------------------- | ----- |
| `NEXT_PUBLIC_BACKEND_URL`, `NEXT_PUBLIC_FRONTEND_URL` | `WEB` |
| `API_INTERNAL_URL`                                    | `API` |

In Google Cloud, also add `WEB` as an origin and `WEB/api/auth/callback/google` as a redirect address. Keep the localhost ones for testing.
