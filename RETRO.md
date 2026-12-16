# RETRO

## 1. Hardest bug

The hardest bug was a production build failure on the dynamic `/report/[id]` route. The page was built with normal Next.js assumptions, but Cache Components in Next.js 16 rejects uncached dynamic params outside an appropriate blocking boundary during prerendering. I first suspected a storage or Supabase issue because the report API was the last new server feature, and I temporarily considered moving the report page to a client-only shell. I tried the build after that suspicion and read the exact Next.js error and route docs; the problem was route instant-navigation validation, not data storage. The fix was to mark the report page `instant = false`, keep public snapshot lookup in the server render, and preserve a self-contained fallback ID for deployments without Supabase. I also removed an invalid `instant` export from the OG route, whose route type does not accept that page config. The build now succeeds, while public report rendering remains dynamic and shareable.

## 2. Decision reversed

I initially considered an OpenAI SDK abstraction for every external integration. I reversed that decision after the build stayed small and TypeScript validation became the more important boundary. Native `fetch` calls to OpenAI, Supabase, and Resend avoid extra SDKs and keep server-only secrets explicit. The trade-off is more manual response handling, but a direct REST route makes timeout, status, fallback, and environment behavior easier to inspect. I also reversed an early plan to encode email in the public report ID. Public report snapshots now contain only models, volumes, task names, and savings; lead fields use separate POST data. That change came from the brief's explicit requirement to strip personal fields from public links.

## 3. Intake prompt evolution

The first prompt was free-form and asked for “model, volume, token counts, task, quality, cache and batch.” It failed on an input such as “GPT-4-class support bot, about 40k chats a month, long system prompt, nightly job tags 200k tickets.” It returned a plausible provider name and a model alias, but the catalog could not calculate it safely. I changed the prompt to include exact `modelId` values, exact enum values, a maximum line count, and monthly conversion rules. I now ask it to mark uncertain fields and return JSON mode. Zod validates types and ranges, then server code verifies every model ID against the catalog. The UI lets a human review and edit all extracted fields before calculation. The prompt is conservative rather than pretending to know missing token counts.

## 4. AI coding tools

I used GitHub Copilot and the provided coding environment for scaffolding, bulk documentation, route implementation, and test design. I did not trust generated Next.js APIs without reading the installed Next.js documentation, because the project uses Next.js 16 and its Cache Components behavior differs from older versions. Copilot also proposed a public report implementation that stored lead fields alongside the report snapshot. I caught that and separated private lead data from the public snapshot. I used the build, lint, typecheck, and Vitest as independent checks rather than trusting generated code. The engine and tests remain plain TypeScript; only intake is delegated to the LLM.

## 5. Self-rating

**Discipline: 7/10.** The repository has a clear build log and conventional commit activity, but the final submission should not be rated above this until all six day entries, interviews, screenshots, and deployment evidence are complete.

**Code quality: 8/10.** The cost engine and Zod boundaries are typed and testable. The remaining improvement is stronger integration-test coverage around storage and live provider fallbacks.

**Design sense: 7/10.** The app uses a restrained, screenshot-friendly interface with clear headline numbers and public report patterns. Browser review is still needed to tune mobile spacing and long text.

**Problem-solving: 8/10.** The implementation separates AI intake from deterministic math and treats invalid provider output as a fallback, not a fatal flow.

**Product thinking: 7/10.** The lead funnel and public sharing loop are designed, but real customer conversations must still validate the assumptions and change the product rather than only support it.
