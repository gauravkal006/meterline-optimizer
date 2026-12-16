import { z } from "zod";

export const taskTypes = [
  "chat",
  "classification",
  "summarisation",
  "code",
  "rag",
  "agentic",
] as const;

export const qualityRequirements = [
  "frontier",
  "good_enough",
  "cheapest",
] as const;

export const workloadLineSchema = z.object({
  provider: z.string().trim().min(1).max(40),
  modelId: z.string().trim().min(1).max(80),
  requestsPerMonth: z.number().int().min(1).max(100_000_000),
  inputTokens: z.number().int().min(1).max(1_000_000),
  outputTokens: z.number().int().min(1).max(1_000_000),
  task: z.enum(taskTypes),
  quality: z.enum(qualityRequirements),
  cachedPrefixShare: z.number().min(0).max(1),
  batchableShare: z.number().min(0).max(1),
  inferred: z.array(z.string()).optional(),
});

export const workloadIntakeSchema = z.object({
  lines: z.array(workloadLineSchema).min(1).max(20),
});

export type ValidatedWorkloadLine = z.infer<typeof workloadLineSchema>;
export type ValidatedWorkloadIntake = z.infer<typeof workloadIntakeSchema>;
