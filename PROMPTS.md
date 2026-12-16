# PROMPTS

## Plain-English workload extraction

The full server prompt is in `src/app/api/intake/route.ts`. It is versioned as code and uses the exact catalog values.

```text
Extract the user's LLM workload into JSON. Return only JSON with this shape:
{"lines":[{"provider":"OpenAI","modelId":"gpt-4.1-mini","requestsPerMonth":40000,"inputTokens":1800,"outputTokens":350,"task":"chat","quality":"good_enough","cachedPrefixShare":0.35,"batchableShare":0,"inferred":["model","requests"]}]}

Allowed task values: chat, classification, summarisation, code, rag, agentic.
Allowed quality values: frontier, good_enough, cheapest.
Use exact modelId values from this catalog: <all CATALOG ids and names>.

Inference rules:
- Never invent a precise model, request volume, or token count. Mark uncertain fields in inferred.
- If a provider/model is not in the catalog, choose the closest exact catalog model and mark model.
- Convert plain-language quantities to monthly values.
- Shared system prompt or long repeated context means cachedPrefixShare at least 0.2.
- Nightly jobs are often batchable at 1.0, but mark batchableShare inferred unless the user clearly says it can wait.
- Keep cachedPrefixShare and batchableShare between 0 and 1.
- Maximum 20 lines.

User description:
<1–4,000 characters, supplied by the visitor>
```

The system message is “You extract structured workload fields. Output valid JSON only.” Temperature is zero and the provider JSON mode is requested. The route also uses a 12-second abort and 4,000-character input limit.

## Output schema

```ts
const workloadIntakeSchema = z.object({
  lines: z.array(z.object({
    provider: z.string().min(1).max(40),
    modelId: z.string().min(1).max(80),
    requestsPerMonth: z.number().int().min(1).max(100000000),
    inputTokens: z.number().int().min(1).max(1000000),
    outputTokens: z.number().int().min(1).max(1000000),
    task: z.enum(["chat", "classification", "summarisation", "code", "rag", "agentic"]),
    quality: z.enum(["frontier", "good_enough", "cheapest"]),
    cachedPrefixShare: z.number().min(0).max(1),
    batchableShare: z.number().min(0).max(1),
    inferred: z.array(z.string()).optional()
  })).min(1).max(20)
});
```

After Zod validation, server code verifies every `modelId` exists in the real catalog. The UI adds an `inferred` badge and lets the user edit every field before calculation.

## Why this prompt

I gave the model exact enum values and exact catalog IDs so it cannot invent arbitrary task types or models. It receives the user's description only, not cost data or secrets. It is told to mark uncertain fields because token counts and traffic shares are often estimates. JSON mode plus Zod is a second boundary; Zod catches shape/number errors and the catalog check catches unknown models.

## What did not work

An early prompt without exact model IDs produced common names such as “GPT-4-class” and “Claude mid-tier,” which are ambiguous in the cost engine. I replaced names with a catalog block and a second model-ID check. An early version also trusted omitted token counts as zero. It now marks missing fields and uses conservative review values rather than silently calculating from guessed data.
