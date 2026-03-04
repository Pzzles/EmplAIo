"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/auth/auth-provider";
import { PageTransition } from "@/components/page-transition";
import { ServiceBooking } from "@/lib/types";

export function UserPortalClient() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<ServiceBooking[]>([]);
  const [reviewForms, setReviewForms] = useState<Record<string, { rating: string; comment: string }>>({});
  const [orderAction, setOrderAction] = useState<Record<string, { fileName: string; fileUrl: string; revision: string; cancelReason: string; disputeReason: string }>>({});

  useEffect(() => {
    if (!user?.id || user.role !== "user") return;
    fetch(`/api/bookings?userId=${user.id}`)
      .then((res) => res.json())
      .then((data: ServiceBooking[]) => setBookings(data));
  }, [user?.id, user?.role]);

  const active = useMemo(() => bookings.filter((entry) => !["completed", "cancelled"].includes(entry.status)), [bookings]);

  if (!user) {
    return (
      <PageTransition>
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
          <p className="text-slate-600">Login first to open your user portal.</p>
          <Link href="/auth" className="mt-3 inline-block rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white">Go to login</Link>
        </section>
      </PageTransition>
    );
  }

  if (user.role !== "user") {
    return (
      <PageTransition>
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card text-slate-600">
          This portal is for user accounts.
        </section>
      </PageTransition>
    );
  }

  const patchOrder = async (bookingId: string, body: Record<string, unknown>) => {
    const response = await fetch(`/api/bookings/${bookingId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });

    const payload = await response.json();
    const next = payload.booking ?? payload;
    if (next?.id) {
      setBookings((current) => current.map((entry) => (entry.id === next.id ? next : entry)));
    }
  };

  const submitReview = async (booking: ServiceBooking) => {
    const form = reviewForms[booking.id];
    if (!form) return;

    await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        bookingId: booking.id,
        providerId: booking.providerId,
        userId: user.id,
        rating: Number(form.rating || 0),
        comment: form.comment || ""
      })
    });

    setReviewForms((current) => ({ ...current, [booking.id]: { rating: "", comment: "" } }));
  };

  return (
    <PageTransition>
      <main className="space-y-6">
        <header className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
          <p className="text-sm uppercase tracking-wide text-sky-700">User Portal</p>
          <h1 className="mt-2 text-3xl font-semibold text-slate-900">Orders, revisions, disputes, and reviews</h1>
          <p className="mt-2 text-sm text-slate-600">Track service requests and collaborate with providers in one flow.</p>
        </header>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
          <h2 className="text-xl font-semibold text-slate-900">Active orders</h2>
          <div className="mt-4 space-y-3">
            {active.map((booking) => {
              const action = orderAction[booking.id] ?? { fileName: "", fileUrl: "", revision: "", cancelReason: "", disputeReason: "" };
              return (
                <article key={booking.id} className="rounded-2xl border border-slate-200 p-4 text-sm text-slate-700">
                  <p>Order: {booking.id}</p>
                  <p>Status: {booking.status}</p>
                  <p>Created: {new Date(booking.createdAt).toLocaleString()}</p>

                  <div className="mt-3 grid gap-2 md:grid-cols-2">
                    <input value={action.fileName} onChange={(e) => setOrderAction((c) => ({ ...c, [booking.id]: { ...action, fileName: e.target.value } }))} placeholder="File name" className="rounded-lg border border-slate-300 px-2 py-1" />
                    <input value={action.fileUrl} onChange={(e) => setOrderAction((c) => ({ ...c, [booking.id]: { ...action, fileUrl: e.target.value } }))} placeholder="File URL" className="rounded-lg border border-slate-300 px-2 py-1" />
                    <button onClick={() => patchOrder(booking.id, { action: "add_file", uploadedBy: "user", name: action.fileName || "User file", fileUrl: action.fileUrl })} className="rounded-lg border border-slate-300 px-2 py-1 text-xs">Upload file</button>
                  </div>

                  <div className="mt-2 grid gap-2 md:grid-cols-2">
                    <input value={action.revision} onChange={(e) => setOrderAction((c) => ({ ...c, [booking.id]: { ...action, revision: e.target.value } }))} placeholder="Revision request" className="rounded-lg border border-slate-300 px-2 py-1" />
                    <button onClick={() => patchOrder(booking.id, { action: "request_revision", requestedBy: "user", message: action.revision })} className="rounded-lg border border-slate-300 px-2 py-1 text-xs">Request revision</button>
                  </div>

                  <div className="mt-2 grid gap-2 md:grid-cols-2">
                    <input value={action.cancelReason} onChange={(e) => setOrderAction((c) => ({ ...c, [booking.id]: { ...action, cancelReason: e.target.value } }))} placeholder="Cancellation/refund reason" className="rounded-lg border border-slate-300 px-2 py-1" />
                    <button onClick={() => patchOrder(booking.id, { action: "cancel_or_refund", requestedBy: "user", reason: action.cancelReason, refundRequested: true })} className="rounded-lg border border-amber-300 px-2 py-1 text-xs text-amber-700">Request refund</button>
                  </div>

                  <div className="mt-2 grid gap-2 md:grid-cols-2">
                    <input value={action.disputeReason} onChange={(e) => setOrderAction((c) => ({ ...c, [booking.id]: { ...action, disputeReason: e.target.value } }))} placeholder="Dispute reason" className="rounded-lg border border-slate-300 px-2 py-1" />
                    <button onClick={() => patchOrder(booking.id, { action: "open_dispute", openedBy: "user", reason: action.disputeReason })} className="rounded-lg border border-rose-300 px-2 py-1 text-xs text-rose-700">Open dispute</button>
                  </div>
                </article>
              );
            })}
            {active.length === 0 && <p className="text-sm text-slate-600">No active orders.</p>}
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
          <h2 className="text-xl font-semibold text-slate-900">Completed / closed orders</h2>
          <div className="mt-4 space-y-3">
            {bookings.filter((entry) => ["completed", "cancelled"].includes(entry.status)).map((booking) => {
              const review = reviewForms[booking.id] ?? { rating: "", comment: "" };
              return (
                <article key={booking.id} className="rounded-2xl border border-slate-200 p-4 text-sm text-slate-700">
                  <p>Order: {booking.id}</p>
                  <p>Status: {booking.status}</p>
                  <div className="mt-3 grid gap-2 md:grid-cols-2">
                    <input value={review.rating} onChange={(e) => setReviewForms((c) => ({ ...c, [booking.id]: { ...review, rating: e.target.value } }))} placeholder="Rating 1-5" className="rounded-lg border border-slate-300 px-2 py-1" />
                    <input value={review.comment} onChange={(e) => setReviewForms((c) => ({ ...c, [booking.id]: { ...review, comment: e.target.value } }))} placeholder="Review comment" className="rounded-lg border border-slate-300 px-2 py-1" />
                    <button onClick={() => submitReview(booking)} className="rounded-lg border border-slate-300 px-2 py-1 text-xs">Submit review</button>
                  </div>
                </article>
              );
            })}
            {bookings.filter((entry) => ["completed", "cancelled"].includes(entry.status)).length === 0 && <p className="text-sm text-slate-600">No completed orders yet.</p>}
          </div>
          <p className="mt-4 text-xs text-slate-500">Consent and terms are captured when booking is submitted.</p>
          <Link href="/providers" className="mt-4 inline-block rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white">Browse providers</Link>
        </section>
      </main>
    </PageTransition>
  );
}
