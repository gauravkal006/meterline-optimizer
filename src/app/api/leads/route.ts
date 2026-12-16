import { clientIp, rateLimit } from "@/lib/server/limits";
import { saveLead, sendReportEmail } from "@/lib/server/storage";

export async function POST(request: Request) {
  const ip = clientIp(request);
  const limit = rateLimit(`leads:${ip}`, 5, 60 * 60 * 1000);
  if (!limit.allowed) {
    return Response.json(
      { message: "Too many save attempts. Please wait before trying again." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }
  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  if (!/^.{1,64}@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 254) {
    return Response.json({ message: "Enter a valid email address." }, { status: 400 });
  }
  const reportUrl = typeof body?.reportUrl === "string" ? body.reportUrl : "";
  const reportId = reportUrl ? reportUrl.split("/report/")[1]?.split(/[?#]/)[0] : null;
  try {
    await saveLead({
      email,
      company: typeof body?.company === "string" ? body.company.slice(0, 120) : null,
      role: typeof body?.role === "string" ? body.role.slice(0, 120) : null,
      spendBand: typeof body?.spendBand === "string" ? body.spendBand.slice(0, 40) : null,
      reportId,
    });
    const emailSent = reportUrl ? await sendReportEmail(email, reportUrl) : false;
    return Response.json({ stored: true, emailSent });
  } catch {
    return Response.json({ message: "Could not save lead." }, { status: 500 });
  }
}
