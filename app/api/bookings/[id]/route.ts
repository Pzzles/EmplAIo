import { NextResponse } from "next/server";
import { bookingRepository } from "@/lib/provider-repo";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const action = String(body.action || "");

  if (action === "set_status") {
    const updated = bookingRepository.updateStatus(id, body.status);
    return NextResponse.json(updated);
  }

  if (action === "add_file") {
    const updated = bookingRepository.addFile(id, {
      name: String(body.name || "File"),
      fileUrl: String(body.fileUrl || ""),
      uploadedBy: body.uploadedBy === "provider" ? "provider" : "user"
    });
    return NextResponse.json(updated);
  }

  if (action === "request_revision") {
    const updated = bookingRepository.requestRevision(id, {
      message: String(body.message || ""),
      requestedBy: body.requestedBy === "provider" ? "provider" : "user"
    });
    return NextResponse.json(updated);
  }

  if (action === "resolve_revision") {
    const updated = bookingRepository.resolveRevision(id, String(body.revisionId || ""));
    return NextResponse.json(updated);
  }

  if (action === "deliver") {
    const updated = bookingRepository.addDelivery(id, {
      summary: String(body.summary || ""),
      fileUrls: Array.isArray(body.fileUrls) ? body.fileUrls : []
    });
    return NextResponse.json(updated);
  }

  if (action === "cancel_or_refund") {
    const updated = bookingRepository.requestCancellation(id, {
      requestedBy: body.requestedBy === "provider" ? "provider" : "user",
      reason: String(body.reason || ""),
      refundRequested: Boolean(body.refundRequested)
    });
    return NextResponse.json(updated);
  }

  if (action === "decide_cancellation") {
    const updated = bookingRepository.decideCancellation(id, body.decided === "approved" ? "approved" : "declined");
    return NextResponse.json(updated);
  }

  if (action === "open_dispute") {
    const updated = bookingRepository.openDispute(id, {
      openedBy: body.openedBy === "provider" ? "provider" : "user",
      reason: String(body.reason || "")
    });
    return NextResponse.json(updated);
  }

  if (action === "resolve_dispute") {
    const updated = bookingRepository.resolveDispute(id, String(body.resolution || ""));
    return NextResponse.json(updated);
  }

  return NextResponse.json({ message: "Unsupported action" }, { status: 400 });
}
