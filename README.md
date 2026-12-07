# Rafid (رافد) — The Industrial Marketplace for Egypt

Rafid is a supplier-discovery and lead-generation platform. It connects buyers with Egyptian manufacturers, factories, wholesalers and industrial service providers. Buyers search, compare and send requests for quotation (RFQs), and suppliers reply. The two sides negotiate directly.

Rafid is **not** a sourcing agency, a payment intermediary or a logistics company, and it takes **no commission**. Revenue comes from flat supplier subscriptions, featured and sponsored placement, premium profiles and industry-wide RFQ leads.

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 15 (App Router, React Server Components, Server Actions), TypeScript |
| Database | Prisma ORM. SQLite for local development; PostgreSQL-ready schema (no SQLite-only types) |
| Auth | Email + password (bcrypt), signed HTTP-only JWT session cookie (`jose`), role-based access: `BUYER`, `SUPPLIER`, `ADMIN` |
| Validation | Zod schemas, shared by every form and server action |
| Styling | Tailwind CSS with a small set of design tokens; IBM Plex Sans / Mono |
| Uploads | Local disk (`UPLOAD_DIR`). File types are checked from their magic bytes, and size is capped. Public images are served at `/media/*`; RFQ attachments are private |

## Quick start

Requires Node.js 20+ (tested on 22).

```powershell
npm install
Copy-Item .env.example .env      # then set AUTH_SECRET (see below)
npm run setup                    # prisma generate + create DB + seed
npm run dev                      # http://localhost:3000
```

Generate an `AUTH_SECRET`:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

Other scripts:

| Script | What it does |
| --- | --- |
| `npm run build` / `npm start` | Production build / serve |
| `npm run typecheck` | TypeScript check |
| `npm run db:seed` | Re-seed (wipes and recreates all data) |
| `npm run db:reset` | Drop the schema, recreate it and seed |

## Demo accounts

All demo accounts are created by [`prisma/seed.ts`](prisma/seed.ts), and their credentials are listed at the top of that file. They are for local development only.

| Role | Email | Notes |
| --- | --- | --- |
| Admin | `admin@rafid.test` | Full admin panel |
| Buyer | `buyer@rafid.test` | Has an RFQ with a quote, saved suppliers and a message thread |
| Supplier | `supplier@rafid.test` | Nile Polymer Industries: Premium, verified and featured, with analytics history |
| Supplier | `pending@rafid.test` | Delta Weave Textiles: awaiting admin approval |
| Supplier | `free@rafid.test` | Sinai Stone & Marble: Free plan, with a pending upgrade request |
| Expert | `expert@rafid.test` | Eng. Hany Abdelaziz: approved and verified, with an accepted help request |

Seed data includes 16 categories, 3 plans, 16 fictional suppliers across 13 governorates, 30+ listings, sample RFQs, quotes and inquiries.

## Languages (English / العربية)

- Every page is available in English and Arabic. The language switch in the header stores a `lang` cookie for a year; `?lang=ar` or `?lang=en` on any URL does the same, which suits shared links and the sitemap's alternates.
- Arabic switches the page to `dir="rtl"` with IBM Plex Sans Arabic. Layouts use logical CSS properties, so spacing and alignment mirror automatically.
- UI strings live in `src/i18n/en.ts` and `src/i18n/ar.ts`. The `Dict` type makes a missing Arabic key a TypeScript error. Validation and server-action messages are translation codes (for example `err.min|30`), rendered in the viewer's language.
- Content can be bilingual too. Suppliers, listings, categories, plans, profile sections and experts have optional Arabic fields (`nameAr`, `descriptionAr`, and so on), and Arabic visitors see them when they are filled in.

## Brand and palette

Rafid (رافد, "tributary") uses **charcoal and emerald**: charcoal ink `#16181B` for text and dark bands, emerald `#0A8F62` as the single accent for actions and highlights, and cool greys for surfaces. Type is IBM Plex Sans, IBM Plex Sans Arabic and IBM Plex Mono. Tokens are in `tailwind.config.ts`.

