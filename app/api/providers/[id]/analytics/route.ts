import { NextResponse } from "next/server";
import { analyticsRepository } from "@/lib/provider-repo";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return NextResponse.json(analyticsRepository.getProviderAnalytics(id));
}
