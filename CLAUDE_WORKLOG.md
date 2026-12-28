# NextGen Cinema worklog

## 2026-12-24, late night: PDF ticket, Inter, cards

- The ticket is an A4 PDF, attached to the email and downloadable on the ticket page. Nepali titles work through Noto Sans Devanagari.
- The font is Inter instead of Barlow, with a new text scale. Films, cinemas, snacks, times, tickets and reviews use the shared `card` style.
- `apps/api/index.js` lists the PDF font files so Vercel packs them. Keep that list in step with `src/documents/ticket-pdf.tsx`. Without them the PDF falls back to Helvetica, which cannot show Nepali.

## 2026-12-24, night: optional snacks, motion, Stripe Connect, Brevo

- The seat page has Pay and Choose snacks. The snacks page has its own Pay button and trending snacks. The review step is gone, and the promo code sits beside the total.
- Pay goes straight to Stripe. Stripe shows the price in rupees as well.
- Stripe Connect was tested in the sandbox: a payment, a cancelled booking with the fee returned, a refund from the seller's side, a dispute, repeated and wrongly signed events, a forged account id, and the sign-up link up to Stripe's first page.
- Not done: `stripe listen` (the Stripe command line tool is not installed; events were taken from the sandbox and signed by hand), and finishing Stripe's sign-up as a new cinema (Ronit has to fill it in).
- Email goes through Brevo. One test ticket was accepted by Brevo.

## 2026-12-24, later: new look, Neon and Google

- Ronit found the letter-board design too much. It was replaced with the usual layout of cinema sites (`DESIGN.md`).
- The app moved to Ronit's Neon database, filled once with the sample films. The driver changed from `postgres` to `pg`, which needs one trip per query: seat maps went from 5.7 to 0.6 seconds from Nepal.
- Google keys are in `apps/api/.env`. Google accepted the client and the redirect address. Nobody has finished a sign-in yet.
- Stripe Connect: the plan waits for Ronit. Stripe does not list Nepal as a supported country.
- Not deployed. The README lists the Vercel values.

## 2026-12-24: rebuilt from one file

The app was a Vite demo in one `src/App.jsx` of 4,353 lines, with made-up state in the browser. It is now a full app in the same structure as the other projects.

**Kept from the old app:** the six films and three cinemas, seat classes and their price steps, 8 seats a booking, snacks with sizes and flavours, seat or counter collection, adding snacks to a ticket, promo codes, 8% fee and 13% tax, the cancellation rules, points, reviews out of 10, messages, the staff and super admin areas, pausing all bookings.

**New:** real accounts and roles, Google login, a database, seat holds that cannot be sold twice, Stripe and a demo card, ticket emails with a QR code, a door check with the camera, a view of the screen from every seat, a showtime planner, picture uploads, and a new design (`DESIGN.md`).

### Checked on this computer

- Every page at 390 and 1280 wide: no sideways scrolling, one main heading, no unnamed buttons, no console errors.
- Customer, on a phone width: choose seats, snacks, wrong and right promo code, sign up in the middle, change the order, go back in the browser, declined and approved demo card, ticket, email preview, add snacks, cancel, messages, review. Seats by keyboard on desktop.
- Staff: add a show, clash refused, price, films with upload, screens, snacks, promo codes, cinemas, new admin, suspend, change role, pause bookings, refund, door check, camera opens.
- Server: about 50 checks, including two people racing for one seat, roles, refunds and report totals.

### Not checked

Real Stripe payments and webhook, a full Google sign-in, sending through Gmail or Resend, R2 uploads. Reading a printed QR code with a real camera was not tried either.

### Worth knowing

- `npm run dev` also starts the database. Data stays in `packages/local-db/data`.
- The local Postgres is started and stopped with `pg_ctl`. Killing it instead leaves it repairing itself on the next start. Its log must stay outside the data folder.
- `drizzle-kit push` exits with 0 even when it fails. It also asks about two-column `unique()` constraints on every run, so use `uniqueIndex()`.
- The API runs with `node --watch`, because `tsx watch` hangs under Turborepo on this Windows computer.
- React events bubble out of menus and dialogs to the element that rendered them, so the planner ignores clicks that did not start on empty time.
- The form messages for limits come from `packages/shared/src/lib/validation.ts`.

## 28 December 2026: pictures, speed, design

- **Pictures:** uploads were saved on the disk of the computer that made them, with a `localhost` address in the shared database. They are now kept in the new `uploads` table (created on Neon, nothing else changed there), made smaller in the browser first, and shown everywhere. The two pictures of "King" were never on this computer, so they have to be uploaded again.
- **Speed:** public pages are made ahead of time, public reads are kept for a minute (times for 15 seconds) and cleared when staff save, cinemas and times ask the database once instead of twice, seats load on hover, and the opening is half as long.
- **Design:** poster in the home banner, five films across, film and cinema pages with the picture behind the title, a preview in the upload field.
- **Checked** on a local copy: upload to film page, missing pictures, 45 customer and staff steps, phone and desktop. Cache clearing on Vercel itself can only be seen after a deploy.

Later that day: a picture address that `next.config.ts` has no rule for crashed every page showing it under `npm run dev` (a built site only fails the picture), so `photo.tsx` now follows those rules exactly. Check picture changes with `npm run dev` too. When the API starts on a computer, pictures still in its old `apps/api/uploads/image` folder and still in use move to the database.
