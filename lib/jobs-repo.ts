import { seedJobs } from "@/lib/seed-data";
import { Job } from "@/lib/types";

let jobsStore: Job[] = [...seedJobs];

export const jobsRepository = {
  all: () => jobsStore,
  findById: (id: string) => jobsStore.find((job) => job.id === id),
  create: (job: Job) => {
    jobsStore = [job, ...jobsStore];
    return job;
  },
  update: (id: string, updates: Partial<Job>) => {
    jobsStore = jobsStore.map((job) => (job.id === id ? { ...job, ...updates } : job));
    return jobsStore.find((job) => job.id === id);
  },
  remove: (id: string) => {
    jobsStore = jobsStore.filter((job) => job.id !== id);
  }
};
