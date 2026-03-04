import { NextResponse } from "next/server";
import { reviewRepository } from "@/lib/provider-repo";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const providerId = searchParams.get("providerId");

  if (providerId) {
    return NextResponse.json(reviewRepository.listByProviderId(providerId));
  }

  return NextResponse.json(reviewRepository.all());
}

export async function POST(request: Request) {
  const body = await request.json();
  const created = reviewRepository.create({
    bookingId: String(body.bookingId || ""),
    providerId: String(body.providerId || ""),
    userId: String(body.userId || ""),
    rating: Number(body.rating || 0),
    comment: String(body.comment || "")
  });

  return NextResponse.json(created, { status: 201 });
}
