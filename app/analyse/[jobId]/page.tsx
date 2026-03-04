import Link from "next/link";
import { notFound } from "next/navigation";
import { jobsRepository } from "@/lib/jobs-repo";
import { AnalyseClient } from "@/components/analyse-client";

export default async function AnalysePage({ params }: { params: Promise<{ jobId: string }> }) {
  const { jobId } = await params;
  const job = jobsRepository.findById(jobId);

  if (!job) {
    notFound();
  }

  return (
    <main className="space-y-6">
      <Link href="/" className="text-sm text-sky-700 hover:underline">
        Back to jobs
      </Link>
      <AnalyseClient job={job} />
    </main>
  );
}
