"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ProviderProfile, ProviderService, AvailabilitySlot } from "@/lib/types";

type ProviderWithData = ProviderProfile & {
  services: ProviderService[];
  slots: AvailabilitySlot[];
};

export function ProvidersMarketplaceClient() {
  const [providers, setProviders] = useState<ProviderWithData[]>([]);
  const [skills, setSkills] = useState<string[]>([]);
  const [industries, setIndustries] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [serviceAreaMode, setServiceAreaMode] = useState("all");
  const [skill, setSkill] = useState("all");
  const [industry, setIndustry] = useState("all");

  useEffect(() => {
    const searchParams = new URLSearchParams({ verification: "verified" });
    if (query) searchParams.set("q", query);
    if (serviceAreaMode !== "all") searchParams.set("serviceAreaMode", serviceAreaMode);
    if (skill !== "all") searchParams.set("skill", skill);
    if (industry !== "all") searchParams.set("industry", industry);

    fetch(`/api/providers?${searchParams.toString()}`)
      .then((res) => res.json())
      .then((data: { providers: ProviderWithData[]; meta: { skills: string[]; industries: string[] } }) => {
        setProviders(data.providers);
        setSkills(data.meta.skills);
        setIndustries(data.meta.industries);
      });
  }, [query, serviceAreaMode, skill, industry]);

  const visibleProviders = useMemo(() => providers.filter((provider) => provider.acceptingNewClients && !provider.suspended), [providers]);

  return (
    <section className="space-y-5">
      <header className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
        <p className="text-sm uppercase tracking-wide text-sky-700">Provider Marketplace</p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-900">Find recruiters, CV specialists, and career experts</h1>
        <p className="mt-2 text-slate-600">Every profile here is part of one shared platform. No jumping between random external websites.</p>

        <div className="mt-4 grid gap-3 md:grid-cols-4">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search providers"
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
          />
          <Select value={serviceAreaMode} onChange={setServiceAreaMode} options={["all", "remote", "global", "country", "city"]} />
          <Select value={skill} onChange={setSkill} options={["all", ...skills]} />
          <Select value={industry} onChange={setIndustry} options={["all", ...industries]} />
        </div>
      </header>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {visibleProviders.map((provider, index) => (
          <motion.article
            key={provider.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            whileHover={{ y: -4 }}
            className="rounded-3xl border border-slate-200 bg-white p-5 shadow-card"
          >
            <p className="text-xs uppercase tracking-wide text-sky-700">{provider.verificationStatus}</p>
            <h2 className="mt-2 text-xl font-semibold text-slate-900">{provider.displayName}</h2>
            <p className="mt-1 text-sm text-slate-600">{provider.headline || "Service provider"}</p>
            <p className="mt-2 text-sm text-slate-600">{provider.serviceAreaMode}: {provider.serviceAreaValue}</p>

            <div className="mt-3 flex flex-wrap gap-2">
              {provider.skills.slice(0, 3).map((entry) => (
                <span key={entry} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-700">{entry}</span>
              ))}
            </div>

            <p className="mt-4 text-sm text-slate-600">{provider.services.length} services available</p>
            <Link href={`/providers/${provider.id}`} className="mt-4 inline-block rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white">
              View profile
            </Link>
          </motion.article>
        ))}
      </div>

      {visibleProviders.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-600">
          No verified providers matched these filters yet.
        </div>
      )}
    </section>
  );
}

function Select({ value, onChange, options }: { value: string; onChange: (value: string) => void; options: string[] }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="rounded-xl border border-slate-300 px-3 py-2 text-sm capitalize focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
    >
      {options.map((option) => (
        <option key={option} value={option}>{option}</option>
      ))}
    </select>
  );
}
