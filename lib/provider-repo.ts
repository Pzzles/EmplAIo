import {
  AppUser,
  AvailabilitySlot,
  ComplianceSettings,
  ConsentLog,
  DeliveryRecord,
  EarningsSummary,
  ExchangeFile,
  IntakeField,
  Invoice,
  PayoutSettings,
  ProviderAnalytics,
  ProviderAsset,
  ProviderProfile,
  ProviderService,
  Review,
  ServiceBooking,
  TermsLog,
  VerificationStatus
} from "@/lib/types";

const now = () => new Date().toISOString();
const id = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
const PLATFORM_FEE_RATE = 0.12;

const defaultUserEmail = process.env.USER_EMAIL ?? "user@example.com";
const defaultUserPassword = process.env.USER_PASSWORD ?? "lumina-user";
const defaultProviderEmail = process.env.SERVICER_EMAIL ?? "servicer@example.com";
const defaultProviderPassword = process.env.SERVICER_PASSWORD ?? "lumina-servicer";

const adminEmail = "admin@lumina.local";
const adminPassword = process.env.ADMIN_PASSWORD ?? "lumina-admin";

let users: AppUser[] = [
  {
    id: "user-default",
    fullName: "Lumina User",
    email: defaultUserEmail,
    password: defaultUserPassword,
    role: "user",
    createdAt: now()
  },
  {
    id: "provider-default",
    fullName: "Lumina Provider",
    email: defaultProviderEmail,
    password: defaultProviderPassword,
    role: "provider",
    providerId: "provider-profile-default",
    createdAt: now()
  },
  {
    id: "admin-default",
    fullName: "Lumina Admin",
    email: adminEmail,
    password: adminPassword,
    role: "admin",
    createdAt: now()
  }
];

let providers: ProviderProfile[] = [
  {
    id: "provider-profile-default",
    userId: "provider-default",
    displayName: "Lumina CV Studio",
    headline: "CV enhancement and LinkedIn profile upgrades",
    bio: "We help jobseekers sharpen positioning with ATS-friendly, human-readable CV strategy.",
    logoUrl: "",
    coverUrl: "",
    introVideoUrl: "",
    verificationStatus: "verified",
    acceptingNewClients: true,
    serviceAreaMode: "global",
    serviceAreaValue: "Global",
    skills: ["CV Writing", "LinkedIn Optimization", "Career Coaching"],
    industryTags: ["Technology", "Finance"],
    onboarded: true,
    suspended: false,
    createdAt: now()
  }
];

let services: ProviderService[] = [
  {
    id: "service-default-cv-audit",
    providerId: "provider-profile-default",
    title: "CV Audit",
    description: "Actionable review with keyword and structure feedback.",
    priceZar: 450,
    turnaroundDays: 2,
    intakeFields: [
      { id: "target_role", label: "Target role", required: true },
      { id: "focus_areas", label: "Top concerns", required: true }
    ],
    createdAt: now()
  }
];

let slots: AvailabilitySlot[] = [
  {
    id: "slot-default-1",
    providerId: "provider-profile-default",
    date: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    startTime: "10:00",
    endTime: "11:00",
    isBooked: false
  }
];

let providerAssets: ProviderAsset[] = [
  {
    id: "asset-portfolio-default",
    providerId: "provider-profile-default",
    title: "Software Engineer CV Overhaul",
    description: "Anonymized before/after structure transformation for ATS readability.",
    assetUrl: "https://example.com/portfolio/cv-overhaul",
    type: "portfolio",
    createdAt: now()
  },
  {
    id: "asset-proof-default",
    providerId: "provider-profile-default",
    title: "Keyword Mapping Worksheet",
    description: "Proof-of-work framework used to align CV language to target roles.",
    assetUrl: "https://example.com/proofs/keyword-map",
    type: "proof",
    createdAt: now()
  }
];

let complianceSettings: ComplianceSettings[] = [
  {
    providerId: "provider-profile-default",
    dataRetentionDays: 30,
    consentTemplate: "By submitting your CV files, you consent to processing for service delivery.",
    termsVersion: "v1.0",
    lastUpdatedAt: now()
  }
];

