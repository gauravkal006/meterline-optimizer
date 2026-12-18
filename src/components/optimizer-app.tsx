"use client";

import { useEffect, useMemo, useState } from "react";
import { CATALOG } from "@/lib/pricing/catalog";
import { analyzeWorkload } from "@/lib/engine/analyze";
import type {
  QualityRequirement,
  TaskType,
  WorkloadLine,
  WorkloadResult,
} from "@/lib/engine/types";
import {
  SAMPLE_DESCRIPTION,
  SAMPLE_WORKLOAD_LINES,
} from "@/lib/workload/sample";

type UiLine = WorkloadLine & {
  provider: string;
  inferred?: string[];
};

const emptyLine = (id: string): UiLine => ({
  id,
  provider: "OpenAI",
  modelId: "gpt-4.1-mini",
  requestsPerMonth: 40000,
  inputTokens: 1800,
  outputTokens: 350,
  task: "chat",
  quality: "good_enough",
  cachedPrefixShare: 0.35,
  batchableShare: 0,
});

const STORAGE_KEY = "meterline-workload-v1";

const taskLabels: Record<TaskType, string> = {
  chat: "Chat",
  classification: "Classification / extraction",
  summarisation: "Summarisation",
  code: "Code generation",
  rag: "RAG / Q&A",
  agentic: "Agentic / multi-step",
};

const qualityLabels: Record<QualityRequirement, string> = {
  frontier: "Must stay frontier",
  good_enough: "Good enough is fine",
  cheapest: "Cheapest that works",
};

function money(value: number, digits = 0) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: digits,
  }).format(value);
}

function currentModel(modelId: string) {
  return CATALOG.find((model) => model.id === modelId);
}

