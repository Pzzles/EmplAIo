import { NextResponse } from "next/server";
import { bookingRepository, providerRepository } from "@/lib/provider-repo";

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
  if (!body.consentAccepted || !body.termsAccepted) {
    return NextResponse.json({ message: "Consent and terms acceptance required." }, { status: 400 });
  }

  const provider = providerRepository.findById(String(body.providerId));
  if (!provider || provider.suspended || !provider.acceptingNewClients) {
    return NextResponse.json({ message: "Provider unavailable for new bookings." }, { status: 400 });
  }

  const created = bookingRepository.create({
    providerId: String(body.providerId),
    serviceId: String(body.serviceId),
    slotId: String(body.slotId),
    userId: String(body.userId),
    intakeAnswers: typeof body.intakeAnswers === "object" && body.intakeAnswers ? body.intakeAnswers : {},
    consentAccepted: Boolean(body.consentAccepted),
    termsAccepted: Boolean(body.termsAccepted)
  });

  return NextResponse.json(created, { status: 201 });
}