let payoutSettings: PayoutSettings[] = [
  {
    providerId: "provider-profile-default",
    method: "bank_transfer",
    accountName: "Lumina CV Studio",
    accountNumber: "000123456789",
    bankName: "Demo Bank",
    payoutEmail: "servicer@example.com",
    taxId: "N/A",
    updatedAt: now()
  }
];

let invoices: Invoice[] = [];
let bookings: ServiceBooking[] = [];
let reviews: Review[] = [];
let consentLogs: ConsentLog[] = [];
let termsLogs: TermsLog[] = [];
let analyticsCounters: Record<string, { profileViews: number; inquiries: number }> = {
  "provider-profile-default": { profileViews: 0, inquiries: 0 }
};

const safeUser = (user: AppUser) => {
  const { password, ...rest } = user;
  return rest;
};

const ensureCompliance = (providerId: string) => {
  const existing = complianceSettings.find((entry) => entry.providerId === providerId);
  if (existing) return existing;
  const created: ComplianceSettings = {
    providerId,
    dataRetentionDays: 30,
    consentTemplate: "By submitting your CV files, you consent to processing for service delivery.",
    termsVersion: "v1.0",
    lastUpdatedAt: now()
  };
  complianceSettings = [created, ...complianceSettings];
  return created;
};

const ensurePayout = (providerId: string) => {
  const existing = payoutSettings.find((entry) => entry.providerId === providerId);
  if (existing) return existing;
  const created: PayoutSettings = {
    providerId,
    method: "bank_transfer",
    accountName: "",
    accountNumber: "",
    bankName: "",
    payoutEmail: "",
    taxId: "",
    updatedAt: now()
  };
  payoutSettings = [created, ...payoutSettings];
  return created;
};

const ensureAnalytics = (providerId: string) => {
  if (!analyticsCounters[providerId]) {
    analyticsCounters[providerId] = { profileViews: 0, inquiries: 0 };
  }
  return analyticsCounters[providerId];
};

const createInvoiceFromBooking = (booking: ServiceBooking) => {
  const service = services.find((entry) => entry.id === booking.serviceId);
  const gross = service?.priceZar ?? 0;
  const fee = Math.round(gross * PLATFORM_FEE_RATE * 100) / 100;
  const net = Math.round((gross - fee) * 100) / 100;

  const invoice: Invoice = {
    id: id("invoice"),
    bookingId: booking.id,
    providerId: booking.providerId,
    userId: booking.userId,
    amountGross: gross,
    platformFee: fee,
    amountNet: net,
    currency: "ZAR",
    status: "issued",
    issuedAt: now(),
    receiptRef: `RCPT-${Math.random().toString(36).slice(2, 8).toUpperCase()}`
  };

  invoices = [invoice, ...invoices];
  return invoice;
};

const syncInvoiceStatus = (bookingId: string, status: Invoice["status"]) => {
  invoices = invoices.map((invoice) => (invoice.bookingId === bookingId ? { ...invoice, status } : invoice));
};

export const authRepository = {
  register: (payload: { fullName: string; email: string; password: string; role: "user" | "provider" }) => {
    const existing = users.find((user) => user.email.toLowerCase() === payload.email.toLowerCase());
    if (existing) {
      throw new Error("Email already exists");
    }

    const newUser: AppUser = {
      id: id("user"),
      fullName: payload.fullName,
      email: payload.email.toLowerCase(),
      password: payload.password,
      role: payload.role,
      createdAt: now()
    };

    if (payload.role === "provider") {
      const providerId = id("provider-profile");
      newUser.providerId = providerId;

      providers = [
        {
          id: providerId,
          userId: newUser.id,
          displayName: payload.fullName,
          headline: "",
          bio: "",
          logoUrl: "",
          coverUrl: "",
          introVideoUrl: "",
          verificationStatus: "unverified",
          acceptingNewClients: false,
          serviceAreaMode: "remote",
          serviceAreaValue: "Remote",
          skills: [],
          industryTags: [],
          onboarded: false,
          suspended: false,
          createdAt: now()
        },
        ...providers
      ];
      ensureCompliance(providerId);
      ensurePayout(providerId);
      ensureAnalytics(providerId);
    }

    users = [newUser, ...users];
    return safeUser(newUser);
  },
  login: (payload: { email: string; password: string }) => {
    const user = users.find((entry) => entry.email.toLowerCase() === payload.email.toLowerCase());
    if (!user || user.password !== payload.password) {
      throw new Error("Invalid credentials");
    }
    return safeUser(user);
  },
  findById: (userId: string) => users.find((user) => user.id === userId),
  listSafe: () => users.map((user) => safeUser(user))
};

