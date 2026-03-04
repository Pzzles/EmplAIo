"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/auth/auth-provider";
import { PageTransition } from "@/components/page-transition";
import { ServiceBooking } from "@/lib/types";

export function UserPortalClient() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<ServiceBooking[]>([]);

  useEffect(() => {
    if (!user?.id || user.role !== "user") return;
    fetch(`/api/bookings?userId=${user.id}`)
      .then((res) => res.json())
      .then((data: ServiceBooking[]) => setBookings(data));
  }, [user?.id, user?.role]);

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

  return (
    <PageTransition>
      <main className="space-y-6">
        <header className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
          <p className="text-sm uppercase tracking-wide text-sky-700">User Portal</p>
          <h1 className="mt-2 text-3xl font-semibold text-slate-900">Your service bookings</h1>
          <p className="mt-2 text-sm text-slate-600">Track your service requests and provider engagements in one place.</p>
        </header>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
          <h2 className="text-xl font-semibold text-slate-900">Bookings</h2>
          <div className="mt-4 space-y-3">
            {bookings.map((booking) => (
              <article key={booking.id} className="rounded-2xl border border-slate-200 p-4 text-sm text-slate-700">
                <p>Booking: {booking.id}</p>
                <p>Status: {booking.status}</p>
                <p>Created: {new Date(booking.createdAt).toLocaleString()}</p>
              </article>
            ))}
            {bookings.length === 0 && <p className="text-sm text-slate-600">No bookings yet. Browse providers to get started.</p>}
          </div>
          <Link href="/providers" className="mt-4 inline-block rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white">Browse providers</Link>
        </section>
      </main>
    </PageTransition>
  );
}
