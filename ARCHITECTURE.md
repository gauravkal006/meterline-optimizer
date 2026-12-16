# ARCHITECTURE

## System diagram

```mermaid
flowchart LR
  U[Visitor] --> P[Next.js App Router UI]
  P -->|Saved in browser| LS[(localStorage)]
  P -->|POST description| I[/api/intake]
  I -->|Bounded prompt| O[OpenAI API]
  O --> I
  I -->|Zod-validated lines| P
  P --> E[Deterministic cost engine]
  E --> R[Workload result]
  R -->|POST snapshot| RP[/api/reports]
  RP -->|Public snapshot| SB[(Supabase Postgres)]
  R -->|Email + snapshot| L[/api/leads]
  L --> SB
  L -->|Transactional email| RE[Resend]
  RP --> URL[/report/:id]
  URL --> OG[/opengraph-image]
```

## Data flow

The visitor enters text or edits manual fields. Plain-English text is limited to 4,000 characters and sent to `/api/intake`; the server adds the exact model catalog and a temperature-zero extraction prompt. The OpenAI response is parsed as JSON, validated against Zod, and checked against the catalog a second time. Unknown models or malformed output produce a clear fallback to the manual form. Extracted values are marked as inferred where appropriate.

No LLM response enters the cost engine before review. The browser turns the approved lines into `WorkloadLine` objects and passes them to `analyzeWorkload`. That pure function applies the fixed sequence downgrade, routing, caching, batch, then the 20% committed discount. Every line's lever values are the difference between the cost immediately before and after each stage, so no cache or batch benefit is credited to a model that the downgrade or routing stage replaced.

The UI creates a public snapshot containing only model names, volumes, task labels, and monetary values. It posts the snapshot to `/api/reports`, then directs the user to `/report/:id`. Lead forms post their own email and optional fields to `/api/leads`; the public URL contains no lead data. Supabase REST stores leads and reports when configured. The fallback report encoding keeps the assignment demo usable without secrets.

## Why Next.js and TypeScript

Next.js App Router gives a single deployment for the interactive client, server routes, public report pages, and dynamic Open Graph images. TypeScript catches workload and pricing schema mistakes early. Zod provides runtime validation at the AI and API boundaries. Tailwind-compatible CSS and Vitest keep the MVP lightweight and testable. Supabase and Resend use official REST APIs rather than private SDK secrets in the browser.

## Cost and latency bounds

Intake is capped at 4,000 characters, 20 workload lines, a 12-second abort, and 10 calls per IP per hour. An estimated daily spend counter starts at a conservative $0.004 per call and defaults to a $5/day LLM cap. In production, also set a provider dashboard budget lower than or equal to $5/day. Lead and report routes are separately capped per IP. The UI normally needs one short OpenAI call; every later action is local or deterministic. When the key, provider, or cap is unavailable, the manual form remains fully usable.

## Scaling to 10,000 reports a day

Replace process-memory limits with Upstash Redis or Supabase RPC counters, enforce provider budgets in the provider account, and add a queue only for email. Add a read-through cache for public reports, use Supabase Row Level Security, sign report IDs, and separate public and private tables. Move catalog/pricing data to versioned database records with a change feed, add CDN caching for public reports and OG images, and add synthetic tests for the exact 11 cost stages. At this volume, tenant-safe rate limiting, Supabase connection pooling, structured logs, alerting, and provider-cost monitoring become the main concerns.