export const providerRepository = {
  list: (filters?: {
    query?: string;
    serviceAreaMode?: string;
    skill?: string;
    industry?: string;
    verification?: VerificationStatus | "all";
  }) => {
    let next = [...providers];

    if (filters?.verification && filters.verification !== "all") {
      next = next.filter((provider) => provider.verificationStatus === filters.verification);
    }

    if (filters?.query) {
      const q = filters.query.toLowerCase();
      next = next.filter(
        (provider) =>
          provider.displayName.toLowerCase().includes(q) ||
          provider.headline.toLowerCase().includes(q) ||
          provider.skills.some((skill) => skill.toLowerCase().includes(q))
      );
    }

    if (filters?.serviceAreaMode) {
      next = next.filter((provider) => provider.serviceAreaMode === filters.serviceAreaMode);
    }

    if (filters?.skill) {
      next = next.filter((provider) => provider.skills.includes(filters.skill || ""));
    }

    if (filters?.industry) {
      next = next.filter((provider) => provider.industryTags.includes(filters.industry || ""));
    }

    return next;
  },
  listSkills: () => Array.from(new Set(providers.flatMap((provider) => provider.skills))).sort(),
  listIndustries: () => Array.from(new Set(providers.flatMap((provider) => provider.industryTags))).sort(),
  findById: (providerId: string) => providers.find((provider) => provider.id === providerId),
  findByUserId: (userId: string) => providers.find((provider) => provider.userId === userId),
  upsertOnboarding: (userId: string, updates: Partial<ProviderProfile>) => {
    const provider = providers.find((entry) => entry.userId === userId);
    if (!provider) throw new Error("Provider profile not found");

    const merged = { ...provider, ...updates, verificationStatus: "pending" as VerificationStatus, onboarded: true };
    providers = providers.map((entry) => (entry.userId === userId ? merged : entry));
    ensureCompliance(merged.id);
    ensurePayout(merged.id);
    ensureAnalytics(merged.id);
    return merged;
  },
  update: (providerId: string, updates: Partial<ProviderProfile>) => {
    providers = providers.map((provider) => (provider.id === providerId ? { ...provider, ...updates } : provider));
    return providers.find((provider) => provider.id === providerId);
  }
};

export const serviceRepository = {
  listByProviderId: (providerId: string) => services.filter((service) => service.providerId === providerId),
  create: (payload: {
    providerId: string;
    title: string;
    description: string;
    priceZar: number;
    turnaroundDays: number;
    intakeFields: IntakeField[];
  }) => {
    const created: ProviderService = { ...payload, id: id("service"), createdAt: now() };
    services = [created, ...services];
    return created;
  },
  update: (serviceId: string, updates: Partial<ProviderService>) => {
    services = services.map((service) => (service.id === serviceId ? { ...service, ...updates } : service));
    return services.find((service) => service.id === serviceId);
  },
  remove: (serviceId: string) => {
    services = services.filter((service) => service.id !== serviceId);
  },
  findById: (serviceId: string) => services.find((service) => service.id === serviceId)
};

export const availabilityRepository = {
  listByProviderId: (providerId: string) => slots.filter((slot) => slot.providerId === providerId),
  create: (payload: Omit<AvailabilitySlot, "id" | "isBooked">) => {
    const created: AvailabilitySlot = { ...payload, id: id("slot"), isBooked: false };
    slots = [created, ...slots];
    return created;
  },
  markBooked: (slotId: string) => {
    slots = slots.map((slot) => (slot.id === slotId ? { ...slot, isBooked: true } : slot));
    return slots.find((slot) => slot.id === slotId);
  }
};

