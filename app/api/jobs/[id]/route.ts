import { NextResponse } from "next/server";
import { jobsRepository } from "@/lib/jobs-repo";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const updated = jobsRepository.update(id, body);

  if (!updated) {
    return NextResponse.json({ message: "Job not found" }, { status: 404 });
  }

  return NextResponse.json(updated);
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  jobsRepository.remove(id);
  return new NextResponse(null, { status: 204 });
}
