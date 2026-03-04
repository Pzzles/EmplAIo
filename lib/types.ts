export type ExperienceLevel = "Junior" | "Mid" | "Senior";

export type Job = {
  id: string;
  title: string;
  company: string;
  location: string;
  description: string;
  role: string;
  experienceLevel: ExperienceLevel;
  techStack: string[];
  tags: string[];
  featured: boolean;
  externalApplyUrl: string;
  createdAt: string;
};

export type AnalysisResult = {
  score: number;
  overlap: string[];
  missing: string[];
  notes: string[];
};

export type SampleTemplate = {
  heading: string;
  summary: string;
  sections: Array<{
    title: string;
    content: string;
  }>;
};

export type AppRole = "user" | "provider" | "admin";
export type VerificationStatus = "unverified" | "pending" | "verified" | "rejected";
export type ServiceAreaMode = "remote" | "global" | "country" | "city";

export type AppUser = {
  id: string;
  fullName: string;
  email: string;
  password: string;
  role: AppRole;
  providerId?: string;
  createdAt: string;
};

export type IntakeField = {
  id: string;
  label: string;
  required: boolean;
};

export type ProviderService = {
  id: string;
  providerId: string;
  title: string;
  description: string;
  priceZar: number;
  turnaroundDays: number;
  intakeFields: IntakeField[];
  createdAt: string;
};

export type AvailabilitySlot = {
  id: string;
  providerId: string;
  date: string;
  startTime: string;
  endTime: string;
  isBooked: boolean;
};

export type ProviderProfile = {
  id: string;
  userId: string;
  displayName: string;
  headline: string;
  bio: string;
  logoUrl: string;
  coverUrl: string;
  introVideoUrl: string;
  verificationStatus: VerificationStatus;
  acceptingNewClients: boolean;
  serviceAreaMode: ServiceAreaMode;
  serviceAreaValue: string;
  skills: string[];
  industryTags: string[];
  onboarded: boolean;
  suspended: boolean;
  createdAt: string;
};

export type ServiceBooking = {
  id: string;
  providerId: string;
  serviceId: string;
  slotId: string;
  userId: string;
  intakeAnswers: Record<string, string>;
  status: "new" | "confirmed";
  createdAt: string;
};