export const assetRepository = {
  listByProviderId: (providerId: string, type?: "portfolio" | "proof") =>
    providerAssets.filter((asset) => asset.providerId === providerId && (!type || asset.type === type)),
  create: (payload: Omit<ProviderAsset, "id" | "createdAt">) => {
    const created: ProviderAsset = { ...payload, id: id("asset"), createdAt: now() };
    providerAssets = [created, ...providerAssets];
    return created;
  },
  remove: (assetId: string) => {
    providerAssets = providerAssets.filter((asset) => asset.id !== assetId);
  }
};

export const complianceRepository = {
  getByProviderId: (providerId: string) => ensureCompliance(providerId),
  update: (providerId: string, updates: Partial<ComplianceSettings>) => {
    const existing = ensureCompliance(providerId);
    const merged: ComplianceSettings = {
      ...existing,
      ...updates,
      providerId,
      lastUpdatedAt: now()
    };
    complianceSettings = complianceSettings.map((entry) => (entry.providerId === providerId ? merged : entry));
    return merged;
  },
  listConsentLogsByProviderId: (providerId: string) => consentLogs.filter((entry) => entry.providerId === providerId),
  listTermsLogsByProviderId: (providerId: string) => termsLogs.filter((entry) => entry.providerId === providerId)
};

