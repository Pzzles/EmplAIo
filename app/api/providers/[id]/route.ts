import { NextResponse } from "next/server";
import {
  analyticsRepository,
  assetRepository,
  availabilityRepository,
  bookingRepository,
  complianceRepository,
  financeRepository,
  providerRepository,
  reviewRepository,
  serviceRepository
} from "@/lib/provider-repo";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const provider = providerRepository.findById(id);

  if (!provider) {
    return NextResponse.json({ message: "Provider not found" }, { status: 404 });
  }

  return NextResponse.json({
    ...provider,
    services: serviceRepository.listByProviderId(provider.id),
    slots: availabilityRepository.listByProviderId(provider.id),
    portfolio: assetRepository.listByProviderId(provider.id, "portfolio"),
    proofs: assetRepository.listByProviderId(provider.id, "proof"),
    reviews: reviewRepository.listByProviderId(provider.id),
    orders: bookingRepository.listByProviderId(provider.id),
    compliance: complianceRepository.getByProviderId(provider.id),
    consentLogs: complianceRepository.listConsentLogsByProviderId(provider.id),
    termsLogs: complianceRepository.listTermsLogsByProviderId(provider.id),
    payoutSettings: financeRepository.getPayoutSettings(provider.id),
    earnings: financeRepository.getEarningsSummary(provider.id),
    invoices: financeRepository.listInvoicesByProviderId(provider.id),
    analytics: analyticsRepository.getProviderAnalytics(provider.id)
  });
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const updated = providerRepository.update(id, body);

  if (!updated) {
    return NextResponse.json({ message: "Provider not found" }, { status: 404 });
  }

  return NextResponse.json(updated);
}
