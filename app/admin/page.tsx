import Link from "next/link";
import { AdminClient } from "@/components/admin-client";
import { jobsRepository } from "@/lib/jobs-repo";

export default function AdminPage() {
  return (
    <main className="space-y-6">
      <Link href="/" className="text-sm text-sky-700 hover:underline">
        Back to jobs
      </Link>
      <AdminClient initialJobs={jobsRepository.all()} />
    </main>
  );
}
