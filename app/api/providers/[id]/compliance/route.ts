import { NextResponse } from "next/server";
import { complianceRepository } from "@/lib/provider-repo";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return NextResponse.json({
    settings: complianceRepository.getByProviderId(id),
    consentLogs: complianceRepository.listConsentLogsByProviderId(id),
    termsLogs: complianceRepository.listTermsLogsByProviderId(id)
  });
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const updated = complianceRepository.update(id, {
    dataRetentionDays: Number(body.dataRetentionDays || 30),
    consentTemplate: String(body.consentTemplate || ""),
    termsVersion: String(body.termsVersion || "v1.0")
  });

  return NextResponse.json(updated);
}
