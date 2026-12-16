export interface PublicReportSnapshot {
  currentMonthly: number;
  optimisedMonthly: number;
  monthlySavings: number;
  annualSavings: number;
  leverTotals: Record<string, number>;
  lines: Array<{
    id: string;
    provider: string;
    currentModel: string;
    recommendedModel: string;
    task: string;
    requestsPerMonth: number;
    inputTokens: number;
    outputTokens: number;
    currentMonthly: number;
    optimisedMonthly: number;
    savings: number;
  }>;
}

const memoryReports = new Map<string, PublicReportSnapshot>();

function supabaseHeaders() {
  return {
    apikey: process.env.SUPABASE_SERVICE_ROLE_KEY!,
    Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY!}`,
    "Content-Type": "application/json",
  };
}

export function encodeFallbackReport(snapshot: PublicReportSnapshot): string {
  const json = JSON.stringify(snapshot);
  return `r_${Buffer.from(json, "utf8").toString("base64url")}`;
}

export function decodeFallbackReport(id: string): PublicReportSnapshot | null {
  if (!id.startsWith("r_")) return null;
  try {
    return JSON.parse(Buffer.from(id.slice(2), "base64url").toString("utf8")) as PublicReportSnapshot;
  } catch {
    return null;
  }
}

export async function saveReport(snapshot: PublicReportSnapshot): Promise<string> {
  if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const id = crypto.randomUUID();
    const response = await fetch(`${process.env.SUPABASE_URL}/rest/v1/reports`, {
      method: "POST",
      headers: { ...supabaseHeaders(), Prefer: "return=minimal" },
      body: JSON.stringify({
        id,
        public_snapshot: snapshot,
        created_at: new Date().toISOString(),
      }),
    });
    if (!response.ok) throw new Error("Could not store report.");
    return id;
  }
  const id = encodeFallbackReport(snapshot);
  memoryReports.set(id, snapshot);
  return id;
}

export async function getReport(id: string): Promise<PublicReportSnapshot | null> {
  const fallback = decodeFallbackReport(id);
  if (fallback) return fallback;

  const memory = memoryReports.get(id);
  if (memory) return memory;

  if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const response = await fetch(
      `${process.env.SUPABASE_URL}/rest/v1/reports?id=eq.${encodeURIComponent(id)}&select=public_snapshot`,
      { headers: supabaseHeaders(), cache: "no-store" },
    );
    if (!response.ok) return null;
    const rows = await response.json();
    return rows[0]?.public_snapshot ?? null;
  }
  return null;
}

export async function saveLead(input: {
  email: string;
  company: string | null;
  role: string | null;
  spendBand: string | null;
  reportId: string | null;
}) {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return { stored: false };
  }
  const response = await fetch(`${process.env.SUPABASE_URL}/rest/v1/leads`, {
    method: "POST",
    headers: { ...supabaseHeaders(), Prefer: "return=minimal" },
    body: JSON.stringify({
      email: input.email,
      company: input.company,
      role: input.role,
      spend_band: input.spendBand,
      report_id: input.reportId,
      created_at: new Date().toISOString(),
    }),
  });
  if (!response.ok) throw new Error("Could not store lead.");
  return { stored: true };
}

export async function sendReportEmail(email: string, reportUrl: string) {
  if (!process.env.RESEND_API_KEY) return false;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM || "Meterline <reports@meterline.app>",
      to: [email],
      subject: "Your Meterline LLM cost report",
      html: `<p>Your LLM cost report is ready.</p><p><a href="${reportUrl}">View your report</a></p><p>Meterline</p>`,
    }),
  });
  return response.ok;
}
