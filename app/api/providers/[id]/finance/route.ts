import { NextResponse } from "next/server";
import { financeRepository } from "@/lib/provider-repo";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return NextResponse.json({
    feeRate: financeRepository.platformFeeRate,
    payoutSettings: financeRepository.getPayoutSettings(id),
    earnings: financeRepository.getEarningsSummary(id),
    invoices: financeRepository.listInvoicesByProviderId(id)
  });
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const updated = financeRepository.updatePayoutSettings(id, {
    method: body.method,
    accountName: String(body.accountName || ""),
    accountNumber: String(body.accountNumber || ""),
    bankName: String(body.bankName || ""),
    payoutEmail: String(body.payoutEmail || ""),
    taxId: String(body.taxId || "")
  });

  return NextResponse.json(updated);
}
