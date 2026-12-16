import type { ModelPricing, QualityTier, TaskType, WorkloadLine } from "./types";

const allTasks = (t: QualityTier): Record<TaskType, QualityTier> => ({
  chat: t, classification: t, summarisation: t, code: t, rag: t, agentic: t,
});

const base = { provider: "TestCo", sourceUrl: "fixture", checkedOn: "n/a" };

export const FIXTURE_CATALOG: ModelPricing[] = [
  { ...base, id: "big", name: "Big", inputPerM: 10, outputPerM: 30, cacheReadPerM: 1, batchDiscount: 0.5, tiers: allTasks(1) },
  { ...base, id: "mid", name: "Mid", inputPerM: 3, outputPerM: 9, cacheReadPerM: 0.3, batchDiscount: 0.5, tiers: allTasks(2) },
  { ...base, id: "small", name: "Small", inputPerM: 0.5, outputPerM: 1.5, cacheReadPerM: 0.05, batchDiscount: 0.5, tiers: allTasks(3) },
];

export const baseLine: WorkloadLine = {
  id: "line-1",
  modelId: "big",
  requestsPerMonth: 1000,
  inputTokens: 1000,
  outputTokens: 500,
  task: "chat",
  quality: "good_enough",
  cachedPrefixShare: 0,
  batchableShare: 0,
};