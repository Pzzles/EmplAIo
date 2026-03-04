"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Job } from "@/lib/types";
import { JobCard } from "@/components/job-card";

type Props = {
  jobs: Job[];
};

export function JobBoardClient({ jobs }: Props) {
  const [role, setRole] = useState("All");
  const [location, setLocation] = useState("All");
  const [experience, setExperience] = useState("All");
  const [stack, setStack] = useState("All");

  const roles = ["All", ...Array.from(new Set(jobs.map((j) => j.role)))];
  const locations = ["All", ...Array.from(new Set(jobs.map((j) => j.location)))];
  const experienceLevels = ["All", ...Array.from(new Set(jobs.map((j) => j.experienceLevel)))];
  const stacks = ["All", ...Array.from(new Set(jobs.flatMap((j) => j.techStack)))];

  const filtered = useMemo(
    () =>
      jobs.filter((job) => {
        if (role !== "All" && job.role !== role) return false;
        if (location !== "All" && job.location !== location) return false;
        if (experience !== "All" && job.experienceLevel !== experience) return false;
        if (stack !== "All" && !job.techStack.includes(stack)) return false;
        return true;
      }),
    [jobs, role, location, experience, stack]
  );

  return (
    <section className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <p className="mb-3 text-sm text-slate-600">Find your fit faster</p>
        <div className="grid gap-3 md:grid-cols-4">
          <Filter label="Role" value={role} onChange={setRole} options={roles} />
          <Filter label="Location" value={location} onChange={setLocation} options={locations} />
          <Filter label="Experience" value={experience} onChange={setExperience} options={experienceLevels} />
          <Filter label="Tech Stack" value={stack} onChange={setStack} options={stacks} />
        </div>
      </div>

      <motion.div layout className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((job, index) => (
          <JobCard key={job.id} job={job} index={index} />
        ))}
      </motion.div>

      {filtered.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-600">
          No roles match these filters yet. Try widening your search.
        </div>
      )}

      <p className="rounded-2xl border border-sky-200 bg-sky-50 p-4 text-sm text-sky-900">
        Legal note: Roles are manually curated by the platform moderator. External links are provided as "Apply on
        company site" references only.
      </p>
    </section>
  );
}

function Filter({
  label,
  value,
  onChange,
  options
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
}) {
  return (
    <label className="space-y-1 text-sm text-slate-600">
      <span>{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}
