import type { ModelPricing } from "./types";

export interface CostOptions {
  cache?: boolean;
  batch?: boolean;
  cachedShare?: number;
  batchShare?: number;
}

/** Monthly cost of `requests` requests on one model. Pure and deterministic. */
export function lineCost(
  model: ModelPricing,
  requests: number,
  inputTokens: number,
  outputTokens: number,
  opts: CostOptions = {},
): number {
  const cachedTokens =
    opts.cache && model.cacheReadPerM !== null
      ? inputTokens * (opts.cachedShare ?? 0)
      : 0;
  const cacheRate = model.cacheReadPerM ?? 0;

  const perRequest =
    ((inputTokens - cachedTokens) * model.inputPerM +
      cachedTokens * cacheRate +
      outputTokens * model.outputPerM) /
    1_000_000;

  const batchedFraction =
    opts.batch && model.batchDiscount !== null ? (opts.batchShare ?? 0) : 0;
  const multiplier = 1 - batchedFraction * (model.batchDiscount ?? 0);

  return requests * perRequest * multiplier;
}