## Supplier customization

From **Company profile** in the supplier dashboard, a supplier can set:

- a brand colour, which drives the accents and the main button on their public profile, with the text colour picked for contrast
- Arabic name, tagline and description
- social links (LinkedIn, Facebook, Instagram, YouTube) and WhatsApp
- working hours, shown with an "open now" badge in Cairo time
- custom profile sections (history, quality policy, clients and so on), which can be reordered
- the order of their listings, with any of them pinned to the top

## Hire an Expert

A service for struggling or growing businesses to get help from vetted consultants (operations, quality, marketing, export readiness, finance, digital, HR, supply chain, compliance, strategy).

- **Experts** register as a fourth role (`EXPERT`). Admins approve, reject, suspend and verify them. Approved experts get a public profile at `/experts/[slug]` and appear in the directory at `/experts`, with filters for area, governorate, language, verified and free consultation.
- **Buyers and suppliers** can request help in two ways:
  - **Directly:** from an expert's profile.
  - **General request:** at `/experts/request`. It waits in **Admin → Help requests** until an admin assigns a matching expert.
- **Workflow:** NEW → the expert accepts (ACCEPTED, messaging opens) or declines → COMPLETED, or the requester cancels. If an expert declines an admin-assigned request, it goes back to the routing queue.
- **Privacy:** a request is visible only to its requester, the assigned expert and admins.
- **Payment:** none happens on Rafid; fees are agreed directly with the expert.

## Project layout

```
prisma/
  schema.prisma          data model
  seed.ts                seed data + demo accounts
src/
  middleware.ts          role gate for /admin, /supplier, /account
  lib/
    auth.ts              sessions, current user, requireRole / requireSupplier
    session-token.ts     JWT sign/verify (edge-safe)
    validation.ts        all Zod schemas
    queries.ts           public visibility rules, search & filtering, ranking
    subscriptions.ts     plan entitlements (what each plan unlocks)
    uploads.ts           file validation & storage
    analytics.ts         profile/listing view counters (daily)
    supplier-profile.ts  shared profile update logic (supplier + admin), working hours
  i18n/                  en.ts / ar.ts dictionaries, core translator + formatters, server/client helpers
    audit.ts             admin audit log
  app/
    actions/             server actions by module: auth, buyer, rfq, supplier, admin
    page.tsx             homepage
    suppliers/           directory + supplier profiles
    products/            listing search + listing pages
    categories/          industries
    rfq/new/             RFQ form
    account/             buyer dashboard (incl. expert-help)
    experts/             expert directory, profiles, help-request form
    expert/              expert dashboard
    supplier/            supplier dashboard
    admin/               admin dashboard
    pricing/, about/     marketing pages
    media/[...path]      public image serving
    api/rfq-attachments/ authorised attachment download
    sitemap.ts, robots.ts
  components/            shared UI (cards, forms, filters, icons, dashboard shell)
```

## Business rules and where they're enforced

| Rule | Enforcement |
| --- | --- |
| Only approved listings are public | `publicListingWhere` in `lib/queries.ts`: `status = APPROVED`, the supplier is `APPROVED` and its owner is `ACTIVE`. Used by every public query, the sitemap and listing pages |
| Supplier profiles are public only after approval | `publicSupplierWhere`. New suppliers start as `PENDING` |
| Edits are re-moderated | Any edit to a listing sets it back to `PENDING`. A rejected supplier is set back to `PENDING` when it edits its profile |
| Only admins verify suppliers | `toggleVerifiedAction`, which checks `requireRole("ADMIN")` |
| RFQs are visible only to the buyer, recipient suppliers and admins | Buyer pages filter by `buyerId`; supplier pages require an `RfqRecipient` row; attachments are served only through `/api/rfq-attachments/[id]` after the same checks |
| RFQ routing | A supplier the buyer picks always receives the RFQ (any plan). When the buyer broadcasts it, approved suppliers in that industry on an active **paid** plan with `categoryLeads` also receive it (up to 25) |
| Subscription gates premium visibility | `lib/subscriptions.ts` controls listing limits, industry leads, analytics, the gallery and search ranking boost. Featured placement requires an active plan with `featuredEligible`, and the homepage query checks it again |
| No commission, no buyer payments | No payment or checkout code exists. A supplier requests a plan, an admin activates it after an offline invoice is paid, and lapsed plans fall back to Free automatically |
| Suppliers control their prices | Prices are optional and supplier-set (range or "price on request") |

