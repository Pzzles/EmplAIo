import {
  AppUser,
  AvailabilitySlot,
  IntakeField,
  ProviderProfile,
  ProviderService,
  ServiceBooking,
  VerificationStatus
} from "@/lib/types";

const now = () => new Date().toISOString();
const id = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 10)}`;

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
    verificationStatus: "pending",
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

let bookings: ServiceBooking[] = [];

const safeUser = (user: AppUser) => {
  const { password, ...rest } = user;
  return rest;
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

export const bookingRepository = {
  create: (payload: Omit<ServiceBooking, "id" | "status" | "createdAt">) => {
    const created: ServiceBooking = {
      ...payload,
      id: id("booking"),
      status: "new",
      createdAt: now()
    };
    bookings = [created, ...bookings];
    availabilityRepository.markBooked(payload.slotId);
    return created;
  },
  listByProviderId: (providerId: string) => bookings.filter((booking) => booking.providerId === providerId),
  listByUserId: (userId: string) => bookings.filter((booking) => booking.userId === userId)
};
