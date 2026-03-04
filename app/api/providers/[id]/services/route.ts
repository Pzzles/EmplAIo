import { NextResponse } from "next/server";
import { serviceRepository } from "@/lib/provider-repo";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return NextResponse.json(serviceRepository.listByProviderId(id));
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const created = serviceRepository.create({
    providerId: id,
    title: String(body.title || ""),
    description: String(body.description || ""),
    priceZar: Number(body.priceZar || 0),
    turnaroundDays: Number(body.turnaroundDays || 1),
    intakeFields: Array.isArray(body.intakeFields) ? body.intakeFields : []
  });

  return NextResponse.json(created, { status: 201 });
}
