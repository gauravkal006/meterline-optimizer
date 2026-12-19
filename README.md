
## Demo: https://meterline-optimizer-one.vercel.app/


# meterline-optimizer <meterline-optimizer>: LLM Cost Optimizer

**Live app:** <https://meterline-optimizer-one.vercel.app/>
**Demo video:** Live walkthrough: https://meterline-optimizer-one.vercel.app/

<meterline-optimizer> is a free web app that shows engineers and founders what they spend on LLM APIs and how much they could save. You describe your workload in plain English or fill in a form, and it returns a cost breakdown with cheaper model options, caching, batch and routing savings, and a shareable report link. It's built as a lead-generation tool for Meterline, which sells discounted committed-use LLM capacity.

## Screenshots

| Workload input | Results page | Shared report |
|---|---|---|
| ![Input](docs/screenshots/input.png) | ![Results](docs/screenshots/results.png) | ![Share](docs/screenshots/share.png) |

Screenshots are generated from the deployed UI before final submission. They show the manual/AI intake, result cards, and public report page.
A [mobile screenshot](docs/screenshots/mobile.png) is also included.

## Features

- Multi-line workload form that persists across reloads
- Plain-English intake: an LLM turns a description into structured workload lines, validated with Zod, with a manual-form fallback
- Repeatable sample workload: load a two-line support-chat and nightly-classification example for demos
- Deterministic cost engine: model downgrade, routing, prompt caching, batch pricing, and a 20% committed-capacity discount, applied in a fixed order so savings are never double-counted
- Results page with headline numbers, per-line breakdown, and a lever chart
- Email lead capture and a public share URL with a generated Open Graph image

> Status: The MVP UI, cost engine, bounded AI intake, lead/report routes, public report, screenshots, and dynamic OG image are implemented. Supabase and Resend remain optional external integrations until credentials are provided; the first real customer interview is documented, with two more still required.

## Tech stack

Next.js (App Router) · TypeScript · Tailwind CSS · Zod · Supabase (optional Postgres) · Resend (optional) · Vitest · GitHub Actions · Vercel

## Quick start

**Requirements:** Node 22 and npm.

```bash
git clone https://github.com/gauravkal006/meterline-optimizer.git
cd meterline-optimizer
npm install
cp .env.example .env.local   # then fill in the values below
npm run dev
```

Open http://localhost:3000.

**Checks (same as CI):**

```bash
npm run lint
npm run typecheck
npm test
```

**Deploy:** push to `main` on GitHub, import the repo in Vercel, add the environment variables under *Settings → Environment Variables*, and deploy.

### Environment variables

| Variable | Purpose |
|---|---|
| `OPENAI_API_KEY` | LLM key for plain-English intake (server only) |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-side database access (never exposed to the client) |
| `RESEND_API_KEY` | Transactional email |
| `NEXT_PUBLIC_SITE_URL` | Public base URL for share links |
| `LLM_DAILY_USD_CAP` | Server-estimated OpenAI spend cap; defaults to 5 |

No secrets are stored in the repo or the client bundle.
The app uses process-local IP rate limits and estimated spend accounting for its demo deployment. Production scale should replace these with Redis or a managed durable counter.

## Decisions

1. **Deterministic engine, LLM only for intake.** Cost math and recommendations are plain code, so results are reproducible and testable. The LLM only turns free text into fields the user then reviews.
2. **Fixed lever order: downgrade → routing → caching → batch → committed.** Each lever's savings is the cost before it minus the cost after it, so the numbers always sum to the total and a replaced model never gets caching credit.
3. **Next.js route handlers instead of a separate backend.** One deployable project keeps API keys on the server and supports dynamic Open Graph images, at the cost of tying the app to serverless limits.
4. **Rate limiting plus a daily spend counter.** Per-IP limits, a maximum input length, and a hard daily cap on the LLM key keep abuse under $5/day. When the cap is hit, the app falls back to the manual form.
5. **Stated assumptions over false precision.** Routing split percentages, ignoring cache-write cost, and stacking batch on cached pricing are judgment calls, written down in `ARCHITECTURE.md` and `MODEL_TIERS.md`.

## Documentation

`ARCHITECTURE.md` · `BUILD_LOG.md` · `RETRO.md` · `TESTS.md` · `PRICING_SOURCES.md` · `MODEL_TIERS.md` · `PROMPTS.md` · `GTM.md` · `UNIT_ECONOMICS.md` · `CUSTOMER_CONVERSATIONS.md` · `LANDING_COPY.md` · `METRICS.md`
