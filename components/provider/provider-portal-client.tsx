"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { PageTransition } from "@/components/page-transition";
import {
  AvailabilitySlot,
  ComplianceSettings,
  ConsentLog,
  EarningsSummary,
  IntakeField,
  Invoice,
  PayoutSettings,
  ProviderAnalytics,
  ProviderAsset,
  ProviderProfile,
  ProviderService,
  Review,
  ServiceBooking,
  TermsLog
} from "@/lib/types";

type ProviderPayload = ProviderProfile & {
  services: ProviderService[];
  slots: AvailabilitySlot[];
  portfolio: ProviderAsset[];
  proofs: ProviderAsset[];
  reviews: Review[];
  orders: ServiceBooking[];
  compliance: ComplianceSettings;
  consentLogs: ConsentLog[];
  termsLogs: TermsLog[];
  payoutSettings: PayoutSettings;
  earnings: EarningsSummary;
  invoices: Invoice[];
  analytics: ProviderAnalytics;
};

export function ProviderPortalClient() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<ProviderProfile | null>(null);
  const [services, setServices] = useState<ProviderService[]>([]);
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [portfolio, setPortfolio] = useState<ProviderAsset[]>([]);
  const [proofs, setProofs] = useState<ProviderAsset[]>([]);
  const [orders, setOrders] = useState<ServiceBooking[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [compliance, setCompliance] = useState<ComplianceSettings | null>(null);
  const [consentLogs, setConsentLogs] = useState<ConsentLog[]>([]);
  const [termsLogs, setTermsLogs] = useState<TermsLog[]>([]);
  const [payoutSettings, setPayoutSettings] = useState<PayoutSettings | null>(null);
  const [earnings, setEarnings] = useState<EarningsSummary | null>(null);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [analytics, setAnalytics] = useState<ProviderAnalytics | null>(null);
  const [feeRate, setFeeRate] = useState(0.12);
  const [status, setStatus] = useState<string | null>(null);

  const [onboarding, setOnboarding] = useState({
    displayName: "",
    headline: "",
    bio: "",
    logoUrl: "",
    coverUrl: "",
    introVideoUrl: "",
    serviceAreaMode: "remote",
    serviceAreaValue: "Remote",
    skills: "",
    industryTags: "",
    acceptingNewClients: true
  });

  const [serviceForm, setServiceForm] = useState({
    title: "",
    description: "",
    priceZar: "",
    turnaroundDays: "2",
    intakeFields: "Target role*\nCurrent CV concerns*"
  });
  const [slotForm, setSlotForm] = useState({ date: "", startTime: "10:00", endTime: "11:00" });
  const [assetForm, setAssetForm] = useState({ type: "portfolio", title: "", description: "", assetUrl: "" });
  const [complianceForm, setComplianceForm] = useState({ dataRetentionDays: "30", consentTemplate: "", termsVersion: "v1.0" });
  const [payoutForm, setPayoutForm] = useState({
    method: "bank_transfer",
    accountName: "",
    accountNumber: "",
    bankName: "",
    payoutEmail: "",
    taxId: ""
  });
  const [orderActions, setOrderActions] = useState<Record<string, { fileName: string; fileUrl: string; revision: string; deliverySummary: string; deliveryUrls: string; disputeReason: string }>>({});

  useEffect(() => {
    if (!user?.providerId) return;

    fetch(`/api/providers/${user.providerId}`)
      .then((res) => res.json())
      .then((data: ProviderPayload) => {
        setProfile(data);
        setServices(data.services);
        setSlots(data.slots);
        setPortfolio(data.portfolio);
        setProofs(data.proofs);
        setOrders(data.orders);
        setReviews(data.reviews);
        setCompliance(data.compliance);
        setConsentLogs(data.consentLogs);
        setTermsLogs(data.termsLogs);
        setPayoutSettings(data.payoutSettings);
        setEarnings(data.earnings);
        setInvoices(data.invoices);
        setAnalytics(data.analytics);
        setComplianceForm({
          dataRetentionDays: String(data.compliance.dataRetentionDays),
          consentTemplate: data.compliance.consentTemplate,
          termsVersion: data.compliance.termsVersion
        });
        setPayoutForm({
          method: data.payoutSettings.method,
          accountName: data.payoutSettings.accountName,
          accountNumber: data.payoutSettings.accountNumber,
          bankName: data.payoutSettings.bankName,
          payoutEmail: data.payoutSettings.payoutEmail,
          taxId: data.payoutSettings.taxId
        });
        setOnboarding((current) => ({
          ...current,
          displayName: data.displayName,
          headline: data.headline,
          bio: data.bio,
          logoUrl: data.logoUrl,
          coverUrl: data.coverUrl,
          introVideoUrl: data.introVideoUrl,
          serviceAreaMode: data.serviceAreaMode,
          serviceAreaValue: data.serviceAreaValue,
          skills: data.skills.join(", "),
          industryTags: data.industryTags.join(", "),
          acceptingNewClients: data.acceptingNewClients
        }));
      });
    fetch(`/api/providers/${user.providerId}/finance`)
      .then((res) => res.json())
      .then((payload: { feeRate: number }) => setFeeRate(payload.feeRate));
  }, [user?.providerId]);

  const intakeFields = useMemo(
    () =>
      serviceForm.intakeFields
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line): IntakeField => ({
          id: line.toLowerCase().replace(/[^a-z0-9]+/g, "_").slice(0, 40),
          label: line.replace(/\*$/, "").trim(),
          required: line.endsWith("*")
        })),
    [serviceForm.intakeFields]
  );

  const orderBuckets = useMemo(() => {
    return {
      new: orders.filter((entry) => entry.status === "new"),
      active: orders.filter((entry) => ["in_progress", "waiting_client", "delivered"].includes(entry.status)),
      risk: orders.filter((entry) => ["refund_requested", "disputed", "cancelled"].includes(entry.status)),
      done: orders.filter((entry) => entry.status === "completed")
    };
  }, [orders]);

  if (!user) {
    return (
      <PageTransition>
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
          <p className="text-slate-600">Login first to access provider tools.</p>
          <Link href="/auth" className="mt-3 inline-block rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white">Go to login</Link>
        </section>
      </PageTransition>
    );
  }

  if (user.role !== "provider") {
    return (
      <PageTransition>
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card text-slate-600">
          This portal is for service providers only.
        </section>
      </PageTransition>
    );
  }

  const saveOnboarding = async (event: FormEvent) => {
    event.preventDefault();
    const response = await fetch("/api/providers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: user.id,
        ...onboarding,
        skills: onboarding.skills.split(",").map((item) => item.trim()).filter(Boolean),
        industryTags: onboarding.industryTags.split(",").map((item) => item.trim()).filter(Boolean)
      })
    });

    if (!response.ok) {
      setStatus("Could not save profile.");
      return;
    }

    const updated = (await response.json()) as ProviderProfile;
    setProfile(updated);
    setStatus("Profile saved. Verification moved to pending review.");
  };

  const updateQuickSettings = async (updates: Partial<ProviderProfile>) => {
    if (!user.providerId) return;
    const response = await fetch(`/api/providers/${user.providerId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates)
    });
    const updated = (await response.json()) as ProviderProfile;
    setProfile(updated);
  };

  const addService = async (event: FormEvent) => {
    event.preventDefault();
    if (!user.providerId) return;
    const response = await fetch(`/api/providers/${user.providerId}/services`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: serviceForm.title,
        description: serviceForm.description,
        priceZar: Number(serviceForm.priceZar),
        turnaroundDays: Number(serviceForm.turnaroundDays),
        intakeFields
      })
    });

    const created = (await response.json()) as ProviderService;
    setServices((current) => [created, ...current]);
    setServiceForm({ title: "", description: "", priceZar: "", turnaroundDays: "2", intakeFields: "Target role*" });
  };

  const removeService = async (serviceId: string) => {
    if (!user.providerId) return;
    await fetch(`/api/providers/${user.providerId}/services/${serviceId}`, { method: "DELETE" });
    setServices((current) => current.filter((service) => service.id !== serviceId));
  };

  const addSlot = async (event: FormEvent) => {
    event.preventDefault();
    if (!user.providerId) return;
    const response = await fetch(`/api/providers/${user.providerId}/availability`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(slotForm)
    });
    const created = (await response.json()) as AvailabilitySlot;
    setSlots((current) => [created, ...current]);
  };

  const addAsset = async (event: FormEvent) => {
    event.preventDefault();
    if (!user.providerId) return;

    const response = await fetch(`/api/providers/${user.providerId}/assets`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(assetForm)
    });

    const created = (await response.json()) as ProviderAsset;
    if (created.type === "portfolio") {
      setPortfolio((current) => [created, ...current]);
    } else {
      setProofs((current) => [created, ...current]);
    }

    setAssetForm({ type: "portfolio", title: "", description: "", assetUrl: "" });
  };

  const removeAsset = async (assetId: string, type: "portfolio" | "proof") => {
    if (!user.providerId) return;
    await fetch(`/api/providers/${user.providerId}/assets/${assetId}`, { method: "DELETE" });
    if (type === "portfolio") {
      setPortfolio((current) => current.filter((entry) => entry.id !== assetId));
    } else {
      setProofs((current) => current.filter((entry) => entry.id !== assetId));
    }
  };

  const patchOrder = async (bookingId: string, body: Record<string, unknown>) => {
    const response = await fetch(`/api/bookings/${bookingId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    const payload = await response.json();
    const maybeBooking = payload.booking ?? payload;
    if (maybeBooking?.id) {
      setOrders((current) => current.map((entry) => (entry.id === maybeBooking.id ? maybeBooking : entry)));
    }
  };

  const saveCompliance = async (event: FormEvent) => {
    event.preventDefault();
    if (!user.providerId) return;

    const response = await fetch(`/api/providers/${user.providerId}/compliance`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        dataRetentionDays: Number(complianceForm.dataRetentionDays),
        consentTemplate: complianceForm.consentTemplate,
        termsVersion: complianceForm.termsVersion
      })
    });

    const updated = (await response.json()) as ComplianceSettings;
    setCompliance(updated);
    setStatus("Compliance settings saved.");
  };

  const savePayout = async (event: FormEvent) => {
    event.preventDefault();
    if (!user.providerId) return;

    const response = await fetch(`/api/providers/${user.providerId}/finance`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payoutForm)
    });

    const updated = (await response.json()) as PayoutSettings;
    setPayoutSettings(updated);
    setStatus("Payout settings saved.");
  };

  const appealReview = async (reviewId: string) => {
    await fetch(`/api/reviews/${reviewId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "appeal", message: "Requesting second moderation review." })
    });

    const refreshed = await fetch(`/api/reviews?providerId=${profile?.id}`).then((res) => res.json());
    setReviews(refreshed);
  };

  return (
    <PageTransition>
      <main className="space-y-6">
        <header className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
          <p className="text-sm uppercase tracking-wide text-sky-700">Service Provider Portal</p>
          <h1 className="mt-2 text-3xl font-semibold text-slate-900">Operations, delivery, and compliance in one view</h1>
          <p className="mt-2 text-sm text-slate-600">Verification status: <span className="font-medium">{profile?.verificationStatus ?? "unverified"}</span></p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              onClick={() => updateQuickSettings({ acceptingNewClients: !profile?.acceptingNewClients })}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-700"
            >
              {profile?.acceptingNewClients ? "Pause new clients" : "Accept new clients"}
            </button>
            {profile && <Link href={`/providers/${profile.id}`} className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-700">View public profile</Link>}
          </div>
        </header>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
          <h2 className="text-xl font-semibold text-slate-900">Onboarding and branding</h2>
          <form onSubmit={saveOnboarding} className="mt-4 grid gap-3 md:grid-cols-2">
            <Field label="Display name" value={onboarding.displayName} onChange={(v) => setOnboarding((c) => ({ ...c, displayName: v }))} />
            <Field label="Headline" value={onboarding.headline} onChange={(v) => setOnboarding((c) => ({ ...c, headline: v }))} />
            <Field label="Logo URL" value={onboarding.logoUrl} onChange={(v) => setOnboarding((c) => ({ ...c, logoUrl: v }))} />
            <Field label="Cover URL" value={onboarding.coverUrl} onChange={(v) => setOnboarding((c) => ({ ...c, coverUrl: v }))} />
            <Field label="Intro video URL" value={onboarding.introVideoUrl} onChange={(v) => setOnboarding((c) => ({ ...c, introVideoUrl: v }))} />
            <label className="text-sm text-slate-600">
              Service area mode
              <select value={onboarding.serviceAreaMode} onChange={(e) => setOnboarding((c) => ({ ...c, serviceAreaMode: e.target.value }))} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2">
                <option value="remote">Remote</option>
                <option value="global">Global</option>
                <option value="country">Country</option>
                <option value="city">City</option>
              </select>
            </label>
            <Field label="Service area value" value={onboarding.serviceAreaValue} onChange={(v) => setOnboarding((c) => ({ ...c, serviceAreaValue: v }))} />
            <Field label="Skills (comma)" value={onboarding.skills} onChange={(v) => setOnboarding((c) => ({ ...c, skills: v }))} />
            <Field label="Industry tags (comma)" value={onboarding.industryTags} onChange={(v) => setOnboarding((c) => ({ ...c, industryTags: v }))} />
            <label className="md:col-span-2 text-sm text-slate-600">
              Bio
              <textarea value={onboarding.bio} onChange={(e) => setOnboarding((c) => ({ ...c, bio: e.target.value }))} rows={4} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2" />
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-slate-700 md:col-span-2">
              <input type="checkbox" checked={onboarding.acceptingNewClients} onChange={(e) => setOnboarding((c) => ({ ...c, acceptingNewClients: e.target.checked }))} /> Accepting new clients
            </label>
            <button className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white md:col-span-2">Save onboarding</button>
          </form>
          {status && <p className="mt-3 text-sm text-sky-700">{status}</p>}
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
          <h2 className="text-xl font-semibold text-slate-900">Service catalog and intake templates</h2>
          <form onSubmit={addService} className="mt-4 grid gap-3 md:grid-cols-2">
            <Field label="Service title" value={serviceForm.title} onChange={(v) => setServiceForm((c) => ({ ...c, title: v }))} />
            <Field label="Price (ZAR)" value={serviceForm.priceZar} onChange={(v) => setServiceForm((c) => ({ ...c, priceZar: v }))} />
            <Field label="Turnaround days" value={serviceForm.turnaroundDays} onChange={(v) => setServiceForm((c) => ({ ...c, turnaroundDays: v }))} />
            <label className="text-sm text-slate-600 md:col-span-2">
              Description
              <textarea value={serviceForm.description} onChange={(e) => setServiceForm((c) => ({ ...c, description: e.target.value }))} rows={3} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2" />
            </label>
            <label className="text-sm text-slate-600 md:col-span-2">
              Intake fields (one per line, append * for required)
              <textarea value={serviceForm.intakeFields} onChange={(e) => setServiceForm((c) => ({ ...c, intakeFields: e.target.value }))} rows={4} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2" />
            </label>
            <button className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white md:col-span-2">Add service</button>
          </form>

          <div className="mt-4 space-y-3">
            {services.map((service) => (
              <article key={service.id} className="rounded-2xl border border-slate-200 p-4">
                <p className="font-medium text-slate-900">{service.title}</p>
                <p className="text-sm text-slate-600">{service.description}</p>
                <p className="mt-1 text-sm text-slate-700">R {service.priceZar} | {service.turnaroundDays} days</p>
                <p className="mt-1 text-xs text-slate-500">Intake fields: {service.intakeFields.map((field) => field.label).join(", ") || "None"}</p>
                <button onClick={() => removeService(service.id)} className="mt-2 rounded-lg border border-rose-300 px-3 py-1 text-xs text-rose-700">Remove</button>
              </article>
            ))}
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
          <h2 className="text-xl font-semibold text-slate-900">Availability and booking slots</h2>
          <form onSubmit={addSlot} className="mt-4 grid gap-3 md:grid-cols-3">
            <Field label="Date" value={slotForm.date} onChange={(v) => setSlotForm((c) => ({ ...c, date: v }))} type="date" />
            <Field label="Start" value={slotForm.startTime} onChange={(v) => setSlotForm((c) => ({ ...c, startTime: v }))} type="time" />
            <Field label="End" value={slotForm.endTime} onChange={(v) => setSlotForm((c) => ({ ...c, endTime: v }))} type="time" />
            <button className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white md:col-span-3">Add slot</button>
          </form>

          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {slots.map((slot) => (
              <div key={slot.id} className="rounded-2xl border border-slate-200 p-3 text-sm text-slate-700">
                {slot.date} {slot.startTime}-{slot.endTime}
                <p className="text-xs text-slate-500">{slot.isBooked ? "Booked" : "Open"}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
          <h2 className="text-xl font-semibold text-slate-900">Portfolio and proof-of-work library</h2>
          <form onSubmit={addAsset} className="mt-4 grid gap-3 md:grid-cols-2">
            <label className="text-sm text-slate-600">
              Type
              <select value={assetForm.type} onChange={(e) => setAssetForm((c) => ({ ...c, type: e.target.value }))} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2">
                <option value="portfolio">Portfolio</option>
                <option value="proof">Proof</option>
              </select>
            </label>
            <Field label="Title" value={assetForm.title} onChange={(v) => setAssetForm((c) => ({ ...c, title: v }))} />
            <label className="text-sm text-slate-600 md:col-span-2">
              Description
              <textarea value={assetForm.description} onChange={(e) => setAssetForm((c) => ({ ...c, description: e.target.value }))} rows={3} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2" />
            </label>
            <Field label="Asset URL" value={assetForm.assetUrl} onChange={(v) => setAssetForm((c) => ({ ...c, assetUrl: v }))} />
            <button className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white md:col-span-2">Publish asset</button>
          </form>

          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {[...portfolio, ...proofs].map((asset) => (
              <article key={asset.id} className="rounded-2xl border border-slate-200 p-3">
                <p className="text-xs uppercase tracking-wide text-sky-700">{asset.type}</p>
                <p className="font-medium text-slate-900">{asset.title}</p>
                <p className="text-sm text-slate-600">{asset.description}</p>
                <a href={asset.assetUrl} target="_blank" rel="noreferrer" className="text-sm text-sky-700 hover:underline">View</a>
                <button onClick={() => removeAsset(asset.id, asset.type)} className="ml-3 rounded-lg border border-rose-300 px-2 py-1 text-xs text-rose-700">Remove</button>
              </article>
            ))}
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
          <h2 className="text-xl font-semibold text-slate-900">Order management board</h2>
          <div className="mt-4 grid gap-4 lg:grid-cols-4">
            <OrderColumn title="New" entries={orderBuckets.new} />
            <OrderColumn title="Active" entries={orderBuckets.active} />
            <OrderColumn title="Risk" entries={orderBuckets.risk} />
            <OrderColumn title="Done" entries={orderBuckets.done} />
          </div>

          <div className="mt-5 space-y-3">
            {orders.map((order) => {
              const action = orderActions[order.id] ?? { fileName: "", fileUrl: "", revision: "", deliverySummary: "", deliveryUrls: "", disputeReason: "" };
              return (
                <article key={order.id} className="rounded-2xl border border-slate-200 p-4">
                  <p className="font-medium text-slate-900">Order {order.id}</p>
                  <p className="text-sm text-slate-600">Status: {order.status}</p>

                  <div className="mt-2 flex flex-wrap gap-2">
                    <button onClick={() => patchOrder(order.id, { action: "set_status", status: "in_progress" })} className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs">Start</button>
                    <button onClick={() => patchOrder(order.id, { action: "set_status", status: "completed" })} className="rounded-lg border border-emerald-300 px-2.5 py-1 text-xs text-emerald-700">Complete</button>
                    <button onClick={() => patchOrder(order.id, { action: "resolve_dispute", resolution: "Admin-assisted resolution complete." })} className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs">Resolve dispute</button>
                  </div>

                  <div className="mt-3 grid gap-2 md:grid-cols-2">
                    <input placeholder="File name" value={action.fileName} onChange={(e) => setOrderActions((c) => ({ ...c, [order.id]: { ...action, fileName: e.target.value } }))} className="rounded-lg border border-slate-300 px-2 py-1 text-sm" />
                    <input placeholder="File URL" value={action.fileUrl} onChange={(e) => setOrderActions((c) => ({ ...c, [order.id]: { ...action, fileUrl: e.target.value } }))} className="rounded-lg border border-slate-300 px-2 py-1 text-sm" />
                    <button onClick={() => patchOrder(order.id, { action: "add_file", uploadedBy: "provider", name: action.fileName || "Provider file", fileUrl: action.fileUrl })} className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs">Upload file</button>
                  </div>

                  <div className="mt-2 grid gap-2 md:grid-cols-2">
                    <input placeholder="Revision message" value={action.revision} onChange={(e) => setOrderActions((c) => ({ ...c, [order.id]: { ...action, revision: e.target.value } }))} className="rounded-lg border border-slate-300 px-2 py-1 text-sm" />
                    <button onClick={() => patchOrder(order.id, { action: "request_revision", requestedBy: "provider", message: action.revision })} className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs">Request revision</button>
                  </div>

                  <div className="mt-2 grid gap-2 md:grid-cols-2">
                    <input placeholder="Delivery summary" value={action.deliverySummary} onChange={(e) => setOrderActions((c) => ({ ...c, [order.id]: { ...action, deliverySummary: e.target.value } }))} className="rounded-lg border border-slate-300 px-2 py-1 text-sm" />
                    <input placeholder="Delivery file URLs (comma)" value={action.deliveryUrls} onChange={(e) => setOrderActions((c) => ({ ...c, [order.id]: { ...action, deliveryUrls: e.target.value } }))} className="rounded-lg border border-slate-300 px-2 py-1 text-sm" />
                    <button onClick={() => patchOrder(order.id, { action: "deliver", summary: action.deliverySummary, fileUrls: action.deliveryUrls.split(",").map((entry) => entry.trim()).filter(Boolean) })} className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs">Submit final delivery</button>
                  </div>

                  <div className="mt-2 grid gap-2 md:grid-cols-2">
                    <input placeholder="Dispute reason" value={action.disputeReason} onChange={(e) => setOrderActions((c) => ({ ...c, [order.id]: { ...action, disputeReason: e.target.value } }))} className="rounded-lg border border-slate-300 px-2 py-1 text-sm" />
                    <button onClick={() => patchOrder(order.id, { action: "open_dispute", openedBy: "provider", reason: action.disputeReason })} className="rounded-lg border border-amber-300 px-2.5 py-1 text-xs text-amber-700">Open dispute</button>
                  </div>
                </article>
              );
            })}
            {orders.length === 0 && <p className="text-sm text-slate-600">No orders yet.</p>}
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
          <h2 className="text-xl font-semibold text-slate-900">Compliance center</h2>
          <form onSubmit={saveCompliance} className="mt-4 grid gap-3 md:grid-cols-2">
            <Field label="Data retention (days)" value={complianceForm.dataRetentionDays} onChange={(v) => setComplianceForm((c) => ({ ...c, dataRetentionDays: v }))} />
            <Field label="Terms version" value={complianceForm.termsVersion} onChange={(v) => setComplianceForm((c) => ({ ...c, termsVersion: v }))} />
            <label className="text-sm text-slate-600 md:col-span-2">
              Consent template
              <textarea value={complianceForm.consentTemplate} onChange={(e) => setComplianceForm((c) => ({ ...c, consentTemplate: e.target.value }))} rows={3} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2" />
            </label>
            <button className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white md:col-span-2">Save compliance settings</button>
          </form>

          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 p-3">
              <p className="text-sm font-medium text-slate-900">Consent logs</p>
              <p className="text-xs text-slate-500">{consentLogs.length} records</p>
            </div>
            <div className="rounded-2xl border border-slate-200 p-3">
              <p className="text-sm font-medium text-slate-900">Terms logs</p>
              <p className="text-xs text-slate-500">{termsLogs.length} records</p>
            </div>
          </div>
          <p className="mt-3 text-xs text-slate-500">CV/client files should be deleted based on your retention window to reduce privacy risk.</p>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
          <h2 className="text-xl font-semibold text-slate-900">Reviews and moderation appeals</h2>
          <div className="mt-4 space-y-3">
            {reviews.map((review) => (
              <article key={review.id} className="rounded-2xl border border-slate-200 p-3">
                <p className="text-sm text-slate-900">{review.rating}/5</p>
                <p className="text-sm text-slate-600">{review.comment}</p>
                <p className="text-xs uppercase tracking-wide text-sky-700">{review.moderationStatus}</p>
                {review.moderationStatus === "removed" && (
                  <button onClick={() => appealReview(review.id)} className="mt-2 rounded-lg border border-slate-300 px-2.5 py-1 text-xs">Request appeal</button>
                )}
                {review.appeal?.status === "pending" && <p className="mt-1 text-xs text-amber-700">Appeal pending moderator review.</p>}
              </article>
            ))}
            {reviews.length === 0 && <p className="text-sm text-slate-600">No reviews yet.</p>}
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
          <h2 className="text-xl font-semibold text-slate-900">Earnings and fee breakdown</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-4">
            <Stat label="Gross revenue" value={`R ${(earnings?.grossRevenue ?? 0).toFixed(2)}`} />
            <Stat label="Platform fees" value={`R ${(earnings?.totalFees ?? 0).toFixed(2)}`} />
            <Stat label="Net earnings" value={`R ${(earnings?.netEarnings ?? 0).toFixed(2)}`} />
            <Stat label="Pending payout" value={`R ${(earnings?.pendingPayout ?? 0).toFixed(2)}`} />
          </div>
          <p className="mt-3 text-xs text-slate-500">Platform fee rate: {(feeRate * 100).toFixed(1)}%</p>

          <form onSubmit={savePayout} className="mt-4 grid gap-3 md:grid-cols-2">
            <label className="text-sm text-slate-600">
              Payout method
              <select value={payoutForm.method} onChange={(e) => setPayoutForm((c) => ({ ...c, method: e.target.value }))} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2">
                <option value="bank_transfer">Bank transfer</option>
                <option value="wallet">Wallet</option>
              </select>
            </label>
            <Field label="Account name" value={payoutForm.accountName} onChange={(v) => setPayoutForm((c) => ({ ...c, accountName: v }))} />
            <Field label="Account number" value={payoutForm.accountNumber} onChange={(v) => setPayoutForm((c) => ({ ...c, accountNumber: v }))} />
            <Field label="Bank name" value={payoutForm.bankName} onChange={(v) => setPayoutForm((c) => ({ ...c, bankName: v }))} />
            <Field label="Payout email" value={payoutForm.payoutEmail} onChange={(v) => setPayoutForm((c) => ({ ...c, payoutEmail: v }))} />
            <Field label="Tax ID" value={payoutForm.taxId} onChange={(v) => setPayoutForm((c) => ({ ...c, taxId: v }))} />
            <button className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white md:col-span-2">Save payout setup</button>
          </form>

          <div className="mt-4 space-y-2">
            {invoices.map((invoice) => (
              <article key={invoice.id} className="rounded-2xl border border-slate-200 p-3 text-sm text-slate-700">
                <p className="font-medium text-slate-900">Invoice {invoice.id}</p>
                <p>Gross: R {invoice.amountGross.toFixed(2)} | Fee: R {invoice.platformFee.toFixed(2)} | Net: R {invoice.amountNet.toFixed(2)}</p>
                <p>Status: {invoice.status}</p>
                <a href={`/api/invoices/${invoice.id}`} target="_blank" rel="noreferrer" className="text-sky-700 hover:underline">View invoice/receipt</a>
              </article>
            ))}
            {invoices.length === 0 && <p className="text-sm text-slate-600">No invoices yet.</p>}
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
          <h2 className="text-xl font-semibold text-slate-900">Analytics dashboard</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-4">
            <Stat label="Profile views" value={String(analytics?.profileViews ?? 0)} />
            <Stat label="Inquiries" value={String(analytics?.inquiries ?? 0)} />
            <Stat label="Booking requests" value={String(analytics?.bookingRequests ?? 0)} />
            <Stat label="Completed orders" value={String(analytics?.completedOrders ?? 0)} />
            <Stat label="Repeat clients" value={String(analytics?.repeatClients ?? 0)} />
            <Stat label="Conversion" value={`${analytics?.conversionRate ?? 0}%`} />
            <Stat label="Average rating" value={String(analytics?.averageRating ?? 0)} />
          </div>
        </section>
      </main>
    </PageTransition>
  );
}

function OrderColumn({ title, entries }: { title: string; entries: ServiceBooking[] }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
      <p className="text-sm font-medium text-slate-900">{title}</p>
      <p className="text-xs text-slate-500">{entries.length} orders</p>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text"
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
}) {
  return (
    <label className="text-sm text-slate-600">
      {label}
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2" />
    </label>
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
