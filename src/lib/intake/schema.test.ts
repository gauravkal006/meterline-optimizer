import { describe, expect, it } from "vitest";
import { workloadIntakeSchema } from "./schema";

describe("LLM intake schema", () => {
  it("accepts a complete structured workload", () => {
    const result = workloadIntakeSchema.safeParse({
      lines: [{
        provider: "OpenAI",
        modelId: "gpt-4.1-mini",
        requestsPerMonth: 40000,
        inputTokens: 1800,
        outputTokens: 350,
        task: "chat",
        quality: "good_enough",
        cachedPrefixShare: 0.35,
        batchableShare: 0,
        inferred: ["inputTokens", "outputTokens"],
      }],
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid task and share values", () => {
    const result = workloadIntakeSchema.safeParse({
      lines: [{
        provider: "OpenAI",
        modelId: "gpt-4.1-mini",
        requestsPerMonth: 40,
        inputTokens: 100,
        outputTokens: 50,
        task: "translation",
        quality: "good_enough",
        cachedPrefixShare: 1.5,
        batchableShare: -0.1,
      }],
    });
    expect(result.success).toBe(false);
  });

  it("rejects an empty workload", () => {
    expect(workloadIntakeSchema.safeParse({ lines: [] }).success).toBe(false);
  });
});
