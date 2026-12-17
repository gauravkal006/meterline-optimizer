import { describe, expect, it } from "vitest";
import { analyzeWorkload } from "../engine/analyze";
import { CATALOG } from "../pricing/catalog";
import { SAMPLE_WORKLOAD_LINES } from "./sample";

describe("sample workload", () => {
  it("produces a complete report for the two-line demo", () => {
    const result = analyzeWorkload(SAMPLE_WORKLOAD_LINES, CATALOG);

    expect(result.lines).toHaveLength(2);
    expect(result.currentMonthly).toBeGreaterThan(0);
    expect(result.optimisedMonthly).toBeGreaterThanOrEqual(0);
    expect(result.annualSavings).toBeGreaterThanOrEqual(0);
  });

  it("contains one online chat and one batchable classification line", () => {
    expect(SAMPLE_WORKLOAD_LINES[0].task).toBe("chat");
    expect(SAMPLE_WORKLOAD_LINES[0].batchableShare).toBe(0);
    expect(SAMPLE_WORKLOAD_LINES[1].task).toBe("classification");
    expect(SAMPLE_WORKLOAD_LINES[1].batchableShare).toBe(1);
  });
});
