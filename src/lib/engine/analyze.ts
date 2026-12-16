import { lineCost, type CostOptions } from "./cost";
import type {
  Lever,
  LineResult,
  ModelPricing,
  QualityRequirement,
  QualityTier,
  TaskType,
  WorkloadLine,
  WorkloadResult,
} from "./types";

export const COMMITTED_DISCOUNT = 0.2; // Meterline flat 20% off list price

/** Share of requests assumed "easy" enough for the small model. Judgment call: document in ARCHITECTURE.md. */
export const ROUTING_SPLIT: Record<TaskType, number> = {
  classification: 0, // downgrade already handles this task
  chat: 0.4,
  summarisation: 0.3,
  rag: 0.3,
  code: 0.2,
  agentic: 0.1,
};

const MAX_TIER: Record<QualityRequirement, QualityTier> = {
  frontier: 1,
  good_enough: 2,
  cheapest: 3,
};

interface Portion {
  model: ModelPricing;
  share: number;
}

function cheapestFor(models: ModelPricing[], line: WorkloadLine): ModelPricing {
  const price = (m: ModelPricing) =>
    lineCost(m, 1, line.inputTokens, line.outputTokens);
  return models.reduce((best, m) => (price(m) < price(best) ? m : best));
}

export function analyzeLine(
  line: WorkloadLine,
  catalog: ModelPricing[],
): LineResult {
  const current = catalog.find((m) => m.id === line.modelId);
  if (!current) throw new Error(`Unknown model: ${line.modelId}`);

  const cost = (portions: Portion[], opts: CostOptions = {}) =>
    portions.reduce(
      (sum, p) =>
        sum +
        lineCost(
          p.model,
          line.requestsPerMonth * p.share,
          line.inputTokens,
          line.outputTokens,
          {
            cachedShare: line.cachedPrefixShare,
            batchShare: line.batchableShare,
            ...opts,
          },
        ),
      0,
    );

  // Stage 0: baseline
  const base = cost([{ model: current, share: 1 }]);

  // Stage 1: downgrade to the cheapest model meeting the quality need
  const eligible = catalog.filter(
    (m) => m.tiers[line.task] <= MAX_TIER[line.quality],
  );
  const bestEligible = eligible.length ? cheapestFor(eligible, line) : current;
  const target =
    cost([{ model: bestEligible, share: 1 }]) < base ? bestEligible : current;
  const afterDowngrade = cost([{ model: target, share: 1 }]);

  // Stage 2: routing, a share of easy requests goes to the cheapest model
  const split = line.quality === "frontier" ? 0 : ROUTING_SPLIT[line.task];
  const small = cheapestFor(catalog, line);
  const routed =
    split > 0 &&
    small.id !== target.id &&
    lineCost(small, 1, line.inputTokens, line.outputTokens) <
      lineCost(target, 1, line.inputTokens, line.outputTokens);
  const portions: Portion[] = routed
    ? [
        { model: small, share: split },
        { model: target, share: 1 - split },
      ]
    : [{ model: target, share: 1 }];
  const afterRouting = cost(portions);

  // Stage 3: caching, applied only to models that actually serve traffic
  const afterCaching = cost(portions, { cache: true });

  // Stage 4: batch on the batchable share, on top of cached pricing
  const afterBatch = cost(portions, { cache: true, batch: true });

  // Stage 5: Meterline committed capacity, flat discount on what's left
  const afterCommitted = afterBatch * (1 - COMMITTED_DISCOUNT);

  const steps = [
    { lever: "downgrade", savings: base - afterDowngrade, note: `Move to ${target.name}` },
    { lever: "routing", savings: afterDowngrade - afterRouting, note: routed ? `Route ${split * 100}% of easy requests to ${small.name}` : "No routing benefit" },
    { lever: "caching", savings: afterRouting - afterCaching, note: "Cache the repeated prefix" },
    { lever: "batch", savings: afterCaching - afterBatch, note: "Batch the share that can wait 24h" },
    { lever: "committed", savings: afterBatch - afterCommitted, note: "Meterline 20% committed-use discount" },
  ] satisfies { lever: Lever; savings: number; note: string }[];

  return {
    lineId: line.id,
    currentModelId: current.id,
    recommendedModelId: target.id,
    routedToModelId: routed ? small.id : null,
    routedShare: routed ? split : 0,
    currentMonthly: base,
    optimisedMonthly: afterCommitted,
    steps,
  };
}

export function analyzeWorkload(
  lines: WorkloadLine[],
  catalog: ModelPricing[],
): WorkloadResult {
  const results = lines.map((l) => analyzeLine(l, catalog));
  const sum = (f: (r: LineResult) => number) =>
    results.reduce((s, r) => s + f(r), 0);

  const leverTotals: Record<Lever, number> = {
    downgrade: 0, routing: 0, caching: 0, batch: 0, committed: 0,
  };
  for (const r of results)
    for (const s of r.steps) leverTotals[s.lever] += s.savings;

  const currentMonthly = sum((r) => r.currentMonthly);
  const optimisedMonthly = sum((r) => r.optimisedMonthly);
  const monthlySavings = currentMonthly - optimisedMonthly;

  return {
    lines: results,
    currentMonthly,
    optimisedMonthly,
    monthlySavings,
    annualSavings: monthlySavings * 12,
    leverTotals,
    band: monthlySavings > 1000 ? "high" : monthlySavings < 50 ? "low" : "medium",
  };
}