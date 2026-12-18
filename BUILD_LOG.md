# BUILD LOG

## Day 1 — 2026-12-16
**Hours worked:** 8
**Shipped today:** Bootstrapped the Next.js TypeScript app, replaced the starter page, implemented the pure cost engine and fixture tests, and added the initial required documentation skeleton. Audited the repository, ran the baseline lint/typecheck/test/build checks, and established the final MVP architecture and implementation backlog.
**Learned:** Next.js 16 has Cache Components and route-level instant-navigation rules that differ from older App Router patterns. The cost engine is safer when downgrade, routing, caching, batch, and committed discount steps are represented explicitly rather than collapsed into one formula.
**Stuck on:** The public report route initially caused a build-time prerender error because dynamic route params were read outside a blocking route boundary. I resolved it by configuring the report page as `instant = false` and keeping the public snapshot self-contained or Supabase-backed.
**Tomorrow:** Complete real model catalog research, finish the intake and public-report routes, add end-to-end browser validation, and begin screenshots plus remaining documentation.

## Day 2 — 2026-12-17
**Hours worked:** 3
**Shipped today:** Added a sample-workload control with a two-line support-chat and nightly-classification example. Added typed sample fixtures and tests. Recorded the first real chat interview from Vijay, a Software Engineer at Citi India, and clearly separated it from invented validation scenarios.
**Learned:** The most important user need is not only a predicted saving; the report must show transparent calculations, model-wise costs, and the likely impact on performance and quality.
**Stuck on:** Two of the three required real customer conversations are still missing. Vijay's monthly spend and request volume remain undisclosed rather than estimated.
**Tomorrow:** Conduct two more interviews with people who directly manage LLM usage or billing, add their verified notes, and remove all remaining invented sample conversation entries from the final evidence section.

## Day 3 — 2026-12-18
**Hours worked:** 2
**Shipped today:** Added a visible official-pricing link to every model comparison card, based on the first real interview feedback that recommendations need transparent evidence. Recorded the first real interview in the required customer-conversation document.
**Learned:** Enterprise users are often not the direct owners of API billing, so a report must be shareable upstream and make pricing sources, assumptions, and quality trade-offs easy to verify.
**Stuck on:** Two of the three required real interviews are still missing. Supabase, OpenAI, and Resend credentials should only be configured after the real usage interview flow is complete.
**Tomorrow:** Conduct two more real interviews, add them to the conversation document, remove invented quotations from the final evidence section, and re-run all checks.

## Day 4 — 2026-12-19
**Hours worked:** 0
**Shipped today:** Not started yet; this is an honest future-day placeholder.
**Learned:** No work recorded.
**Stuck on:** Nothing yet.
**Tomorrow:** Finish real screenshots, demo video, and deployment.

## Day 5 — 2026-12-20
**Hours worked:** 0
**Shipped today:** Not started yet; this is an honest future-day placeholder.
**Learned:** No work recorded.
**Stuck on:** Nothing yet.
**Tomorrow:** Full submission audit and fixes.

## Day 6 — 2026-12-21
**Hours worked:** 0
**Shipped today:** Not started yet; this is an honest future-day placeholder.
**Learned:** No work recorded.
**Stuck on:** Nothing yet.
**Tomorrow:** Submit before 11:59 PM IST and verify the deployed URL.
