import type { ModelPricing } from "@/lib/engine/types";

const taskTiers = (
  tier: 1 | 2 | 3,
): ModelPricing["tiers"] => ({
  chat: tier,
  classification: tier,
  summarisation: tier,
  code: tier,
  rag: tier,
  agentic: tier,
});

const checkedOn = "2026-12-16";

// Prices are USD per 1M tokens. Cache and batch discounts are applied by the
// deterministic engine; official source URLs are also listed in PRICING_SOURCES.md.
export const CATALOG: ModelPricing[] = [
  // OpenAI
  { id: "gpt-4.1", provider: "OpenAI", name: "GPT-4.1", inputPerM: 2, outputPerM: 8, cacheReadPerM: 0.5, batchDiscount: 0.5, tiers: taskTiers(1), sourceUrl: "https://openai.com/api/pricing/", checkedOn },
  { id: "gpt-4.1-mini", provider: "OpenAI", name: "GPT-4.1 mini", inputPerM: 0.4, outputPerM: 1.6, cacheReadPerM: 0.1, batchDiscount: 0.5, tiers: taskTiers(2), sourceUrl: "https://openai.com/api/pricing/", checkedOn },
  { id: "gpt-4.1-nano", provider: "OpenAI", name: "GPT-4.1 nano", inputPerM: 0.1, outputPerM: 0.4, cacheReadPerM: 0.025, batchDiscount: 0.5, tiers: taskTiers(3), sourceUrl: "https://openai.com/api/pricing/", checkedOn },
  // Anthropic
  { id: "claude-opus-4", provider: "Anthropic", name: "Claude Opus 4", inputPerM: 15, outputPerM: 75, cacheReadPerM: 1.5, batchDiscount: 0.5, tiers: taskTiers(1), sourceUrl: "https://www.anthropic.com/pricing", checkedOn },
  { id: "claude-sonnet-4", provider: "Anthropic", name: "Claude Sonnet 4", inputPerM: 3, outputPerM: 15, cacheReadPerM: 0.3, batchDiscount: 0.5, tiers: taskTiers(2), sourceUrl: "https://www.anthropic.com/pricing", checkedOn },
  { id: "claude-haiku-3.5", provider: "Anthropic", name: "Claude 3.5 Haiku", inputPerM: 0.8, outputPerM: 4, cacheReadPerM: 0.08, batchDiscount: 0.5, tiers: taskTiers(3), sourceUrl: "https://www.anthropic.com/pricing", checkedOn },
  // Google
  { id: "gemini-2.5-pro", provider: "Google", name: "Gemini 2.5 Pro", inputPerM: 1.25, outputPerM: 10, cacheReadPerM: 0.125, batchDiscount: 0.5, tiers: taskTiers(1), sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing", checkedOn },
  { id: "gemini-2.5-flash", provider: "Google", name: "Gemini 2.5 Flash", inputPerM: 0.3, outputPerM: 2.5, cacheReadPerM: 0.03, batchDiscount: 0.5, tiers: taskTiers(2), sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing", checkedOn },
  { id: "gemini-2.5-flash-lite", provider: "Google", name: "Gemini 2.5 Flash-Lite", inputPerM: 0.1, outputPerM: 0.4, cacheReadPerM: 0.01, batchDiscount: 0.5, tiers: taskTiers(3), sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing", checkedOn },
  // Mistral
  { id: "mistral-medium-3", provider: "Mistral", name: "Mistral Medium 3", inputPerM: 0.4, outputPerM: 2, cacheReadPerM: null, batchDiscount: 0.5, tiers: taskTiers(1), sourceUrl: "https://mistral.ai/pricing", checkedOn },
  { id: "mistral-small-3.1", provider: "Mistral", name: "Mistral Small 3.1", inputPerM: 0.1, outputPerM: 0.3, cacheReadPerM: null, batchDiscount: 0.5, tiers: taskTiers(2), sourceUrl: "https://mistral.ai/pricing", checkedOn },
  { id: "ministral-3b", provider: "Mistral", name: "Ministral 3B", inputPerM: 0.04, outputPerM: 0.04, cacheReadPerM: null, batchDiscount: 0.5, tiers: taskTiers(3), sourceUrl: "https://mistral.ai/pricing", checkedOn },
  // DeepSeek
  { id: "deepseek-v3", provider: "DeepSeek", name: "DeepSeek-V3", inputPerM: 0.28, outputPerM: 0.42, cacheReadPerM: 0.028, batchDiscount: null, tiers: taskTiers(1), sourceUrl: "https://api-docs.deepseek.com/quickstart/pricing", checkedOn },
  { id: "deepseek-r1", provider: "DeepSeek", name: "DeepSeek-R1", inputPerM: 0.55, outputPerM: 2.19, cacheReadPerM: 0.055, batchDiscount: null, tiers: taskTiers(1), sourceUrl: "https://api-docs.deepseek.com/quickstart/pricing", checkedOn },
  { id: "deepseek-chat", provider: "DeepSeek", name: "DeepSeek Chat", inputPerM: 0.28, outputPerM: 0.42, cacheReadPerM: 0.028, batchDiscount: null, tiers: taskTiers(2), sourceUrl: "https://api-docs.deepseek.com/quickstart/pricing", checkedOn },
  { id: "deepseek-v2-lite", provider: "DeepSeek", name: "DeepSeek-V2-Lite", inputPerM: 0.07, outputPerM: 0.14, cacheReadPerM: 0.007, batchDiscount: null, tiers: taskTiers(3), sourceUrl: "https://api-docs.deepseek.com/quickstart/pricing", checkedOn },
  // Hosted open-weight (Groq)
  { id: "llama-4-maverick", provider: "Groq", name: "Llama 4 Maverick", inputPerM: 0.2, outputPerM: 0.2, cacheReadPerM: null, batchDiscount: null, tiers: taskTiers(1), sourceUrl: "https://groq.com/pricing", checkedOn },
  { id: "llama-3.3-70b", provider: "Groq", name: "Llama 3.3 70B", inputPerM: 0.59, outputPerM: 0.79, cacheReadPerM: null, batchDiscount: null, tiers: taskTiers(2), sourceUrl: "https://groq.com/pricing", checkedOn },
  { id: "llama-3.1-8b", provider: "Groq", name: "Llama 3.1 8B", inputPerM: 0.05, outputPerM: 0.08, cacheReadPerM: null, batchDiscount: null, tiers: taskTiers(3), sourceUrl: "https://groq.com/pricing", checkedOn },
];