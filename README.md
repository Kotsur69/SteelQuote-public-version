# SteelQuote

**Pricing and offer platform for steel distribution sales teams.**
A salesperson builds a priced, multi-item steel offer in minutes, the right manager approves it
by the company's own rules, and the client gets a clean PDF in their language.

> This is the public, debranded edition of an application that runs in production at a steel
> distributor (version 2.3). The brand, price lists, commercial terms and all data here are
> made up for demonstration. The code, architecture and features are the real thing.

![Calculator, dark theme](docs/screenshots/calculator-dark.png)

## The problem it solves

Steel offers are priced from a base price plus a long list of surcharges: grade, thickness and
width, coating, tolerances, certificates, processing, packaging, transport. In most distributors
this lives in spreadsheets that differ from person to person and branch to branch. Approvals go
by e-mail, and nobody can say afterwards what was offered, at what margin, or why it was lost.

SteelQuote replaces that with one system:

- **One price book** maintained by the admin, used by everyone, with every change logged.
- **Correct numbers by construction**: totals recalculate as you type, rounding never
  undercharges, and a saved offer freezes its exchange rate and prices.
- **Approval rules as data**: which level signs off which offer (by margin, value, tonnage,
  steel type) is configured per sales flow, not hard-coded.
- **Visibility you can trust**: each role sees exactly the offers it should, decided on the server.
- **Win/loss tracking and analytics**: tonnage offered vs won, win rate, margin and lost
  reasons, per salesperson, client and steel type.

## Features

**Pricing**
- Six steel product families (hot rolled, cold rolled, galvanized, pickled, teardrop, ZnAlMg),
  each with its own grade table, mill surcharges and processing options
- Base price per product family, schedulable by quarter; the calculator switches automatically
- Surcharge price book editor: grades, options, dimension and coating matrices, fallbacks
- One-off grades and extra surcharges that live only inside a single offer
- EUR as the single source of truth, with PLN as a display and input layer

**Transport**
- Real road distance (Geoapify, with an OpenStreetMap fallback) priced against a carrier tariff
  of distance bands
- Truck count from tonnage and truck capacity, an oversize surcharge, delivery terms per line
  (CPT / FCA), and a route cache

**Offers and approvals**
- Draft -> pending review -> approved / rejected -> sent, plus the client's decision (won / lost
  with reason) as a separate axis
- Configurable flows, roles, hierarchy levels, validation rules and a visibility matrix
- Approvers review, edit, approve, reject with instructions, or approve-and-send
- Editing never overwrites: every change creates a new version (`offer_12.1`, `offer_12.2`, ...)
  with a diff against the previous one
- Shared client directory and contact people with typeahead lookup

**Output**
- A4 PDF offer rendered server-side with headless Chromium, in PL / EN / CS / DE
- Excel export of the calculator summary and of offers
- E-mail templates per language for sending the offer, with a live preview

**Analytics**
- KPI tiles with period-over-period change, 15 period presets, day to year buckets
- Line, area, bar, pie and donut charts split by any dimension; drill down by clicking
- Top clients and salespeople, source-offer table, `.xlsx` export of the whole view

**Interface**
- Four languages, light and dark themes, a high-contrast mode for small or older screens
- Installable as a PWA on Android

| | |
|---|---|
| ![Price book](docs/screenshots/price-book.png) | ![Offer PDF](docs/screenshots/offer-pdf.png) |
| Surcharge price book, edited by the admin | Generated PDF offer (demo company) |
| ![Calculator, light theme](docs/screenshots/calculator-light.png) | ![Login](docs/screenshots/login.png) |
| Calculator, light theme | Login, four languages |

## Tech stack

| Layer | Choice |
|-------|--------|
| App | Next.js 14 (App Router), React 18, TypeScript |
| UI | Tailwind CSS, shadcn/ui (Radix), Recharts and Chart.js |
| Data | PostgreSQL 16 through `node-postgres` with plain SQL; 38 ordered, idempotent SQL migrations |
| Auth | JWT sessions (`jsonwebtoken`) with `bcryptjs` password hashes; roles and scopes enforced server-side |
| PDF | HTML template -> headless Chromium (`puppeteer-core`), one shared browser, bounded concurrency |
| Tests | Vitest, 400+ tests covering pricing, rounding, approval rules, visibility, versioning and PDF |

## Running it locally

Requirements: Node.js 22 LTS, PostgreSQL 16, and Chrome, Chromium or Edge (for PDFs).

```bash
npm ci

# 1. Database
createdb steelquote
for f in migrations/*.sql; do psql -d steelquote -v ON_ERROR_STOP=1 -f "$f"; done

# 2. Environment
cp .env.example .env
#   DATABASE_URL=postgresql://postgres@localhost:5432/steelquote
#   JWT_SECRET=<any long random string>
#   PDF_CHROME_PATH=<path to chrome / chromium / msedge>

# 3. Demo accounts, then start
npx tsx --require dotenv/config scripts/safe-seed.ts
npm run dev
```

Open http://localhost:3000 and log in as `example@gmail.com` / `1234` (administrator). The seed
also creates salespeople, approvers and executives for two example sales flows (all with
password `1234`), so you can walk an offer through the full approval path.

```bash
npm test         # unit and integration tests
npm run build    # production build
```

## Deployment

It runs as a standard Node.js server next to PostgreSQL and a Chromium binary, so it fits any
Linux host or container platform. The production setup being rolled out is Docker Compose (app,
PostgreSQL, Caddy for HTTPS) on a small Linux VM, with image builds in CI and a one-command
deploy that backs up the database, applies new migrations, health-checks the new version and
rolls back automatically if it fails.

## About

Designed and built end-to-end by **Mateusz Mazur**: requirements with the sales team, pricing
model, data model, UI, approvals engine, PDF output, analytics and deployment.

I build internal business tools like this for companies: replacing spreadsheet processes with
software that people actually use every day. If you have a similar process, get in touch via
[LinkedIn](https://www.linkedin.com/in/mateusz-mazur-041670302) or my
[GitHub profile](https://github.com/Kotsur69).

## License

Source shared for portfolio and evaluation purposes. All rights reserved; contact me about
licensing or a tailored version for your company.
