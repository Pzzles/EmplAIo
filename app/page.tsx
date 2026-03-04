import Link from "next/link";
import { jobsRepository } from "@/lib/jobs-repo";
import { JobBoardClient } from "@/components/job-board-client";

export default function HomePage() {
  const jobs = jobsRepository.all();

  return (
    <main className="space-y-10">
      <header className="relative overflow-hidden rounded-3xl border border-slate-200/70 bg-white px-6 py-10 shadow-card sm:px-10">
        <div className="absolute -right-16 -top-16 h-52 w-52 rounded-full bg-sky-100 blur-3xl" aria-hidden />
        <p className="text-sm font-medium uppercase tracking-wide text-sky-700">AI-Native Jobseeker Platform</p>
        <h1 className="mt-3 max-w-3xl text-3xl font-semibold leading-tight text-slate-900 sm:text-5xl">
          Curated roles. Smart CV alignment. Sample templates that move you forward.
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
          Drop your CV and we do the heavy lifting. Jobs are manually curated, analysis is guidance-only, and your CV
          text is processed in-session by default.
        </p>
        <div className="mt-6 flex flex-wrap gap-3 text-sm text-slate-600">
          <span className="rounded-full bg-slate-100 px-3 py-1">No scraping</span>
          <span className="rounded-full bg-slate-100 px-3 py-1">No hiring guarantees</span>
          <span className="rounded-full bg-slate-100 px-3 py-1">Sample CV templates only</span>
        </div>
        <Link
          href="/admin"
          className="mt-7 inline-block rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
        >
          Moderator Access
        </Link>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link
            href="/providers"
            className="inline-block rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Browse Service Providers
          </Link>
          <Link href="/auth" className="inline-block rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white">
            Login / Signup
          </Link>
        </div>
      </header>

      <JobBoardClient jobs={jobs} />
    </main>
  );
}
