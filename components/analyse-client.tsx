"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { FileUp } from "lucide-react";
import { Job, AnalysisResult } from "@/lib/types";
import { SkeletonLine } from "@/components/skeleton-line";
import { ScoreMeter } from "@/components/score-meter";
import { PageTransition } from "@/components/page-transition";

const phases = ["Analysing skills...", "Checking role alignment...", "Identifying missing keywords..."];

export function AnalyseClient({ job }: { job: Job }) {
  const [cvText, setCvText] = useState("");
  const [currentPhase, setCurrentPhase] = useState<number | null>(null);
  const [working, setWorking] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [displayScore, setDisplayScore] = useState(0);

  const canRun = useMemo(() => cvText.trim().length > 60, [cvText]);

  const runAnalysis = async () => {
    setWorking(true);
    setResult(null);
    setDisplayScore(0);

    for (let i = 0; i < phases.length; i += 1) {
      setCurrentPhase(i);
      await new Promise((resolve) => setTimeout(resolve, 700));
    }

    const response = await fetch("/api/analyse", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jobId: job.id, cvText })
    });

    const data = (await response.json()) as AnalysisResult;
    setResult(data);
    setWorking(false);
    setCurrentPhase(null);

    let i = 0;
    const interval = setInterval(() => {
      i += 1;
      setDisplayScore((prev) => {
        const next = Math.min(data.score, prev + Math.ceil(data.score / 24));
        return next;
      });
      if (i >= 24) clearInterval(interval);
    }, 28);
  };

  return (
    <PageTransition>
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card sm:p-8">
        <p className="text-sm uppercase tracking-wide text-sky-700">Role match analysis</p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-900">{job.title} at {job.company}</h1>
        <p className="mt-3 max-w-2xl text-slate-600">You are closer than you think. Paste CV text from a PDF or DOCX and we will show what aligns and what is still missing.</p>

        <label className="mt-6 block rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4">
          <span className="mb-2 inline-flex items-center gap-2 text-sm font-medium text-slate-700">
            <FileUp className="h-4 w-4" /> CV text input
          </span>
          <textarea
            value={cvText}
            onChange={(event) => setCvText(event.target.value)}
            rows={10}
            placeholder="Paste extracted CV text here..."
            className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
          />
        </label>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            onClick={runAnalysis}
            disabled={!canRun || working}
            className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {working ? "Thinking..." : "Run alignment analysis"}
          </button>
          <p className="text-sm text-slate-500">CV text is processed in-session and not stored by default.</p>
        </div>

        <div className="mt-6 space-y-4">
          {working && currentPhase !== null && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
              <p className="text-sm font-medium text-slate-700">{phases[currentPhase]}</p>
              <SkeletonLine className="h-4 w-3/4" />
              <SkeletonLine className="h-4 w-2/3" />
              <SkeletonLine className="h-24 w-full" />
            </motion.div>
          )}

          {result && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
              <ScoreMeter score={displayScore} />
              <RevealCard title="Skill overlap" items={result.overlap} tone="good" />
              <RevealCard title="Missing keywords" items={result.missing} tone="warn" />
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                <p className="font-medium text-slate-900">Important notes</p>
                <ul className="mt-2 space-y-1">
                  {result.notes.map((note) => (
                    <li key={note}>- {note}</li>
                  ))}
                </ul>
              </div>
            </motion.div>
          )}
        </div>
      </section>
    </PageTransition>
  );
}

function RevealCard({ title, items, tone }: { title: string; items: string[]; tone: "good" | "warn" }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={`rounded-2xl border p-4 ${tone === "good" ? "border-emerald-200 bg-emerald-50" : "border-amber-200 bg-amber-50"}`}
    >
      <h3 className="font-medium text-slate-900">{title}</h3>
      <div className="mt-2 flex flex-wrap gap-2">
        {items.length === 0 ? (
          <span className="text-sm text-slate-600">No specific items surfaced.</span>
        ) : (
          items.map((item) => (
            <span key={item} className="rounded-full bg-white/80 px-2.5 py-1 text-xs text-slate-700">
              {item}
            </span>
          ))
        )}
      </div>
    </motion.section>
  );
}
