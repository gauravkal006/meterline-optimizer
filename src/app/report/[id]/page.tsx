import type { Metadata } from "next";
import Link from "next/link";
import { getReport } from "@/lib/server/storage";

type Props = { params: Promise<{ id: string }> };
export const instant = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const snapshot = await getReport(id);
  const savings = snapshot
    ? new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(snapshot.monthlySavings)
    : "$0";
  return {
    title: snapshot ? `Save ${savings}/month on LLM costs | Meterline` : "LLM Cost Report | Meterline",
    description: "A public LLM cost optimisation report.",
    openGraph: {
      title: snapshot ? `Save ${savings}/month on LLM costs` : "LLM Cost Report",
      description: "Downgrade, caching, batch, routing, and committed capacity savings.",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: snapshot ? `Save ${savings}/month on LLM costs` : "LLM Cost Report",
      description: "A public LLM cost optimisation report.",
    },
  };
}

function money(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export default async function ReportPage({ params }: Props) {
  const { id } = await params;
  const snapshot = await getReport(id);

  if (!snapshot) {
    return (
      <main className="mx-auto max-w-xl px-5 py-24 text-center">
        <h1 className="text-3xl font-semibold">Report not found</h1>
        <p className="mt-3 text-[#66756d]">This public report may have expired or the link is incomplete.</p>
        <Link href="/" className="mt-6 inline-block rounded-xl bg-[#176b4b] px-5 py-3 font-semibold text-white">Create a new report</Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <Link href="/" className="flex items-center gap-2 font-semibold"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#176b4b] text-white">M</span>Meterline</Link>
        <span className="text-xs text-[#738078]">Public report</span>
      </header>
      <section className="mx-auto max-w-6xl px-5 pb-16">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#176b4b]">LLM cost report</p>
        <h1 className="mt-2 max-w-3xl text-4xl font-semibold leading-tight md:text-5xl">Potential monthly savings: {money(snapshot.monthlySavings)}</h1>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <article className="card rounded-2xl p-5"><p className="text-sm text-[#718078]">Current spend</p><p className="mt-2 text-3xl font-semibold">{money(snapshot.currentMonthly)}</p></article>
          <article className="rounded-2xl bg-[#176b4b] p-5 text-white"><p className="text-sm text-[#c7ddd2]">Optimised spend</p><p className="mt-2 text-3xl font-semibold">{money(snapshot.optimisedMonthly)}</p></article>
          <article className="card rounded-2xl p-5"><p className="text-sm text-[#718078]">Annual savings</p><p className="mt-2 text-3xl font-semibold">{money(snapshot.annualSavings)}</p></article>
        </div>
        <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_320px]">
          <div className="space-y-4">
            {snapshot.lines.map((line) => (
              <article key={line.id} className="card rounded-2xl p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#758278]">{line.task} · {line.provider}</p>
                <p className="mt-1 text-lg font-semibold">{line.currentModel} → {line.recommendedModel}</p>
                <p className="mt-2 text-sm text-[#66756d]">{line.requestsPerMonth.toLocaleString()} requests/month · {line.inputTokens.toLocaleString()} input tokens · {line.outputTokens.toLocaleString()} output tokens</p>
                <p className="mt-3 font-semibold text-[#176b4b]">Save {money(line.savings)} / month</p>
              </article>
            ))}
          </div>
          <aside className="card h-fit rounded-2xl p-5">
            <h2 className="font-semibold">Savings by lever</h2>
            <div className="mt-4 space-y-3">
              {Object.entries(snapshot.leverTotals).map(([lever, value]) => (
                <div key={lever} className="flex justify-between text-sm"><span className="capitalize">{lever}</span><strong>{money(value)}</strong></div>
              ))}
            </div>
          </aside>
        </div>
        <div className="mt-8 text-center">
          <Link href="/" className="inline-block rounded-xl bg-[#176b4b] px-6 py-3 font-semibold text-white">Calculate your own workload</Link>
        </div>
      </section>
    </main>
  );
}
