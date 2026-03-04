"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { PageTransition } from "@/components/page-transition";
import { AvailabilitySlot, IntakeField, ProviderProfile, ProviderService } from "@/lib/types";

type ProviderPayload = ProviderProfile & { services: ProviderService[]; slots: AvailabilitySlot[] };

export function ProviderPortalClient() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<ProviderProfile | null>(null);
  const [services, setServices] = useState<ProviderService[]>([]);
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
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

  useEffect(() => {
    if (!user?.providerId) return;

    fetch(`/api/providers/${user.providerId}`)
      .then((res) => res.json())
      .then((data: ProviderPayload) => {
        setProfile(data);
        setServices(data.services);
        setSlots(data.slots);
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

  return (
    <PageTransition>
      <main className="space-y-6">
        <header className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
          <p className="text-sm uppercase tracking-wide text-sky-700">Service Provider Portal</p>
          <h1 className="mt-2 text-3xl font-semibold text-slate-900">Build your profile, services, and availability</h1>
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
      </main>
    </PageTransition>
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
