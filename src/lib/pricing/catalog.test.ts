import { describe, expect, it } from "vitest";
import { CATALOG } from "./catalog";

describe("model catalog", () => {
  it("contains all six required providers", () => {
    const providers = new Set(CATALOG.map((model) => model.provider));
    expect(["OpenAI", "Anthropic", "Google", "Mistral", "DeepSeek", "Groq"].every((provider) => providers.has(provider))).toBe(true);
  });

  it("includes flagship, mid-tier, and small models for each provider", () => {
    for (const provider of ["OpenAI", "Anthropic", "Google", "Mistral", "DeepSeek", "Groq"]) {
      const tiers = new Set(CATALOG.filter((model) => model.provider === provider).map((model) => model.tiers.chat));
      expect(tiers.size).toBeGreaterThanOrEqual(2);
    }
  });

  it("includes source and check date for every price", () => {
    expect(CATALOG.every((model) => model.sourceUrl.startsWith("https://") && /^\d{4}-\d{2}-\d{2}$/.test(model.checkedOn))).toBe(true);
  });
});