export function OptimizerApp() {
  const [lines, setLines] = useState<UiLine[]>([
    { ...SAMPLE_WORKLOAD_LINES[0], provider: "OpenAI" },
  ]);
  const [description, setDescription] = useState(SAMPLE_DESCRIPTION);
  const [intakeMode, setIntakeMode] = useState<"plain" | "manual">("plain");
  const [result, setResult] = useState<WorkloadResult | null>(null);
  const [intakeMessage, setIntakeMessage] = useState("");
  const [intakeLoading, setIntakeLoading] = useState(false);
  const [leadOpen, setLeadOpen] = useState(false);
  const [leadStatus, setLeadStatus] = useState("");
  const [reportUrl, setReportUrl] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) setLines(JSON.parse(saved));
      } catch {
        // Start from the safe default if storage is malformed.
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines]);

  const providerModels = useMemo(
    () =>
      CATALOG.reduce<Record<string, typeof CATALOG>>((groups, model) => {
        (groups[model.provider] ??= []).push(model);
        return groups;
      }, {}),
    [],
  );

  function updateLine(id: string, patch: Partial<UiLine>) {
    setLines((current) =>
      current.map((line) => (line.id === id ? { ...line, ...patch, inferred: undefined } : line)),
    );
  }

  function addLine() {
    setLines((current) => [
      ...current,
      emptyLine(`line-${Date.now()}`),
    ]);
  }

  function removeLine(id: string) {
    setLines((current) => current.filter((line) => line.id !== id));
  }

  function loadSampleWorkload() {
    setDescription(SAMPLE_DESCRIPTION);
    setLines(
      SAMPLE_WORKLOAD_LINES.map((line) => {
        const model = CATALOG.find((item) => item.id === line.modelId);
        return {
          ...line,
          provider: model?.provider ?? "OpenAI",
        };
      }),
    );
    setIntakeMessage(
      "Sample workload loaded. These values are illustrative and should be replaced with your own usage data.",
    );
  }

  async function parsePlainEnglish() {
    setIntakeLoading(true);
    setIntakeMessage("");
    try {
      const response = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description }),
      });
      const data = await response.json();
      if (!response.ok || !data.lines) {
        throw new Error(data.message || "Could not read that description.");
      }
      setLines(
        data.lines.map((line: UiLine, index: number) => ({
          ...line,
          id: `line-${index + 1}`,
        })),
      );
      setIntakeMode("manual");
      setIntakeMessage(
        data.warning ||
          "Extracted fields are shown below. Review anything marked Inferred before calculating.",
      );
    } catch (error) {
      setIntakeMode("manual");
      setIntakeMessage(
        error instanceof Error
          ? `${error.message} The manual form is ready.`
          : "The AI intake was unavailable. The manual form is ready.",
      );
    } finally {
      setIntakeLoading(false);
    }
  }

  async function calculate() {
    const workload = lines.map((line): WorkloadLine => ({
      id: line.id,
      modelId: line.modelId,
      requestsPerMonth: line.requestsPerMonth,
      inputTokens: line.inputTokens,
      outputTokens: line.outputTokens,
      task: line.task,
      quality: line.quality,
      cachedPrefixShare: line.cachedPrefixShare,
      batchableShare: line.batchableShare,
    }));
    const next = analyzeWorkload(workload, CATALOG);
    setResult(next);
    setLeadStatus("");
    setReportUrl("");
    document.getElementById("results")?.scrollIntoView({ behavior: "smooth" });

    const publicLines = workload.map((line) => {
      const lineResult = next.lines.find((item) => item.lineId === line.id)!;
      const model = currentModel(line.modelId);
      const recommended = currentModel(lineResult.recommendedModelId);
      return {
        id: line.id,
        provider: model?.provider ?? "Unknown",
        currentModel: model?.name ?? line.modelId,
        recommendedModel: recommended?.name ?? line.modelId,
        task: taskLabels[line.task],
        requestsPerMonth: line.requestsPerMonth,
        inputTokens: line.inputTokens,
        outputTokens: line.outputTokens,
        currentMonthly: lineResult.currentMonthly,
        optimisedMonthly: lineResult.optimisedMonthly,
        savings: lineResult.currentMonthly - lineResult.optimisedMonthly,
      };
    });

    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          snapshot: {
            currentMonthly: next.currentMonthly,
            optimisedMonthly: next.optimisedMonthly,
            monthlySavings: next.monthlySavings,
            annualSavings: next.annualSavings,
            leverTotals: next.leverTotals,
            lines: publicLines,
          },
        }),
      });
      const data = await response.json();
      if (data.id) {
        const url = `${window.location.origin}/report/${data.id}`;
        setReportUrl(url);
      }
    } catch {
      setReportUrl(`${window.location.origin}/`);
    }
  }

  async function submitLead(form: React.FormEvent<HTMLFormElement>) {
    form.preventDefault();
    if (!result) return;
    setLeadStatus("Saving...");
    const formData = new FormData(form.currentTarget);
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.get("email"),
          company: formData.get("company") || null,
          role: formData.get("role") || null,
          spendBand: formData.get("spendBand") || null,
          reportUrl,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not save your report.");
      setLeadStatus(
        data.emailSent
          ? "Saved. Check your inbox for the report link."
          : "Saved. Your report link is ready.",
      );
    } catch (error) {
      setLeadStatus(error instanceof Error ? error.message : "Could not save your report.");
    }
  }

  async function copyReportUrl() {
    if (!reportUrl) return;
    await navigator.clipboard.writeText(reportUrl);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 md:px-8">
        <a href="#" className="flex items-center gap-2 font-semibold tracking-tight" aria-label="Meterline home">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#176b4b] text-sm text-white">M</span>
          Meterline
        </a>
        <span className="rounded-full border border-[#d9e2dc] bg-white px-3 py-1.5 text-xs font-medium text-[#66756d]">
          Free cost calculator
        </span>
      </header>

      <main>
        <section className="mx-auto grid max-w-7xl gap-8 px-5 pb-12 pt-8 md:px-8 lg:grid-cols-[1fr_420px] lg:items-center">
          <div>
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-[#176b4b]">
              LLM spend, explained
            </p>
            <h1 className="max-w-3xl text-4xl font-semibold leading-[1.05] tracking-tight text-[#17201d] md:text-6xl">
              Stop paying frontier prices for simple work.
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-[#5e6d65]">
              Describe your workload. We will estimate your bill and show where caching, batch, routing, and smaller models can reduce it.
            </p>
          </div>
          <div className="card rounded-3xl p-5 md:p-6">
            <div className="mb-5 flex rounded-xl bg-[#edf2ee] p-1">
              <button
                type="button"
                onClick={() => setIntakeMode("plain")}
                className={`flex-1 rounded-lg px-3 py-2 text-sm font-semibold ${intakeMode === "plain" ? "bg-white shadow-sm" : "text-[#65736c]"}`}
              >
                Describe in plain English
              </button>
              <button
                type="button"
                onClick={() => setIntakeMode("manual")}
                className={`flex-1 rounded-lg px-3 py-2 text-sm font-semibold ${intakeMode === "manual" ? "bg-white shadow-sm" : "text-[#65736c]"}`}
              >
                Enter manually
              </button>
            </div>

            {intakeMode === "plain" ? (
              <div>
                <label htmlFor="description" className="mb-2 block text-sm font-semibold">
                  What does your AI workload look like?
                </label>
                <textarea
                  id="description"
                  className="field min-h-36 resize-y"
                  maxLength={4000}
                  placeholder='We run a support bot on GPT-4.1-class models, about 40k chats a month, long system prompts, and a nightly job that tags 200k tickets.'
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                />
                <button
                  type="button"
                  onClick={parsePlainEnglish}
                  disabled={intakeLoading || description.trim().length < 10}
                  className="mt-4 w-full rounded-xl bg-[#176b4b] px-4 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {intakeLoading ? "Reading workload..." : "Extract workload"}
                </button>
                <button
                  type="button"
                  onClick={loadSampleWorkload}
                  className="mt-2 w-full rounded-xl border border-[#ccd7d0] bg-white px-4 py-3 font-semibold text-[#46564e]"
                >
                  Load sample workload
                </button>
                <p className="mt-3 text-xs leading-5 text-[#748178]">
                  AI is used only to fill in this form. It is never used to calculate savings.
                </p>
              </div>
            ) : (
              <div>
                {intakeMessage && (
                  <div className="mb-4 rounded-xl border border-[#cfddd5] bg-[#f2f7f4] px-3 py-2 text-sm text-[#53645b]">
                    {intakeMessage}
                  </div>
                )}
                <p className="text-sm text-[#66756d]">Add one line per workload. You can edit every extracted value.</p>
                <button
                  type="button"
                  onClick={loadSampleWorkload}
                  className="mt-3 rounded-xl border border-[#ccd7d0] bg-white px-4 py-2 text-sm font-semibold"
                >
                  Load sample workload
                </button>
              </div>
            )}
          </div>
        </section>

        {intakeMode === "manual" && (
          <section className="mx-auto max-w-7xl px-5 pb-16 md:px-8" aria-label="Workload lines">
            <div className="space-y-4">
              {lines.map((line, index) => (
                <article key={line.id} className="card rounded-2xl p-4 md:p-5">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="font-semibold">Workload {index + 1}</h2>
                    {lines.length > 1 && (
                      <button type="button" onClick={() => removeLine(line.id)} className="text-sm font-medium text-[#91624d]" aria-label={`Remove workload ${index + 1}`}>
                        Remove
                      </button>
                    )}
                  </div>
                  <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
                    <label className="text-sm font-medium">
                      Provider
                      <select
                        className="field mt-1.5"
                        value={line.provider}
                        onChange={(event) => {
                          const provider = event.target.value;
                          updateLine(line.id, {
                            provider,
                            modelId: providerModels[provider][0].id,
                          });
                        }}
                      >
                        {Object.keys(providerModels).map((provider) => <option key={provider}>{provider}</option>)}
                      </select>
                    </label>
                    <label className="text-sm font-medium">
                      Current model
                      {line.inferred?.includes("model") && <span className="ml-2 rounded-full bg-[#edf5ef] px-2 py-0.5 text-[10px] text-[#176b4b]">Inferred</span>}
                      <select
                        className="field mt-1.5"
                        value={line.modelId}
                        onChange={(event) => updateLine(line.id, { modelId: event.target.value })}
                      >
                        {providerModels[line.provider]?.map((model) => <option key={model.id} value={model.id}>{model.name}</option>)}
                      </select>
                    </label>
                    <label className="text-sm font-medium">
                      Requests / month
                      {line.inferred?.includes("requests") && <span className="ml-2 rounded-full bg-[#edf5ef] px-2 py-0.5 text-[10px] text-[#176b4b]">Inferred</span>}
                      <input className="field mt-1.5" type="number" min="1" max="100000000" value={line.requestsPerMonth} onChange={(event) => updateLine(line.id, { requestsPerMonth: Number(event.target.value) })} />
                    </label>
                    <label className="text-sm font-medium">
                      Task
                      {line.inferred?.includes("task") && <span className="ml-2 rounded-full bg-[#edf5ef] px-2 py-0.5 text-[10px] text-[#176b4b]">Inferred</span>}
                      <select className="field mt-1.5" value={line.task} onChange={(event) => updateLine(line.id, { task: event.target.value as TaskType })}>
                        {Object.entries(taskLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                      </select>
                    </label>
                    <label className="text-sm font-medium">
                      Average input tokens
                      {line.inferred?.includes("inputTokens") && <span className="ml-2 rounded-full bg-[#edf5ef] px-2 py-0.5 text-[10px] text-[#176b4b]">Inferred</span>}
                      <input className="field mt-1.5" type="number" min="1" max="1000000" value={line.inputTokens} onChange={(event) => updateLine(line.id, { inputTokens: Number(event.target.value) })} />
                    </label>
                    <label className="text-sm font-medium">
                      Average output tokens
                      {line.inferred?.includes("outputTokens") && <span className="ml-2 rounded-full bg-[#edf5ef] px-2 py-0.5 text-[10px] text-[#176b4b]">Inferred</span>}
                      <input className="field mt-1.5" type="number" min="1" max="1000000" value={line.outputTokens} onChange={(event) => updateLine(line.id, { outputTokens: Number(event.target.value) })} />
                    </label>
                    <label className="text-sm font-medium">
                      Quality requirement
                      <select className="field mt-1.5" value={line.quality} onChange={(event) => updateLine(line.id, { quality: event.target.value as QualityRequirement })}>
                        {Object.entries(qualityLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                      </select>
                    </label>
                    <label className="text-sm font-medium">
                      Repeated prefix share
                      <div className="mt-2 flex items-center gap-3">
                        <input className="w-full accent-[#176b4b]" type="range" min="0" max="100" value={line.cachedPrefixShare * 100} onChange={(event) => updateLine(line.id, { cachedPrefixShare: Number(event.target.value) / 100 })} />
                        <span className="w-12 text-right">{Math.round(line.cachedPrefixShare * 100)}%</span>
                      </div>
                    </label>
                    <label className="text-sm font-medium md:col-span-2">
                      Requests that can wait 24 hours
                      <div className="mt-2 flex items-center gap-3">
                        <input className="w-full accent-[#176b4b]" type="range" min="0" max="100" value={line.batchableShare * 100} onChange={(event) => updateLine(line.id, { batchableShare: Number(event.target.value) / 100 })} />
                        <span className="w-12 text-right">{Math.round(line.batchableShare * 100)}%</span>
                      </div>
                    </label>
                  </div>
                </article>
              ))}
            </div>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <button type="button" onClick={addLine} className="rounded-xl border border-[#ccd7d0] bg-white px-5 py-3 font-semibold">
                + Add workload
              </button>
              <button type="button" onClick={calculate} className="rounded-xl bg-[#176b4b] px-6 py-3 font-semibold text-white">
                Calculate my savings
              </button>
            </div>
          </section>
        )}

        {result && <ResultsSection result={result} lines={lines} reportUrl={reportUrl} copied={copied} onCopy={copyReportUrl} leadOpen={leadOpen} setLeadOpen={setLeadOpen} leadStatus={leadStatus} onLead={submitLead} />}
      </main>
    </div>
  );
}

function ResultsSection({
  result,
  lines,
  reportUrl,
  copied,
  onCopy,
  leadOpen,
  setLeadOpen,
  leadStatus,
  onLead,
}: {
  result: WorkloadResult;
  lines: UiLine[];
  reportUrl: string;
  copied: boolean;
  onCopy: () => void;
  leadOpen: boolean;
  setLeadOpen: (value: boolean) => void;
  leadStatus: string;
  onLead: (form: React.FormEvent<HTMLFormElement>) => void;
}) {
  const maxLever = Math.max(...Object.values(result.leverTotals), 1);
  return (
    <section id="results" className="border-t border-[#dde5df] bg-[#f1f4ef] py-14">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#176b4b]">Your cost report</p>
        <h2 className="mt-2 text-3xl font-semibold md:text-4xl">Here is what can change.</h2>

        <div className="mt-7 grid gap-4 md:grid-cols-3">
          <Metric label="Current monthly spend" value={money(result.currentMonthly, 2)} />
          <Metric label="Optimised monthly spend" value={money(result.optimisedMonthly, 2)} accent />
          <Metric label="Potential annual savings" value={money(result.annualSavings, 0)} />
        </div>

        {result.monthlySavings >= 1000 ? (
          <div className="mt-5 rounded-2xl bg-[#173e30] p-5 text-white">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#a8cbbb]">High-savings workload</p>
                <p className="mt-1 text-lg font-semibold">Meterline can help capture these savings with committed capacity.</p>
              </div>
              <button type="button" onClick={() => setLeadOpen(true)} className="rounded-xl bg-white px-5 py-3 font-semibold text-[#173e30]">Book a 20-minute cost review</button>
            </div>
          </div>
        ) : result.monthlySavings < 50 ? (
          <div className="mt-5 rounded-2xl border border-[#d7e0da] bg-white p-5">
            <p className="font-semibold">This setup is already close to efficient.</p>
            <p className="mt-1 text-sm text-[#66756d]">We did not invent savings. Subscribe to be told when prices drop for this stack.</p>
            <button type="button" onClick={() => setLeadOpen(true)} className="mt-3 rounded-xl border border-[#ccd7d0] px-4 py-2 text-sm font-semibold">Tell me when prices drop</button>
          </div>
        ) : null}

        <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_360px]">
          <div className="space-y-4">
            {lines.map((line) => {
              const lineResult = result.lines.find((item) => item.lineId === line.id);
              if (!lineResult) return null;
              const current = currentModel(lineResult.currentModelId);
              const recommended = currentModel(lineResult.recommendedModelId);
              const options = CATALOG
                .filter((model) => model.tiers[line.task] <= ({ frontier: 1, good_enough: 2, cheapest: 3 } as const)[line.quality])
                .sort((a, b) => {
                  const costA = (a.inputPerM * line.inputTokens + a.outputPerM * line.outputTokens) / 1_000_000;
                  const costB = (b.inputPerM * line.inputTokens + b.outputPerM * line.outputTokens) / 1_000_000;
                  return costA - costB;
                })
                .slice(0, 3);
              return (
                <article key={line.id} className="card rounded-2xl p-5">
                  <div className="grid gap-4 md:grid-cols-[1fr_auto]">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#758278]">{taskLabels[line.task]}</p>
                      <p className="mt-1 text-lg font-semibold">{current?.name} <span className="text-[#8a968f]">→</span> {recommended?.name}</p>
                      <p className="mt-2 text-sm text-[#66756d]">
                        {lineResult.currentMonthly - lineResult.optimisedMonthly < 0.01
                          ? "No justified downgrade for this quality requirement."
                          : `Move to ${recommended?.name} for this task tier, then apply cache, batch, and routing only to traffic they can still serve.`}
                      </p>
                    </div>
                    <p className="text-xl font-semibold text-[#176b4b] md:text-right">
                      Save {money(lineResult.currentMonthly - lineResult.optimisedMonthly, 2)}<span className="block text-xs font-normal text-[#748178]">/ month</span>
                    </p>
                  </div>

                  <div className="mt-5 grid gap-2 md:grid-cols-3">
                    {options.map((model) => (
                      <div key={model.id} className="rounded-xl border border-[#e2e8e4] p-3">
                        <p className="truncate text-sm font-semibold">{model.name}</p>
                        <p className="mt-1 text-xs text-[#738078]">
                          Tier {model.tiers[line.task]} · ${model.inputPerM.toFixed(2)} in / ${model.outputPerM.toFixed(2)} out per 1M
                        </p>
                        <p className="mt-2 text-xs leading-5 text-[#66756d]">
                          {model.tiers[line.task] === 1 ? "Strongest fit; higher price." : model.tiers[line.task] === 2 ? "Good quality/cost balance." : "Lowest cost; best for routine work."}
                        </p>
                        <a
                          href={model.sourceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-2 inline-block text-xs font-semibold text-[#176b4b] underline decoration-[#9dbcae] underline-offset-2"
                        >
                          Official pricing source
                        </a>
                      </div>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>

          <aside className="card h-fit rounded-2xl p-5">
            <h3 className="font-semibold">Savings by lever</h3>
            <p className="mt-1 text-xs text-[#748178]">Applied in one fixed order</p>
            <div className="mt-5 space-y-4">
              {Object.entries(result.leverTotals).map(([lever, value]) => (
                <div key={lever}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="capitalize">{lever}</span>
                    <strong>{money(value, 2)}</strong>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-[#edf1ee]">
                    <div className="h-full rounded-full bg-[#2f8161]" style={{ width: `${(value / maxLever) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </aside>
        </div>

        <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-[#d8e2dc] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold">Save this report</p>
            <p className="mt-0.5 max-w-xl truncate text-xs text-[#748178]">{reportUrl || "Creating a public link..."}</p>
          </div>
          <div className="flex gap-2">
            {reportUrl && (
              <button type="button" onClick={onCopy} className="rounded-xl border border-[#ccd7d0] px-4 py-2 text-sm font-semibold">
                {copied ? "Copied" : "Copy link"}
              </button>
            )}
            <button type="button" onClick={() => setLeadOpen(true)} className="rounded-xl bg-[#176b4b] px-4 py-2 text-sm font-semibold text-white">
              Email me this report
            </button>
          </div>
        </div>

        {leadOpen && (
          <div className="mt-5 rounded-2xl border border-[#cfdad3] bg-white p-5">
            <h3 className="font-semibold">Email this report</h3>
            <form onSubmit={onLead} className="mt-4 grid gap-3 md:grid-cols-2">
              <label className="text-sm font-medium">Email *<input name="email" type="email" required className="field mt-1.5" placeholder="you@company.com" /></label>
              <label className="text-sm font-medium">Company<input name="company" className="field mt-1.5" placeholder="Company name" /></label>
              <label className="text-sm font-medium">Role<input name="role" className="field mt-1.5" placeholder="Engineering lead" /></label>
              <label className="text-sm font-medium">Monthly LLM spend
                <select name="spendBand" className="field mt-1.5">
                  <option value="">Prefer not to say</option>
                  <option>Under $500</option>
                  <option>$500-$5k</option>
                  <option>$5k-$25k</option>
                  <option>$25k-$100k</option>
                  <option>$100k+</option>
                </select>
              </label>
              <button type="submit" className="rounded-xl bg-[#176b4b] px-5 py-3 font-semibold text-white md:col-span-2">Save report</button>
            </form>
            {leadStatus && <p className="mt-3 text-sm font-medium text-[#176b4b]" role="status">{leadStatus}</p>}
          </div>
        )}
      </div>
    </section>
  );
}

function Metric({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) {
  return (
    <article className={`rounded-2xl p-5 ${accent ? "bg-[#176b4b] text-white" : "card"}`}>
      <p className={`text-sm ${accent ? "text-[#c7ddd2]" : "text-[#718078]"}`}>{label}</p>
      <p className="mt-2 text-3xl font-semibold tracking-tight">{value}</p>
    </article>
  );
}
