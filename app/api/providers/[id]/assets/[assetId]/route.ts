import { NextResponse } from "next/server";
import { assetRepository } from "@/lib/provider-repo";

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string; assetId: string }> }) {
  const { assetId } = await params;
  assetRepository.remove(assetId);
  return new NextResponse(null, { status: 204 });
}
