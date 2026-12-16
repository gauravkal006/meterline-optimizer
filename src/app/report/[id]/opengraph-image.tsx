import { ImageResponse } from "next/og";
import { getReport } from "@/lib/server/storage";

export const alt = "Meterline LLM cost savings report";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const snapshot = await getReport(id);
  const savings = snapshot
    ? new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(snapshot.monthlySavings)
    : "$0";

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#f7f8f5",
          color: "#17201d",
          padding: "64px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px", fontSize: 32, fontWeight: 700 }}>
          <div style={{ width: 56, height: 56, borderRadius: 16, background: "#176b4b", color: "white", display: "flex", alignItems: "center", justifyContent: "center" }}>M</div>
          Meterline
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 30, color: "#176b4b", fontWeight: 700, marginBottom: 12 }}>POTENTIAL MONTHLY SAVINGS</div>
          <div style={{ fontSize: 112, lineHeight: 1, fontWeight: 800 }}>{savings}</div>
        </div>
        <div style={{ fontSize: 28, color: "#66756d" }}>A public LLM cost optimisation report</div>
      </div>
    ),
    { ...size },
  );
}
