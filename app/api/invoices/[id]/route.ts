import { NextResponse } from "next/server";
import { financeRepository } from "@/lib/provider-repo";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const invoice = financeRepository.findInvoiceById(id);

  if (!invoice) {
    return NextResponse.json({ message: "Invoice not found" }, { status: 404 });
  }

  return NextResponse.json({
    ...invoice,
    lineItems: [
      { label: "Service Gross", amount: invoice.amountGross },
      { label: "Platform Fee", amount: -invoice.platformFee },
      { label: "Provider Net", amount: invoice.amountNet }
    ]
  });
}
