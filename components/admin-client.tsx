"use client";

import { useEffect, useMemo, useState } from "react";
import { Job, ProviderProfile, Review, ServiceBooking } from "@/lib/types";
import { PageTransition } from "@/components/page-transition";

const ADMIN_PASSWORD = "lumina-admin";

type Props = {
  initialJobs: Job[];
};

export function AdminClient({ initialJobs }: Props) {
  const [password, setPassword] = useState("");
  const [allowed, setAllowed] = useState(false);
  const [jobs, setJobs] = useState<Job[]>(initialJobs);
  const [providers, setProviders] = useState<ProviderProfile[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [orders, setOrders] = useState<ServiceBooking[]>([]);
  const [form, setForm] = useState({
    title: "",
    company: "",
    location: "",
    description: "",
    role: "",
    experienceLevel: "Mid",
    techStack: "",
    tags: "",
    externalApplyUrl: "",
    featured: false
  });

  const analytics = useMemo(
    () => ({
      totalJobs: jobs.length,
      featured: jobs.filter((job) => job.featured).length,
      topRole: jobs[0]?.role ?? "N/A",
      analysesHint: jobs.length * 3 + 5
    }),
    [jobs]
  );

  const login = () => setAllowed(password === ADMIN_PASSWORD);

  useEffect(() => {
    if (!allowed) return;

    const load = async () => {
      const providersPayload = await fetch("/api/providers?verification=all").then((res) => res.json());
      const providerItems = providersPayload.providers as ProviderProfile[];
      setProviders(providerItems);

      const reviewItems = (await fetch("/api/reviews").then((res) => res.json())) as Review[];
      setReviews(reviewItems);

      const allOrders = await Promise.all(
        providerItems.map((provider) => fetch(`/api/bookings?providerId=${provider.id}`).then((res) => res.json() as Promise<ServiceBooking[]>))
      );
      setOrders(allOrders.flat());
    };

    load();
  }, [allowed]);

  const addJob = async () => {
    const payload = {
      ...form,
      experienceLevel: form.experienceLevel as Job["experienceLevel"],
      techStack: form.techStack.split(",").map((s) => s.trim()).filter(Boolean),
      tags: form.tags.split(",").map((s) => s.trim()).filter(Boolean)
    };

    const response = await fetch("/api/jobs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const created = (await response.json()) as Job;
    setJobs((current) => [created, ...current]);
  };

  const removeJob = async (id: string) => {
    await fetch(`/api/jobs/${id}`, { method: "DELETE" });
    setJobs((current) => current.filter((job) => job.id !== id));
  };

  const toggleFeatured = async (job: Job) => {
    await fetch(`/api/jobs/${job.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ featured: !job.featured })
    });

    setJobs((current) => current.map((entry) => (entry.id === job.id ? { ...entry, featured: !entry.featured } : entry)));
  };

  const setProviderStatus = async (providerId: string, verificationStatus: ProviderProfile["verificationStatus"]) => {
    const response = await fetch(`/api/providers/${providerId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ verificationStatus })
    });
    const updated = (await response.json()) as ProviderProfile;
    setProviders((current) => current.map((provider) => (provider.id === providerId ? { ...provider, ...updated } : provider)));
  };

  const toggleSuspension = async (provider: ProviderProfile) => {
    const response = await fetch(`/api/providers/${provider.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ suspended: !provider.suspended })
    });

    const updated = (await response.json()) as ProviderProfile;
    setProviders((current) => current.map((entry) => (entry.id === provider.id ? { ...entry, ...updated } : entry)));
  };

  const moderateReview = async (reviewId: string, moderationStatus: Review["moderationStatus"]) => {
    const response = await fetch(`/api/reviews/${reviewId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "moderate", moderationStatus })
    });

    const updated = (await response.json()) as Review;
    setReviews((current) => current.map((entry) => (entry.id === reviewId ? updated : entry)));
  };

  const resolveAppeal = async (reviewId: string, status: "approved" | "rejected") => {
    const response = await fetch(`/api/reviews/${reviewId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "resolve_appeal", status })
    });
    const updated = (await response.json()) as Review;
    setReviews((current) => current.map((entry) => (entry.id === reviewId ? updated : entry)));
  };

  const decideRefund = async (bookingId: string, decided: "approved" | "declined") => {
    const response = await fetch(`/api/bookings/${bookingId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "decide_cancellation", decided })
    });
    const updated = await response.json();
    setOrders((current) => current.map((entry) => (entry.id === updated.id ? updated : entry)));
  };

  const resolveDispute = async (bookingId: string) => {
    const response = await fetch(`/api/bookings/${bookingId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "resolve_dispute", resolution: "Moderator decision issued." })
    });
    const updated = await response.json();
    setOrders((current) => current.map((entry) => (entry.id === updated.id ? updated : entry)));
  };

  if (!allowed) {
    return (
      <PageTransition>
        <section className="mx-auto max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
          <p className="text-sm uppercase tracking-wide text-sky-700">Moderator access</p>
          <h1 className="mt-2 text-2xl font-semibold text-slate-900">Protected area</h1>
          <p className="mt-2 text-sm text-slate-600">MVP-only password protection. Replace with full auth in production.</p>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="mt-4 w-full rounded-xl border border-slate-300 px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            placeholder="Enter moderator password"
          />
          <button onClick={login} className="mt-3 w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white">Access moderator panel</button>
          {password && !allowed && password !== ADMIN_PASSWORD && <p className="mt-2 text-xs text-rose-600">Incorrect password.</p>}
        </section>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <section className="space-y-6">
        <header className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
          <p className="text-sm uppercase tracking-wide text-sky-700">Moderator dashboard</p>
          <h1 className="mt-2 text-3xl font-semibold text-slate-900">Trust, compliance, and marketplace controls</h1>
          <div className="mt-4 grid gap-3 sm:grid-cols-4">
            <Stat label="Live jobs" value={String(analytics.totalJobs)} />
            <Stat label="Featured" value={String(analytics.featured)} />
            <Stat label="Most popular roles" value={analytics.topRole} />
            <Stat label="CV analyses" value={String(analytics.analysesHint)} />
          </div>
        </header>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
          <h2 className="text-xl font-semibold text-slate-900">Add curated role</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <Input label="Job title" value={form.title} onChange={(v) => setForm((f) => ({ ...f, title: v }))} />
            <Input label="Company" value={form.company} onChange={(v) => setForm((f) => ({ ...f, company: v }))} />
            <Input label="Location" value={form.location} onChange={(v) => setForm((f) => ({ ...f, location: v }))} />
            <Input label="Role" value={form.role} onChange={(v) => setForm((f) => ({ ...f, role: v }))} />
            <Input label="Experience" value={form.experienceLevel} onChange={(v) => setForm((f) => ({ ...f, experienceLevel: v }))} />
            <Input label="External apply URL" value={form.externalApplyUrl} onChange={(v) => setForm((f) => ({ ...f, externalApplyUrl: v }))} />
            <Input label="Tech stack (comma)" value={form.techStack} onChange={(v) => setForm((f) => ({ ...f, techStack: v }))} />
            <Input label="Tags (comma)" value={form.tags} onChange={(v) => setForm((f) => ({ ...f, tags: v }))} />
          </div>
          <label className="mt-3 block text-sm text-slate-600">
            Description
            <textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} rows={3} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500" />
          </label>
          <label className="mt-3 inline-flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" checked={form.featured} onChange={(e) => setForm((f) => ({ ...f, featured: e.target.checked }))} /> Mark as featured
          </label>
          <button onClick={addJob} className="mt-4 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white">Publish role</button>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
          <h2 className="text-xl font-semibold text-slate-900">Manage roles</h2>
          <div className="mt-4 space-y-3">
            {jobs.map((job) => (
              <div key={job.id} className="rounded-2xl border border-slate-200 p-4">
                <p className="font-medium text-slate-900">{job.title} - {job.company}</p>
                <p className="text-sm text-slate-600">{job.location}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button onClick={() => toggleFeatured(job)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-700">{job.featured ? "Unfeature" : "Feature"}</button>
                  <button onClick={() => removeJob(job.id)} className="rounded-lg border border-rose-300 px-3 py-1.5 text-xs text-rose-700">Remove</button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
          <h2 className="text-xl font-semibold text-slate-900">Provider verification and suspension</h2>
          <div className="mt-4 space-y-3">
            {providers.map((provider) => (
              <article key={provider.id} className="rounded-2xl border border-slate-200 p-4">
                <p className="font-medium text-slate-900">{provider.displayName}</p>
                <p className="text-sm text-slate-600">{provider.headline || "No headline yet"}</p>
                <p className="mt-1 text-xs uppercase tracking-wide text-sky-700">{provider.verificationStatus} {provider.suspended ? "| Suspended" : ""}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button onClick={() => setProviderStatus(provider.id, "pending")} className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-700">Mark pending</button>
                  <button onClick={() => setProviderStatus(provider.id, "verified")} className="rounded-lg border border-emerald-300 px-3 py-1.5 text-xs text-emerald-700">Verify</button>
                  <button onClick={() => setProviderStatus(provider.id, "rejected")} className="rounded-lg border border-rose-300 px-3 py-1.5 text-xs text-rose-700">Reject</button>
                  <button onClick={() => toggleSuspension(provider)} className="rounded-lg border border-amber-300 px-3 py-1.5 text-xs text-amber-700">{provider.suspended ? "Reactivate" : "Suspend"}</button>
                </div>
              </article>
            ))}
            {providers.length === 0 && <p className="text-sm text-slate-600">No providers registered yet.</p>}
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
          <h2 className="text-xl font-semibold text-slate-900">Reviews moderation and appeals</h2>
          <div className="mt-4 space-y-3">
            {reviews.map((review) => (
              <article key={review.id} className="rounded-2xl border border-slate-200 p-4">
                <p className="text-sm text-slate-900">{review.rating}/5</p>
                <p className="text-sm text-slate-600">{review.comment}</p>
                <p className="text-xs uppercase tracking-wide text-sky-700">{review.moderationStatus}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button onClick={() => moderateReview(review.id, "published")} className="rounded-lg border border-emerald-300 px-3 py-1.5 text-xs text-emerald-700">Publish</button>
                  <button onClick={() => moderateReview(review.id, "removed")} className="rounded-lg border border-rose-300 px-3 py-1.5 text-xs text-rose-700">Remove</button>
                  {review.appeal?.status === "pending" && (
                    <>
                      <button onClick={() => resolveAppeal(review.id, "approved")} className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs">Approve appeal</button>
                      <button onClick={() => resolveAppeal(review.id, "rejected")} className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs">Reject appeal</button>
                    </>
                  )}
                </div>
              </article>
            ))}
            {reviews.length === 0 && <p className="text-sm text-slate-600">No reviews yet.</p>}
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
          <h2 className="text-xl font-semibold text-slate-900">Disputes and refunds</h2>
          <div className="mt-4 space-y-3">
            {orders.filter((order) => ["refund_requested", "disputed"].includes(order.status)).map((order) => (
              <article key={order.id} className="rounded-2xl border border-slate-200 p-4">
                <p className="font-medium text-slate-900">Order {order.id}</p>
                <p className="text-sm text-slate-600">Status: {order.status}</p>
                {order.cancellation && <p className="text-xs text-slate-500">Refund reason: {order.cancellation.reason}</p>}
                {order.dispute && <p className="text-xs text-slate-500">Dispute reason: {order.dispute.reason}</p>}
                <div className="mt-2 flex flex-wrap gap-2">
                  {order.status === "refund_requested" && (
                    <>
                      <button onClick={() => decideRefund(order.id, "approved")} className="rounded-lg border border-emerald-300 px-3 py-1.5 text-xs text-emerald-700">Approve refund</button>
                      <button onClick={() => decideRefund(order.id, "declined")} className="rounded-lg border border-rose-300 px-3 py-1.5 text-xs text-rose-700">Decline refund</button>
                    </>
                  )}
                  {order.status === "disputed" && (
                    <button onClick={() => resolveDispute(order.id)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs">Resolve dispute</button>
                  )}
                </div>
              </article>
            ))}
            {orders.filter((order) => ["refund_requested", "disputed"].includes(order.status)).length === 0 && <p className="text-sm text-slate-600">No active disputes or refund requests.</p>}
          </div>
        </section>
      </section>
    </PageTransition>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="text-lg font-semibold text-slate-900">{value}</p>
    </div>
  );
}

function Input({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="text-sm text-slate-600">
      {label}
      <input value={value} onChange={(e) => onChange(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500" />
    </label>
  );
}
