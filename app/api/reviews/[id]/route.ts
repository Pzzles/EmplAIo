import { NextResponse } from "next/server";
import { reviewRepository } from "@/lib/provider-repo";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const action = String(body.action || "");

  if (action === "moderate") {
    const updated = reviewRepository.moderate(id, body.moderationStatus);
    return NextResponse.json(updated);
  }

  if (action === "appeal") {
    const updated = reviewRepository.requestAppeal(id, String(body.message || ""));
    return NextResponse.json(updated);
  }

  if (action === "resolve_appeal") {
    const updated = reviewRepository.resolveAppeal(id, body.status === "approved" ? "approved" : "rejected");
    return NextResponse.json(updated);
  }

  return NextResponse.json({ message: "Unsupported action" }, { status: 400 });
}
