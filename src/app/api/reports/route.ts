import { getReport, saveReport, type PublicReportSnapshot } from "@/lib/server/storage";
import { clientIp, rateLimit } from "@/lib/server/limits";

export async function POST(request: Request) {
  const ip = clientIp(request);
  const limit = rateLimit(`reports:${ip}`, 20, 60 * 60 * 1000);
  if (!limit.allowed) {
    return Response.json({ message: "Too many reports created. Try again later." }, { status: 429 });
  }
  const body = await request.json().catch(() => null);
  const snapshot = body?.snapshot as PublicReportSnapshot | undefined;
  if (!snapshot || !Array.isArray(snapshot.lines) || snapshot.lines.length === 0) {
    return Response.json({ message: "Invalid report snapshot." }, { status: 400 });
  }
  try {
    const id = await saveReport(snapshot);
    return Response.json({ id });
  } catch {
    return Response.json({ message: "Could not create report." }, { status: 500 });
  }
}

export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return Response.json({ message: "Report id is required." }, { status: 400 });
  const snapshot = await getReport(id);
  if (!snapshot) return Response.json({ message: "Report not found." }, { status: 404 });
  return Response.json(snapshot);
}
