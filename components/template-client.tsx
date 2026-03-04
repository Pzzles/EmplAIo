"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Download, Lock } from "lucide-react";
import { Job, SampleTemplate } from "@/lib/types";
import { SkeletonLine } from "@/components/skeleton-line";
import { PageTransition } from "@/components/page-transition";

export function TemplateClient({ job }: { job: Job }) {
  const [template, setTemplate] = useState<SampleTemplate | null>(null);
  const [loading, setLoading] = useState(true);
  const [gateOpen, setGateOpen] = useState(false);

  useEffect(() => {
    const run = async () => {
      setLoading(true);
      await new Promise((resolve) => setTimeout(resolve, 550));
      const response = await fetch("/api/template", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId: job.id })
      });
      const data = (await response.json()) as SampleTemplate;
      setTemplate(data);
      setLoading(false);
    };
    run();
  }, [job.id]);

  return (
    <PageTransition>
      <section className="space-y-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-card sm:p-8">
        <p className="text-sm uppercase tracking-wide text-sky-700">Sample CV Template</p>
        <h1 className="text-3xl font-semibold text-slate-900">For {job.title} at {job.company}</h1>
        <p className="max-w-2xl text-slate-600">
          Sample CV Template - For Guidance Only. This is an editable draft built from role signals and placeholders.
        </p>

        {loading && (
          <div className="space-y-3">
            <SkeletonLine className="h-8 w-1/2" />
            <SkeletonLine className="h-5 w-3/4" />
            <SkeletonLine className="h-40 w-full" />
          </div>
        )}

        {template && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            <input
              defaultValue={template.heading}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-lg font-semibold text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            />
            <textarea
              defaultValue={template.summary}
              rows={3}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            />

            {template.sections.map((section) => (
              <div key={section.title} className="rounded-2xl border border-slate-200 p-4">
                <p className="text-sm font-medium text-slate-900">{section.title}</p>
                <textarea
                  defaultValue={section.content}
                  rows={5}
                  className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                />
              </div>
            ))}

            <button
              onClick={() => setGateOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:-translate-y-0.5"
            >
              <Download className="h-4 w-4" /> Download PDF
            </button>
          </motion.div>
        )}

        <p className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          We never fabricate experience. Replace every placeholder with your verified achievements before applying.
        </p>
      </section>

      {gateOpen && (
        <div className="fixed inset-0 z-20 grid place-items-center bg-slate-900/30 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl">
            <p className="inline-flex items-center gap-2 text-sm font-medium text-sky-700">
              <Lock className="h-4 w-4" /> Unlock download
            </p>
            <h2 className="mt-2 text-xl font-semibold text-slate-900">Choose how to unlock PDF export</h2>
            <p className="mt-2 text-sm text-slate-600">Viewing and editing stays free. Export unlocks via account creation or a rewarded ad.</p>
            <div className="mt-4 space-y-2">
              <button className="w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white">Create account</button>
              <button className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700">Watch rewarded ad</button>
              <button onClick={() => setGateOpen(false)} className="w-full rounded-xl px-4 py-2.5 text-sm text-slate-500">Not now</button>
            </div>
            <p className="mt-3 text-xs text-slate-500">Future premium tier: no ads, unlimited exports, saved templates.</p>
          </div>
        </div>
      )}
    </PageTransition>
  );
}
