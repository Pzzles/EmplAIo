import { NextResponse } from "next/server";
import { buildSampleTemplate } from "@/lib/ai";
import { jobsRepository } from "@/lib/jobs-repo";

export async function POST(request: Request) {
  const body = await request.json();
  const job = jobsRepository.findById(body.jobId);

  if (!job) {
    return NextResponse.json({ message: "Role not found" }, { status: 404 });
  }

  const template = buildSampleTemplate(job);
  return NextResponse.json(template);
}
