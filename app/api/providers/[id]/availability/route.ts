import { NextResponse } from "next/server";
import { availabilityRepository } from "@/lib/provider-repo";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return NextResponse.json(availabilityRepository.listByProviderId(id));
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();

  const created = availabilityRepository.create({
    providerId: id,
    date: String(body.date || ""),
    startTime: String(body.startTime || ""),
    endTime: String(body.endTime || "")
  });

  return NextResponse.json(created, { status: 201 });
}