export const bookingRepository = {
  create: (payload: {
    providerId: string;
    serviceId: string;
    slotId: string;
    userId: string;
    intakeAnswers: Record<string, string>;
    consentAccepted: boolean;
    termsAccepted: boolean;
  }) => {
    const compliance = ensureCompliance(payload.providerId);
    const consentAcceptedAt = payload.consentAccepted ? now() : undefined;
    const termsAcceptedAt = payload.termsAccepted ? now() : undefined;

    const created: ServiceBooking = {
      id: id("booking"),
      providerId: payload.providerId,
      serviceId: payload.serviceId,
      slotId: payload.slotId,
      userId: payload.userId,
      intakeAnswers: payload.intakeAnswers,
      status: "new",
      files: [],
      revisions: [],
      deliveries: [],
      consentAccepted: payload.consentAccepted,
      termsAccepted: payload.termsAccepted,
      consentAcceptedAt,
      termsAcceptedAt,
      createdAt: now()
    };

    bookings = [created, ...bookings];
    availabilityRepository.markBooked(payload.slotId);
    createInvoiceFromBooking(created);
    ensureAnalytics(payload.providerId).inquiries += 1;

    if (consentAcceptedAt) {
      consentLogs = [
        {
          id: id("consent"),
          bookingId: created.id,
          userId: payload.userId,
          providerId: payload.providerId,
          acceptedAt: consentAcceptedAt
        },
        ...consentLogs
      ];
    }

    if (termsAcceptedAt) {
      termsLogs = [
        {
          id: id("terms"),
          bookingId: created.id,
          userId: payload.userId,
          providerId: payload.providerId,
          termsVersion: compliance.termsVersion,
          acceptedAt: termsAcceptedAt
        },
        ...termsLogs
      ];
    }

    return created;
  },
  listByProviderId: (providerId: string) => bookings.filter((booking) => booking.providerId === providerId),
  listByUserId: (userId: string) => bookings.filter((booking) => booking.userId === userId),
  findById: (bookingId: string) => bookings.find((booking) => booking.id === bookingId),
  updateStatus: (bookingId: string, status: ServiceBooking["status"]) => {
    bookings = bookings.map((booking) => (booking.id === bookingId ? { ...booking, status } : booking));
    if (status === "completed") {
      syncInvoiceStatus(bookingId, "paid");
    }
    return bookings.find((booking) => booking.id === bookingId);
  },
  addFile: (bookingId: string, payload: { name: string; fileUrl: string; uploadedBy: "user" | "provider" }) => {
    const file: ExchangeFile = {
      id: id("file"),
      bookingId,
      name: payload.name,
      fileUrl: payload.fileUrl,
      uploadedBy: payload.uploadedBy,
      createdAt: now()
    };

    bookings = bookings.map((booking) =>
      booking.id === bookingId ? { ...booking, files: [file, ...booking.files], status: "in_progress" } : booking
    );

    return { file, booking: bookings.find((booking) => booking.id === bookingId) };
  },
  requestRevision: (bookingId: string, payload: { message: string; requestedBy: "user" | "provider" }) => {
    const revision: ServiceBooking["revisions"][number] = {
      id: id("revision"),
      bookingId,
      message: payload.message,
      requestedBy: payload.requestedBy,
      status: "open",
      createdAt: now()
    };

    bookings = bookings.map((booking) =>
      booking.id === bookingId ? { ...booking, revisions: [revision, ...booking.revisions], status: "waiting_client" } : booking
    );

    return { revision, booking: bookings.find((booking) => booking.id === bookingId) };
  },
  resolveRevision: (bookingId: string, revisionId: string) => {
    bookings = bookings.map((booking) => {
      if (booking.id !== bookingId) return booking;
      return {
        ...booking,
        revisions: booking.revisions.map((revision) =>
          revision.id === revisionId ? { ...revision, status: "addressed" } : revision
        ),
        status: "in_progress"
      };
    });

    return bookings.find((booking) => booking.id === bookingId);
  },
  addDelivery: (bookingId: string, payload: { summary: string; fileUrls: string[] }) => {
    const delivery: DeliveryRecord = {
      id: id("delivery"),
      bookingId,
      summary: payload.summary,
      fileUrls: payload.fileUrls,
      createdAt: now()
    };

    bookings = bookings.map((booking) =>
      booking.id === bookingId ? { ...booking, deliveries: [delivery, ...booking.deliveries], status: "delivered" } : booking
    );

    return { delivery, booking: bookings.find((booking) => booking.id === bookingId) };
  },
  requestCancellation: (
    bookingId: string,
    payload: { requestedBy: "user" | "provider"; reason: string; refundRequested: boolean }
  ) => {
    bookings = bookings.map((booking) =>
      booking.id === bookingId
        ? {
            ...booking,
            status: payload.refundRequested ? "refund_requested" : "cancelled",
            cancellation: {
              requestedBy: payload.requestedBy,
              reason: payload.reason,
              refundRequested: payload.refundRequested,
              decided: "pending"
            }
          }
        : booking
    );

    if (!payload.refundRequested) {
      syncInvoiceStatus(bookingId, "cancelled");
    }

    return bookings.find((booking) => booking.id === bookingId);
  },
  decideCancellation: (bookingId: string, decided: "approved" | "declined") => {
    bookings = bookings.map((booking) => {
      if (booking.id !== bookingId || !booking.cancellation) return booking;
      const nextStatus = decided === "approved" ? "cancelled" : booking.status;
      return {
        ...booking,
        status: nextStatus,
        cancellation: { ...booking.cancellation, decided }
      };
    });

    if (decided === "approved") {
      syncInvoiceStatus(bookingId, "refunded");
    }

    return bookings.find((booking) => booking.id === bookingId);
  },
  openDispute: (bookingId: string, payload: { openedBy: "user" | "provider"; reason: string }) => {
    bookings = bookings.map((booking) =>
      booking.id === bookingId
        ? {
            ...booking,
            status: "disputed",
            dispute: {
              openedBy: payload.openedBy,
              reason: payload.reason,
              status: "open"
            }
          }
        : booking
    );

    return bookings.find((booking) => booking.id === bookingId);
  },
  resolveDispute: (bookingId: string, resolution: string) => {
    bookings = bookings.map((booking) => {
      if (booking.id !== bookingId || !booking.dispute) return booking;
      return {
        ...booking,
        status: "in_progress",
        dispute: {
          ...booking.dispute,
          status: "resolved",
          resolution
        }
      };
    });

    return bookings.find((booking) => booking.id === bookingId);
  }
};

