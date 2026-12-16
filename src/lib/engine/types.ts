export type TaskType =
  | "chat"
  | "classification"
  | "summarisation"
  | "code"
  | "rag"
  | "agentic";

export type QualityRequirement = "frontier" | "good_enough" | "cheapest";

/** 1 = frontier quality, 2 = mid, 3 = small/cheap. Per model, per task. */
export type QualityTier = 1 | 2 | 3;

export type Lever = "downgrade" | "routing" | "caching" | "batch" | "committed";

export interface ModelPricing {
  id: string;
  provider: string;
  name: string;
  inputPerM: number; // USD per 1M input tokens
  outputPerM: number; // USD per 1M output tokens
  cacheReadPerM: number | null; // null = provider has no cache pricing
  batchDiscount: number | null; // 0.5 = 50% off, null = no batch API
  tiers: Record<TaskType, QualityTier>;
  sourceUrl: string; // official pricing page
  checkedOn: string; // YYYY-MM-DD
}

export interface WorkloadLine {
  id: string;
  modelId: string;
  requestsPerMonth: number;
  inputTokens: number;
  outputTokens: number;
  task: TaskType;
  quality: QualityRequirement;
  cachedPrefixShare: number; // 0..1 of input tokens
  batchableShare: number; // 0..1 of requests
}

export interface LeverStep {
  lever: Lever;
  savings: number; // USD per month, always >= 0
  note: string;
}

export interface LineResult {
  lineId: string;
  currentModelId: string;
  recommendedModelId: string;
  routedToModelId: string | null;
  routedShare: number;
  currentMonthly: number;
  optimisedMonthly: number;
  steps: LeverStep[];
}

export interface WorkloadResult {
  lines: LineResult[];
  currentMonthly: number;
  optimisedMonthly: number;
  monthlySavings: number;
  annualSavings: number;
  leverTotals: Record<Lever, number>;
  band: "high" | "medium" | "low"; // >1000, 50-1000, <50 USD/month
}