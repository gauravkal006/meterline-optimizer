import type { WorkloadLine } from "@/lib/engine/types";

export const SAMPLE_DESCRIPTION =
  "We run a support chat assistant on GPT-4.1 mini for about 40,000 chats a month with long repeated system prompts. We also run a nightly classification job on Claude 3.5 Haiku that tags 200,000 tickets.";

export const SAMPLE_WORKLOAD_LINES: WorkloadLine[] = [
  {
    id: "sample-support-chat",
    modelId: "gpt-4.1-mini",
    requestsPerMonth: 40_000,
    inputTokens: 1_800,
    outputTokens: 350,
    task: "chat",
    quality: "good_enough",
    cachedPrefixShare: 0.35,
    batchableShare: 0,
  },
  {
    id: "sample-ticket-tags",
    modelId: "claude-haiku-3.5",
    requestsPerMonth: 200_000,
    inputTokens: 700,
    outputTokens: 80,
    task: "classification",
    quality: "cheapest",
    cachedPrefixShare: 0.15,
    batchableShare: 1,
  },
];