## Security notes

- No secrets in code. `AUTH_SECRET` and `DATABASE_URL` come from the environment. The app refuses to sign sessions if `AUTH_SECRET` is missing or shorter than 32 characters.
- Session cookies are HTTP-only and `SameSite=Lax`, and they are `Secure` when `NEXT_PUBLIC_SITE_URL` is HTTPS. On every request the user is re-loaded from the database, so suspensions and role changes take effect immediately.
- Every server action re-checks authorisation and object ownership. Middleware is only a first, coarse gate.
- Sign-in is throttled per email (in-memory; use a shared store such as Redis when running several instances).
- Uploads: the file type is detected from content, not from the name or MIME type. Images are limited to JPG/PNG/WebP. RFQ attachments may be PDF, images, DOCX/XLSX/ZIP. Size is limited by `MAX_UPLOAD_MB`. Paths are protected against traversal.
- `next` redirect parameters accept only same-site relative paths.

## Moving to PostgreSQL

1. In `prisma/schema.prisma`, set `provider = "postgresql"`.
2. Set `DATABASE_URL="postgresql://user:pass@host:5432/supplya"`.
3. Run `npx prisma migrate dev --name init` (or `prisma db push`), then `npm run db:seed`.

Search already switches to case-insensitive `mode` on Postgres (`ci()` in `lib/queries.ts`). For more than a few thousand listings, add a Postgres full-text index (`tsvector`) or an external search engine.

## Production checklist

- Set a strong `AUTH_SECRET`, an HTTPS `NEXT_PUBLIC_SITE_URL` and a Postgres `DATABASE_URL`.
- Put `UPLOAD_DIR` on persistent storage, or swap `lib/uploads.ts` to S3-compatible object storage.
- Replace the seed demo accounts with a real admin user.
- Add transactional email (new RFQ, new quote, approval decisions); hooks would sit next to the actions in `src/app/actions/`.
- Supply licensed industrial photography. The seed data uses generated placeholders (blueprint covers, monogram logos) rather than stock photos.

## Hosting (Hostinger)

The app is deployed to Hostinger Node.js hosting; the target is recorded in `.hostinger/site.json`.

- **Database:** Hostinger MySQL. `npm run build` (`scripts/build.mjs`) detects a `mysql://` `DATABASE_URL`, derives `prisma/schema.mysql.prisma` and applies it with `prisma db push`, which is non-destructive. It seeds an empty database when `SEED_IF_EMPTY=1`, then runs `prisma/upgrade.ts` (fills new Arabic and customization fields that are empty, and adds sample experts if there are none), and finally runs `next build`.
- **Environment** (set in hPanel or through the API): `AUTH_SECRET`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_DEMO_NOTICE`, `UPLOAD_DIR` (outside the app folder, so uploads survive redeploys), `MAX_UPLOAD_MB`, `SEED_IF_EMPTY`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` and `SEED_DEMO_PASSWORD`, plus the `DB_*` and `DATABASE_URL` variables that Hostinger manages.
- **Hosted logins:** the hosted seed does **not** use the demo passwords in this README. The generated admin and demo passwords are stored locally in `.hostinger/credentials.local.json`, which git ignores.
- **Live site:** https://seashell-oyster-381625.hostingersite.com. It auto-deploys on every push to the `v2` branch of `omarr-1/supplya` (app type `next`, Node 22, build script `build`). The `main` branch still holds the previous version and no longer deploys.
