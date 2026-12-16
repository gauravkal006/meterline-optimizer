import { CATALOG } from "@/lib/pricing/catalog";
import { workloadIntakeSchema } from "@/lib/intake/schema";
import { canSpendDaily, clientIp, rateLimit } from "@/lib/server/limits";

export async function POST(request: Request) {
  const ip = clientIp(request);
  const limit = rateLimit(`intake:${ip}`, 10, 60 * 60 * 1000);
  if (!limit.allowed) {
    return Response.json(
      { message: "Intake rate limit reached. Try again later or use the manual form." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  if (!canSpendDaily(0.004).allowed) {
    return Response.json(
      { message: "The AI daily spend limit was reached. The manual form is still available." },
      { status: 503 },
    );
  }

  const body = await request.json().catch(() => null);
  const description = typeof body?.description === "string" ? body.description.trim() : "";
  if (!description || description.length > 4000) {
    return Response.json(
      { message: "Description must be between 1 and 4,000 characters." },
      { status: 400 },
    );
  }

  if (!process.env.OPENAI_API_KEY) {
    return Response.json(
      { message: "AI intake is not configured. Use the manual form." },
      { status: 503 },
    );
  }

  const modelCatalog = CATALOG.map((model) =>
    `${model.id}: ${model.provider} ${model.name}`,
  ).join("\n");
  const prompt = `Extract the user's LLM workload into JSON. Return only JSON with this shape:
{"lines":[{"provider":"OpenAI","modelId":"gpt-4.1-mini","requestsPerMonth":40000,"inputTokens":1800,"outputTokens":350,"task":"chat","quality":"good_enough","cachedPrefixShare":0.35,"batchableShare":0,"inferred":["model","requests"]}]}

Allowed task values: chat, classification, summarisation, code, rag, agentic.
Allowed quality values: frontier, good_enough, cheapest.
Use exact modelId values from this catalog:
${modelCatalog}

Inference rules:
- Never invent a precise model, request volume, or token count. Mark uncertain fields in inferred.
- If a provider/model is not in the catalog, choose the closest exact catalog model and mark model.
- Convert plain-language quantities to monthly values.
- Shared system prompt or long repeated context means cachedPrefixShare at least 0.2.
- Nightly jobs are often batchable at 1.0, but mark batchableShare inferred unless the user clearly says it can wait.
- Keep cachedPrefixShare and batchableShare between 0 and 1.
- Maximum 20 lines.

User description:\n${description}`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12_000);
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      signal: controller.signal,
      body: JSON.stringify({
        model: "gpt-4.1-mini",
        temperature: 0,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: "You extract structured workload fields. Output valid JSON only." },
          { role: "user", content: prompt },
        ],
      }),
    });
    clearTimeout(timeout);
    if (!response.ok) throw new Error("LLM request failed.");
    const completion = await response.json();
    const raw = completion.choices?.[0]?.message?.content;
    const parsed = workloadIntakeSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) throw new Error("LLM returned invalid workload data.");
    const validLines = parsed.data.lines.map((line) =>
      CATALOG.some((model) => model.id === line.modelId)
        ? line
        : null,
    );
    if (validLines.some((line) => line === null)) {
      throw new Error("LLM returned an unknown model.");
    }
    return Response.json({
      lines: validLines,
      warning: "Extracted fields are shown below. Review anything marked Inferred before calculating.",
    });
  } catch {
    return Response.json(
      { message: "AI intake timed out or returned invalid data. The manual form is ready." },
      { status: 502 },
    );
  }
}
