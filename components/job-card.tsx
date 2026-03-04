"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Sparkles, ArrowUpRight } from "lucide-react";
import { Job } from "@/lib/types";

type Props = {
  job: Job;
  index: number;
};

export function JobCard({ job, index }: Props) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.08 }}
      whileHover={{ y: -6 }}
      className={`group relative overflow-hidden rounded-3xl border border-slate-200/70 bg-white p-5 shadow-card transition-shadow duration-300 hover:shadow-cardHover ${
        job.featured ? "ring-1 ring-sky-200" : ""
      }`}
    >
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-sky-50/40 via-transparent to-blue-50/50 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-slate-500">{job.company}</p>
          <h3 className="text-xl font-semibold text-slate-900">{job.title}</h3>
          <p className="mt-1 text-sm text-slate-600">{job.location}</p>
        </div>
        {job.featured && (
          <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-2.5 py-1 text-xs font-medium text-sky-700">
            <Sparkles className="h-3.5 w-3.5" /> Featured
          </span>
        )}
      </div>

      <p className="relative mt-4 text-sm leading-6 text-slate-600">{job.description}</p>

      <div className="relative mt-4 flex flex-wrap gap-2">
        {job.techStack.map((tag) => (
          <span key={tag} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-700">
            {tag}
          </span>
        ))}
      </div>

      <div className="relative mt-6 space-y-2">
        <Link
          href={`/analyse/${job.id}`}
          className="block rounded-xl bg-slate-900 px-4 py-2.5 text-center text-sm font-medium text-white transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
        >
          Analyse your CV for this role
        </Link>
        <Link
          href={`/template/${job.id}`}
          className="block rounded-xl border border-slate-300 px-4 py-2.5 text-center text-sm font-medium text-slate-700 transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
        >
          Generate sample CV template
        </Link>
      </div>

      <a
        href={job.externalApplyUrl}
        target="_blank"
        rel="noreferrer"
        className="relative mt-4 inline-flex items-center gap-1 text-sm font-medium text-sky-700 underline-offset-2 hover:underline"
      >
        Apply on company site <ArrowUpRight className="h-4 w-4" />
      </a>
    </motion.article>
  );
}
