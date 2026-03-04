"use client";

import { FormEvent, useMemo, useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { AvailabilitySlot, ComplianceSettings, ProviderAsset, ProviderProfile, ProviderService, Review } from "@/lib/types";

type Props = {
  provider: ProviderProfile;
  services: ProviderService[];
  slots: AvailabilitySlot[];
  portfolio: ProviderAsset[];
  proofs: ProviderAsset[];
  reviews: Review[];
  compliance: ComplianceSettings;
};

export function ProviderPublicProfileClient({
  provider,
  services,
  slots,
  portfolio,
  proofs,
  reviews,
  compliance
}: Props) {
  const { user } = useAuth();
  const [serviceId, setServiceId] = useState(services[0]?.id ?? "");
  const [slotId, setSlotId] = useState(slots.find((slot) => !slot.isBooked)?.id ?? "");
  const [intakeAnswers, setIntakeAnswers] = useState<Record<string, string>>({});
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  const selectedService = useMemo(() => services.find((service) => service.id === serviceId), [services, serviceId]);
  const openSlots = useMemo(() => slots.filter((slot) => !slot.isBooked), [slots]);
  const publicReviews = useMemo(() => reviews.filter((review) => review.moderationStatus === "published"), [reviews]);
  const avgRating =
    publicReviews.length > 0
      ? (publicReviews.reduce((acc, entry) => acc + entry.rating, 0) / publicReviews.length).toFixed(1)
      : "-";

  const submitBooking = async (event: FormEvent) => {
    event.preventDefault();

    if (!user || user.role !== "user") {
      setStatus("Login as a user account to book this service.");
      return;
    }

    const response = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        providerId: provider.id,
        serviceId,
        slotId,
        userId: user.id,
        intakeAnswers,
        consentAccepted,
        termsAccepted
      })
    });

    if (!response.ok) {
      const error = await response.json();
      setStatus(error.message || "Could not place booking.");
      return;
    }

    setStatus("Booking submitted. Provider will confirm next steps.");
  };

  return (
    <section className="space-y-6">
      <header className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card">
        <div className="h-32 bg-gradient-to-r from-sky-200 to-blue-200" style={provider.coverUrl ? { backgroundImage: `url(${provider.coverUrl})`, backgroundSize: "cover" } : undefined} />
        <div className="p-6">
          <p className="text-xs uppercase tracking-wide text-sky-700">{provider.verificationStatus}</p>
          <h1 className="mt-2 text-3xl font-semibold text-slate-900">{provider.displayName}</h1>
          <p className="mt-2 text-slate-600">{provider.headline}</p>
          <p className="mt-2 text-sm text-slate-600">{provider.bio}</p>
          <p className="mt-2 text-sm text-slate-700">Rating: {avgRating} ({publicReviews.length} reviews)</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {provider.skills.map((skill) => <span key={skill} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-700">{skill}</span>)}
          </div>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-card lg:col-span-2">
          <h2 className="text-xl font-semibold text-slate-900">Service catalog</h2>
          <div className="mt-3 space-y-3">
            {services.map((service) => (
              <article key={service.id} className="rounded-2xl border border-slate-200 p-4">
                <p className="font-medium text-slate-900">{service.title}</p>
                <p className="mt-1 text-sm text-slate-600">{service.description}</p>
                <p className="mt-2 text-sm text-slate-700">R {service.priceZar} | {service.turnaroundDays} day turnaround</p>
              </article>
            ))}
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-card">
          <h2 className="text-xl font-semibold text-slate-900">Book a slot</h2>
          <form onSubmit={submitBooking} className="mt-3 space-y-3">
            <label className="block text-sm text-slate-600">
              Service
              <select value={serviceId} onChange={(e) => setServiceId(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2">
                {services.map((service) => <option key={service.id} value={service.id}>{service.title}</option>)}
              </select>
            </label>

            <label className="block text-sm text-slate-600">
              Available slot
              <select value={slotId} onChange={(e) => setSlotId(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2">
                {openSlots.map((slot) => <option key={slot.id} value={slot.id}>{slot.date} {slot.startTime}-{slot.endTime}</option>)}
              </select>
            </label>

            {selectedService?.intakeFields.map((field) => (
              <label key={field.id} className="block text-sm text-slate-600">
                {field.label}
                <input
                  required={field.required}
                  value={intakeAnswers[field.id] ?? ""}
                  onChange={(e) => setIntakeAnswers((current) => ({ ...current, [field.id]: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2"
                />
              </label>
            ))}

            <label className="block rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
              <input type="checkbox" checked={consentAccepted} onChange={(e) => setConsentAccepted(e.target.checked)} className="mr-2" />
              {compliance.consentTemplate}
            </label>
            <label className="block rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
              <input type="checkbox" checked={termsAccepted} onChange={(e) => setTermsAccepted(e.target.checked)} className="mr-2" />
              I accept provider terms ({compliance.termsVersion}).
            </label>

            <button type="submit" className="w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white">Submit booking</button>
            <p className="text-xs text-slate-500">Service purchases and outcomes are not guaranteed by platform.</p>
            {status && <p className="text-sm text-sky-700">{status}</p>}
          </form>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-card">
          <h2 className="text-xl font-semibold text-slate-900">Portfolio</h2>
          <div className="mt-3 space-y-2">
            {portfolio.map((item) => (
              <article key={item.id} className="rounded-2xl border border-slate-200 p-3">
                <p className="font-medium text-slate-900">{item.title}</p>
                <p className="text-sm text-slate-600">{item.description}</p>
                <a href={item.assetUrl} target="_blank" rel="noreferrer" className="text-sm text-sky-700 hover:underline">View asset</a>
              </article>
            ))}
            {portfolio.length === 0 && <p className="text-sm text-slate-600">No portfolio items yet.</p>}
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-card">
          <h2 className="text-xl font-semibold text-slate-900">Proof of work</h2>
          <div className="mt-3 space-y-2">
            {proofs.map((item) => (
              <article key={item.id} className="rounded-2xl border border-slate-200 p-3">
                <p className="font-medium text-slate-900">{item.title}</p>
                <p className="text-sm text-slate-600">{item.description}</p>
                <a href={item.assetUrl} target="_blank" rel="noreferrer" className="text-sm text-sky-700 hover:underline">Open artifact</a>
              </article>
            ))}
            {proofs.length === 0 && <p className="text-sm text-slate-600">No proof artifacts yet.</p>}
          </div>
        </section>
      </div>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-card">
        <h2 className="text-xl font-semibold text-slate-900">Client reviews</h2>
        <div className="mt-3 space-y-3">
          {publicReviews.map((review) => (
            <article key={review.id} className="rounded-2xl border border-slate-200 p-3">
              <p className="text-sm text-slate-900">{review.rating}/5</p>
              <p className="text-sm text-slate-600">{review.comment}</p>
            </article>
          ))}
          {publicReviews.length === 0 && <p className="text-sm text-slate-600">No published reviews yet.</p>}
        </div>
      </section>
    </section>
  );
}
