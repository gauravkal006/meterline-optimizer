# TESTS

Run all tests with `npm test`. Run the same lint, typecheck, test chain as CI with `npm run lint && npm run typecheck && npm test`.

| File | Test | What it covers | Run |
|---|---|---|---|
| src/lib/sanity.test.ts | works | Vitest setup | npm test |
| src/lib/engine/analyze.test.ts | computes baseline monthly cost | Per-token cost math | npm test |
| src/lib/engine/analyze.test.ts | downgrades to cheapest model meeting the tier | Downgrade lever | npm test |
| src/lib/engine/analyze.test.ts | never downgrades a must-stay-frontier line | Quality requirement respected | npm test |
| src/lib/engine/analyze.test.ts | prices caching on the recommended model | Caching uses the replacement model's rates | npm test |
| src/lib/engine/analyze.test.ts | lever savings sum exactly to total savings | No double-counting | npm test |
| src/lib/engine/analyze.test.ts | gives zero batch savings when nothing can wait | Batch edge case | npm test |
| src/lib/engine/analyze.test.ts | reports an already-efficient setup honestly | Low-savings band | npm test |
| src/lib/intake/schema.test.ts | accepts a complete structured workload | Valid LLM JSON | npm test |
| src/lib/intake/schema.test.ts | rejects invalid task and share values | Invalid LLM JSON fallback | npm test |
| src/lib/intake/schema.test.ts | rejects an empty workload | Empty extraction fallback | npm test |
| src/lib/pricing/catalog.test.ts | contains all six required providers | Provider coverage | npm test |
| src/lib/pricing/catalog.test.ts | includes tier coverage for each provider | Flagship/mid/small coverage | npm test |
| src/lib/pricing/catalog.test.ts | includes source and check date | Price traceability | npm test |
| src/lib/workload/sample.test.ts | produces a complete two-line report | Day 3 sample-data flow | npm test |
| src/lib/workload/sample.test.ts | separates chat and batchable classification | Sample workload edge coverage | npm test |
