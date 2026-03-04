import { NextResponse } from "next/server";
import { assetRepository } from "@/lib/provider-repo";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") as "portfolio" | "proof" | null;
  return NextResponse.json(assetRepository.listByProviderId(id, type || undefined));
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const created = assetRepository.create({
    providerId: id,
    title: String(body.title || ""),
    description: String(body.description || ""),
    assetUrl: String(body.assetUrl || ""),
    type: body.type === "proof" ? "proof" : "portfolio"
  });

  return NextResponse.json(created, { status: 201 });
}
