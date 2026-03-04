import { NextResponse } from "next/server";
import { jobsRepository } from "@/lib/jobs-repo";
import { Job } from "@/lib/types";

export async function GET() {
  return NextResponse.json(jobsRepository.all());
}

export async function POST(request: Request) {
  const body = await request.json();

  const now = new Date().toISOString();
  const created: Job = {
    id: `${body.title}-${body.company}-${Date.now()}`.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    title: body.title,
    company: body.company,
    location: body.location,
    description: body.description,
    role: body.role,
    experienceLevel: body.experienceLevel,
    techStack: body.techStack,
    tags: body.tags,
    featured: Boolean(body.featured),
    externalApplyUrl: body.externalApplyUrl,
    createdAt: now
  };

  jobsRepository.create(created);
  return NextResponse.json(created, { status: 201 });
}