export const reviewRepository = {
  listByProviderId: (providerId: string) => reviews.filter((review) => review.providerId === providerId),
  create: (payload: { bookingId: string; providerId: string; userId: string; rating: number; comment: string }) => {
    const created: Review = {
      id: id("review"),
      bookingId: payload.bookingId,
      providerId: payload.providerId,
      userId: payload.userId,
      rating: payload.rating,
      comment: payload.comment,
      moderationStatus: "pending",
      appeal: { requested: false, message: "", status: "none" },
      createdAt: now()
    };

    reviews = [created, ...reviews];
    return created;
  },
  moderate: (reviewId: string, moderationStatus: Review["moderationStatus"]) => {
    reviews = reviews.map((review) => (review.id === reviewId ? { ...review, moderationStatus } : review));
    return reviews.find((review) => review.id === reviewId);
  },
  requestAppeal: (reviewId: string, message: string) => {
    reviews = reviews.map((review) =>
      review.id === reviewId
        ? {
            ...review,
            appeal: { requested: true, message, status: "pending" }
          }
        : review
    );
    return reviews.find((review) => review.id === reviewId);
  },
  resolveAppeal: (reviewId: string, status: "approved" | "rejected") => {
    reviews = reviews.map((review) => {
      if (review.id !== reviewId) return review;
      const moderationStatus = status === "approved" ? "published" : review.moderationStatus;
      return {
        ...review,
        moderationStatus,
        appeal: { ...(review.appeal ?? { requested: false, message: "", status: "none" }), status }
      };
    });

    return reviews.find((review) => review.id === reviewId);
  },
  all: () => reviews
};

export const financeRepository = {
  getPayoutSettings: (providerId: string) => ensurePayout(providerId),
  updatePayoutSettings: (providerId: string, updates: Partial<PayoutSettings>) => {
    const existing = ensurePayout(providerId);
    const merged: PayoutSettings = {
      ...existing,
      ...updates,
      providerId,
      updatedAt: now()
    };
    payoutSettings = payoutSettings.map((entry) => (entry.providerId === providerId ? merged : entry));
    return merged;
  },
  listInvoicesByProviderId: (providerId: string) => invoices.filter((invoice) => invoice.providerId === providerId),
  findInvoiceById: (invoiceId: string) => invoices.find((invoice) => invoice.id === invoiceId),
  getEarningsSummary: (providerId: string): EarningsSummary => {
    const providerInvoices = invoices.filter((invoice) => invoice.providerId === providerId);
    const grossRevenue = providerInvoices.reduce((acc, entry) => acc + entry.amountGross, 0);
    const totalFees = providerInvoices.reduce((acc, entry) => acc + entry.platformFee, 0);
    const netEarnings = providerInvoices.reduce((acc, entry) => acc + entry.amountNet, 0);
    const paidOut = providerInvoices
      .filter((entry) => entry.status === "paid")
      .reduce((acc, entry) => acc + entry.amountNet, 0);

    return {
      grossRevenue: Number(grossRevenue.toFixed(2)),
      totalFees: Number(totalFees.toFixed(2)),
      netEarnings: Number(netEarnings.toFixed(2)),
      paidOut: Number(paidOut.toFixed(2)),
      pendingPayout: Number((netEarnings - paidOut).toFixed(2))
    };
  },
  platformFeeRate: PLATFORM_FEE_RATE
};

export const analyticsRepository = {
  trackProfileView: (providerId: string) => {
    ensureAnalytics(providerId).profileViews += 1;
  },
  getProviderAnalytics: (providerId: string): ProviderAnalytics => {
    const counters = ensureAnalytics(providerId);
    const providerBookings = bookings.filter((booking) => booking.providerId === providerId);
    const completedOrders = providerBookings.filter((booking) => booking.status === "completed").length;
    const bookingRequests = providerBookings.length;
    const conversionRate = bookingRequests === 0 ? 0 : Number(((completedOrders / bookingRequests) * 100).toFixed(1));
    const repeatClients = Object.values(
      providerBookings.reduce<Record<string, number>>((acc, booking) => {
        acc[booking.userId] = (acc[booking.userId] || 0) + 1;
        return acc;
      }, {})
    ).filter((count) => count > 1).length;

    const publishedReviews = reviews.filter(
      (review) => review.providerId === providerId && review.moderationStatus === "published"
    );

    const averageRating =
      publishedReviews.length === 0
        ? 0
        : Number((publishedReviews.reduce((acc, entry) => acc + entry.rating, 0) / publishedReviews.length).toFixed(1));

    return {
      providerId,
      profileViews: counters.profileViews,
      inquiries: counters.inquiries,
      bookingRequests,
      completedOrders,
      repeatClients,
      conversionRate,
      averageRating
    };
  }
};
