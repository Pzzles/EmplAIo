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
  status:
    | "new"
    | "in_progress"
    | "waiting_client"
    | "delivered"
    | "completed"
    | "cancelled"
    | "refund_requested"
    | "disputed";
  files: ExchangeFile[];
  revisions: RevisionRequest[];
  deliveries: DeliveryRecord[];
  consentAccepted: boolean;
  termsAccepted: boolean;
  consentAcceptedAt?: string;
  termsAcceptedAt?: string;
  cancellation?: {
    requestedBy: "user" | "provider";
    reason: string;
    refundRequested: boolean;
    decided: "pending" | "approved" | "declined";
  };
  dispute?: {
    openedBy: "user" | "provider";
    reason: string;
    status: "open" | "under_review" | "resolved";
    resolution?: string;
  };
  createdAt: string;
};

export type ExchangeFile = {
  id: string;
  bookingId: string;
  name: string;
  fileUrl: string;
  uploadedBy: "user" | "provider";
  createdAt: string;
};

export type RevisionRequest = {
  id: string;
  bookingId: string;
  requestedBy: "user" | "provider";
  message: string;
  status: "open" | "addressed";
  createdAt: string;
};

export type DeliveryRecord = {
  id: string;
  bookingId: string;
  summary: string;
  fileUrls: string[];
  createdAt: string;
};

export type ProviderAsset = {
  id: string;
  providerId: string;
  title: string;
  description: string;
  assetUrl: string;
  type: "portfolio" | "proof";
  createdAt: string;
};

export type Review = {
  id: string;
  bookingId: string;
  providerId: string;
  userId: string;
  rating: number;
  comment: string;
  moderationStatus: "pending" | "published" | "removed";
  appeal?: {
    requested: boolean;
    message: string;
    status: "none" | "pending" | "approved" | "rejected";
  };
  createdAt: string;
};

export type ComplianceSettings = {
  providerId: string;
  dataRetentionDays: number;
  consentTemplate: string;
  termsVersion: string;
  lastUpdatedAt: string;
};

export type ConsentLog = {
  id: string;
  bookingId: string;
  userId: string;
  providerId: string;
  acceptedAt: string;
};

export type TermsLog = {
  id: string;
  bookingId: string;
  userId: string;
  providerId: string;
  termsVersion: string;
  acceptedAt: string;
};

export type PayoutSettings = {
  providerId: string;
  method: "bank_transfer" | "wallet";
  accountName: string;
  accountNumber: string;
  bankName: string;
  payoutEmail: string;
  taxId: string;
  updatedAt: string;
};

export type Invoice = {
  id: string;
  bookingId: string;
  providerId: string;
  userId: string;
  amountGross: number;
  platformFee: number;
  amountNet: number;
  currency: "ZAR";
  status: "issued" | "paid" | "refunded" | "cancelled";
  issuedAt: string;
  receiptRef: string;
};

export type EarningsSummary = {
  grossRevenue: number;
  totalFees: number;
  netEarnings: number;
  paidOut: number;
  pendingPayout: number;
};

export type ProviderAnalytics = {
  providerId: string;
  profileViews: number;
  inquiries: number;
  bookingRequests: number;
  completedOrders: number;
  repeatClients: number;
  conversionRate: number;
  averageRating: number;
};
