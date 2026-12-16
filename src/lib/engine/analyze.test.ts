import { describe, it, expect } from "vitest";
import { analyzeLine, analyzeWorkload } from "./analyze";
import { lineCost } from "./cost";
import { FIXTURE_CATALOG, baseLine } from "./fixtures";
import type { LineResult, Lever } from "./types";

const [big] = FIXTURE_CATALOG;
const step = (r: LineResult, lever: Lever) =>
  r.steps.find((s) => s.lever === lever)!.savings;

describe("cost engine", () => {
  it("computes baseline monthly cost from per-token prices", () => {
    // 1000 req * (1000*$10/M + 500*$30/M) = 1000 * 0.025 = $25
    expect(lineCost(big, 1000, 1000, 500)).toBeCloseTo(25, 6);
  });

  it("downgrades to the cheapest model meeting the quality tier", () => {
    const r = analyzeLine({ ...baseLine, quality: "good_enough" }, FIXTURE_CATALOG);
    expect(r.recommendedModelId).toBe("mid");
  });

  it("never downgrades a must-stay-frontier line", () => {
    const r = analyzeLine({ ...baseLine, quality: "frontier" }, FIXTURE_CATALOG);
    expect(r.recommendedModelId).toBe("big");
    expect(step(r, "downgrade")).toBe(0);
    expect(step(r, "routing")).toBe(0);
  });

  it("prices caching on the recommended model, not the replaced one", () => {
    const r = analyzeLine(
      { ...baseLine, task: "classification", quality: "cheapest", cachedPrefixShare: 0.5 },
      FIXTURE_CATALOG,
    );
    expect(r.recommendedModelId).toBe("small");
    // Small: 500 cached tokens save 500*($0.5-$0.05)/M per request = $0.225 total
    expect(step(r, "caching")).toBeCloseTo(0.225, 6);
  });

  it("lever savings sum exactly to total savings (no double counting)", () => {
    const line = { ...baseLine, requestsPerMonth: 10000, inputTokens: 2000, cachedPrefixShare: 0.6, batchableShare: 0.5 };
    const r = analyzeLine(line, FIXTURE_CATALOG);
    const total = r.steps.reduce((s, x) => s + x.savings, 0);
    expect(total).toBeCloseTo(r.currentMonthly - r.optimisedMonthly, 6);
    expect(r.steps.every((s) => s.savings >= 0)).toBe(true);
  });

  it("gives zero batch savings when nothing can wait", () => {
    const r = analyzeLine({ ...baseLine, batchableShare: 0 }, FIXTURE_CATALOG);
    expect(step(r, "batch")).toBe(0);
  });

  it("reports an already-efficient setup honestly as low savings", () => {
    const efficient = { ...baseLine, modelId: "small", task: "classification" as const, quality: "cheapest" as const };
    const r = analyzeLine(efficient, FIXTURE_CATALOG);
    expect(step(r, "downgrade") + step(r, "routing") + step(r, "caching") + step(r, "batch")).toBe(0);
    expect(analyzeWorkload([efficient], FIXTURE_CATALOG).band).toBe("low");
  });
});