import { NextResponse } from "next/server";
import { bookingRepository } from "@/lib/provider-repo";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const providerId = searchParams.get("providerId");
  const userId = searchParams.get("userId");

  if (providerId) {
    return NextResponse.json(bookingRepository.listByProviderId(providerId));
  }

  if (userId) {
    return NextResponse.json(bookingRepository.listByUserId(userId));
  }

  return NextResponse.json([]);
}

export async function POST(request: Request) {
  const body = await request.json();
  const created = bookingRepository.create({
    providerId: String(body.providerId),
    serviceId: String(body.serviceId),
    slotId: String(body.slotId),
    userId: String(body.userId),
    intakeAnswers: typeof body.intakeAnswers === "object" && body.intakeAnswers ? body.intakeAnswers : {}
  });

  return NextResponse.json(created, { status: 201 });
}
