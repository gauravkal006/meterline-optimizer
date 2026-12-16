const buckets = new Map<string, { count: number; resetAt: number }>();
const spend = new Map<string, { usd: number; resetAt: number }>();

export function clientIp(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}

export function rateLimit(
  key: string,
  limit: number,
  windowMs: number,
): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }
  if (bucket.count >= limit) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil((bucket.resetAt - now) / 1000),
    };
  }
  bucket.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}

export function canSpendDaily(estimatedUsd: number): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  const now = Date.now();
  const key = "llm-daily-estimated";
  const cap = Number(process.env.LLM_DAILY_USD_CAP ?? "5");
  const existing = spend.get(key);
  if (!existing || existing.resetAt <= now) {
    spend.set(key, { usd: estimatedUsd, resetAt: now + 24 * 60 * 60 * 1000 } as { usd: number; resetAt: number });
    return { allowed: estimatedUsd <= cap, retryAfterSeconds: 24 * 60 * 60 };
  }
  if (existing.usd + estimatedUsd > cap) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil((existing.resetAt - now) / 1000),
    };
  }
  existing.usd += estimatedUsd;
  return { allowed: true, retryAfterSeconds: 0 };
}
