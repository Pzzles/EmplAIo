import { NextResponse } from "next/server";
import { serviceRepository } from "@/lib/provider-repo";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string; serviceId: string }> }) {
  const { serviceId } = await params;
  const body = await request.json();
  const updated = serviceRepository.update(serviceId, body);

  if (!updated) {
    return NextResponse.json({ message: "Service not found" }, { status: 404 });
  }

  return NextResponse.json(updated);
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string; serviceId: string }> }) {
  const { serviceId } = await params;
  serviceRepository.remove(serviceId);
  return new NextResponse(null, { status: 204 });
}
