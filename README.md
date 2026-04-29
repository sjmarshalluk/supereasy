# shmmm-designer

A self-serve web product that generates **3 distinct one-page website concepts** for any small business in about three minutes. Customer pays $19, fills in a form, drops in a few photos, gets back three structurally-different concepts to pick from. White-glove deploy from there.

Built on a deterministic anti-default engine: each concept ships with hard-coded typography stacks, palettes, and CSS skeletons so Claude can't regress to its usual Inter / rounded-2xl / gradient defaults.

## What's in the repo

```
app/                      Next.js 15 app — landing, status, concepts, picked, admin
  api/                    Server routes (checkout, stripe webhook, status, pick, inngest)
components/               Client components (Form, KitPicker, ConceptsPreview, …)
inngest/                  Durable 6-step pipeline triggered by `project/paid`
lib/
  engine/                 The original generator — kits, templates, prompts, validators
  db/                     Drizzle schema + client (Postgres)
  r2.ts, stripe.ts,       Platform glue
  email.ts, tokens.ts
scripts/                  Local CLI (npm run generate) — kept for internal QA
drizzle/                  Generated migrations
clients/                  Local CLI client folders (CLI-only)
```

## Customer flow

1. Land on `/` — fill form (business info → sections → 3 style kits → photos → email).
2. Stripe Checkout ($19).
3. `/p/<token>` — live status page polls Inngest progress for ~3 minutes.
4. `/p/<token>/concepts` — three iframe previews side-by-side; click "Use this one".
5. `/p/<token>/picked` — download ZIP, drop deploy notes; admin gets emailed.

## Required services

| Service          | Purpose                                  | Free tier OK?       |
| ---------------- | ---------------------------------------- | ------------------- |
| Vercel           | Hosting                                  | Yes (Pro for cron)  |
| Neon             | Postgres                                 | Yes                 |
| Cloudflare R2    | Image uploads + generated bundles        | Yes                 |
| Inngest          | Durable background jobs                  | Yes                 |
| Stripe           | One-time $19 payments                    | n/a                 |
| Resend           | Transactional email                      | Yes (3k/mo)         |
| Anthropic        | Opus 4.7 + Haiku 4.5 (vision)            | n/a (~$1/project)   |
| Google Places    | Business data (reviews, hours, etc.)     | Yes                 |

## Environment variables

Copy `.env.example` to `.env.local` and fill in:

```
ANTHROPIC_API_KEY=
GOOGLE_PLACES_API_KEY=

APP_URL=http://localhost:3000
PROJECT_TOKEN_SECRET=<32-char random>
ADMIN_PASSCODE=<your passcode>

DATABASE_URL=postgresql://…?sslmode=require

R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET=shmmm-designer
R2_PUBLIC_BASE_URL=https://pub-xxx.r2.dev

STRIPE_SECRET_KEY=sk_test_…
STRIPE_WEBHOOK_SECRET=whsec_…
STRIPE_PRICE_ID=price_…           # one-time $19 product

RESEND_API_KEY=
EMAIL_FROM="shmmm-designer <hello@yourdomain.com>"
ADMIN_EMAIL=admin@yourdomain.com

INNGEST_EVENT_KEY=
INNGEST_SIGNING_KEY=
```

## First-run setup

```bash
npm install
cp .env.example .env.local       # then fill in real values

# Set up the database (one-time)
npm run db:generate              # builds the SQL migration from lib/db/schema.ts
npm run db:migrate               # applies it to your Neon database

# Make the R2 bucket public (or front it with a Worker)
# Cloudflare → R2 → bucket → Settings → Public access → enable
# Set R2_PUBLIC_BASE_URL to the resulting pub-*.r2.dev URL

# Configure the Stripe webhook endpoint
# Stripe Dashboard → Developers → Webhooks → Add endpoint
# URL: https://<your-domain>/api/stripe/webhook
# Event: checkout.session.completed
# Copy the signing secret → STRIPE_WEBHOOK_SECRET

# Connect Inngest
# Inngest dashboard → New app → Vercel integration
# It will discover /api/inngest automatically
```

## Local development

```bash
npm run dev                      # Next.js on :3000

# Inngest dev server (separate terminal)
npx inngest-cli@latest dev -u http://localhost:3000/api/inngest

# Stripe CLI to forward webhooks (separate terminal)
stripe listen --forward-to http://localhost:3000/api/stripe/webhook
```

Then submit the form with Stripe test card `4242 4242 4242 4242`. Watch the Inngest dev UI tick through the 6 steps. The status page polls every 2.5s and redirects to the concept previews when ready.

## How the engine breaks Claude's defaults

This is the part of the system that took the most thought. AI-generated websites consistently regress to a recognizable shape: Inter font, soft shadows, rounded-2xl cards, centered hero with a gradient, three-column feature grid with icons. The engine fights every one of those tells:

1. **Pre-baked style kits.** Each of the 6 kits defines a concrete typography stack (no Inter — Tiempos, Söhne, Recoleta, IBM Plex, GT Super, etc.), a concrete palette, a unique `layoutShape`, and a complete CSS skeleton. Claude doesn't pick fonts or colors.
2. **Claude never writes CSS.** The CSS comes from `lib/engine/composeStyles.ts`, a pure function. Claude only outputs inner-body HTML.
3. **Section templates.** Claude follows a specific HTML skeleton per (section type, layout shape) instead of inventing the structure.
4. **Anti-pattern lists.** Each kit has explicit "don't do X" rules baked into the prompt.
5. **Validator + leak retry.** After generation, `validateOutput` regex-greps for default-style leaks (border-radius > 0, box-shadow, gradients, Inter, etc.). If more than 2 leaks slip through, the pipeline retries that concept once with the explicit violations passed to the prompt.
6. **Layout-shape diversity by construction.** The 6 kits use 6 different layout shapes (`editorial-vertical`, `split-sidebar`, `magazine-spread`, `asymmetric-grid`, `centered-classical`, `poster-blocks`). Picking 3 guarantees three structurally different page shells.

## Cost per project

Roughly:

- Brief (Opus 4.7, ~10k in / ~1k out) ≈ $0.20
- Concept plans (Opus 4.7, ~14k in / ~3k out) ≈ $0.30
- 3× concept HTML (Opus 4.7, ~12k in / ~3k out each) ≈ $0.90
- ~6× Haiku 4.5 vision captions (~1.5k in / ~300 out each) ≈ $0.05
- Google Places + R2 + Postgres: pennies

≈ **$1.50 worst case.** $19 leaves ~92% margin.

## Internal CLI

The original local CLI is preserved at `scripts/cli.ts` for QA + testing new kits without paying through the web flow:

```bash
npm run generate -- --client finnriver
```

It uses filesystem assets at `clients/<id>/assets/` and writes to `output/<id>/`. Useful for tightening kit anti-patterns before they go live for paying customers.

## Out of v1 scope

- Custom domain registration / DNS / SSL automation (manual white-glove)
- One-click deploy to customer's hosting (manual white-glove)
- Customer accounts & project history (anonymous + email-as-identity for now)
- Subscriptions or multi-project pricing (one-shot only)
- Editable WYSIWYG on the picked concept
- Critique-revise loop (validator-retry covers most of it)
- Multi-language
