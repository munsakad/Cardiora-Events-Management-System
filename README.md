# Cardiora Events

Full-stack event platform — Next.js (App Router), Prisma + SQLite, NextAuth,
Stripe Checkout, QR-code ticketing. Anyone can browse/buy; apply to become
an organizer to create and sell tickets for your own events.

## Run it locally

Requires Node.js 18+.

```bash
cd cardiora-events
npm install
npm run db:push
npm run db:seed
npm run dev
```

Open http://localhost:3000.

**Seeded accounts** (all passwords per table):
| Role      | Email                | Password         |
|-----------|------------------------|-------------------|
| Admin     | admin@cardiora.com     | Admin123!         |
| Organizer | pat@cardiora.com       | Organizer123!     |
| Attendee  | sam@cardiora.com       | Attendee123!      |

A free seeded event ("Berea College Hardware Engineering Hackathon 2027")
is ready to buy a ticket for immediately — no Stripe setup needed to try
that flow end to end (free events skip Stripe entirely).

## Stripe (for paid events)

1. Create a free Stripe account, switch to **test mode**.
2. Copy your test secret key into `.env` as `STRIPE_SECRET_KEY`.
3. Install the [Stripe CLI](https://stripe.com/docs/stripe-cli), then:
   ```bash
   stripe login
   npm run stripe:listen
   ```
   This prints a webhook signing secret (`whsec_...`) — put it in `.env` as
   `STRIPE_WEBHOOK_SECRET` and restart `npm run dev`.
4. Buy a paid ticket and use Stripe's test card `4242 4242 4242 4242`, any
   future expiry, any CVC.

Without the CLI listener running, paid checkout will redirect to Stripe fine,
but the ticket won't get minted after payment (the webhook never arrives) —
free events aren't affected.

## RBAC and the two riskiest pieces

- **`src/lib/authorize.ts`** — every API route re-checks permission
  server-side (owner/admin, approved-organizer, etc.), independent of
  `src/middleware.ts`, which only redirects the browser away from pages it
  shouldn't render. Same pattern as the EMS project: middleware is UX,
  `authorize.ts` is the real boundary.
- **`src/lib/ticketCode.ts`** — QR codes encode a ticket ID *plus* an
  HMAC-SHA256 signature (`TICKET_SIGNING_SECRET`), not just the raw ID.
  Forging a valid ticket requires the server's secret; check-in also uses
  an atomic conditional update so two simultaneous scans of one ticket
  can't both succeed.

## Data model

See `prisma/schema.prisma`: `User` (role + organizerStatus), `Event`,
`Order` (PENDING → PAID via Stripe webhook), `Ticket` (signed code, one-time
check-in).

## Going to production

- Swap Prisma's `sqlite` provider for `postgresql`, point `DATABASE_URL` at
  a real database — schema doesn't change.
- Set fresh `NEXTAUTH_SECRET` / `TICKET_SIGNING_SECRET` for production
  (rotating either invalidates existing sessions/tickets, so set them once
  and keep them stable).
- Switch Stripe to live-mode keys and point the webhook endpoint at your
  deployed `/api/webhooks/stripe` URL in the Stripe dashboard.
