import { NextResponse } from "next/server";
import {
  analyticsRepository,
  assetRepository,
  availabilityRepository,
  complianceRepository,
  providerRepository,
  reviewRepository,
  serviceRepository
} from "@/lib/provider-repo";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") ?? undefined;
  const serviceAreaMode = searchParams.get("serviceAreaMode") ?? undefined;
  const skill = searchParams.get("skill") ?? undefined;
  const industry = searchParams.get("industry") ?? undefined;
  const verification = (searchParams.get("verification") ?? "all") as "all" | "unverified" | "pending" | "verified" | "rejected";

  const providers = providerRepository.list({ query, serviceAreaMode, skill, industry, verification });

  return NextResponse.json({
    providers: providers.map((provider) => {
      const providerReviews = reviewRepository.listByProviderId(provider.id).filter((review) => review.moderationStatus === "published");
      const averageRating = providerReviews.length
        ? Number((providerReviews.reduce((acc, entry) => acc + entry.rating, 0) / providerReviews.length).toFixed(1))
        : 0;

      return {
        ...provider,
        services: serviceRepository.listByProviderId(provider.id),
        slots: availabilityRepository.listByProviderId(provider.id),
        portfolio: assetRepository.listByProviderId(provider.id, "portfolio"),
        proofs: assetRepository.listByProviderId(provider.id, "proof"),
        compliance: complianceRepository.getByProviderId(provider.id),
        analytics: analyticsRepository.getProviderAnalytics(provider.id),
        reviewCount: providerReviews.length,
        averageRating
      };
    }),
    meta: {
      skills: providerRepository.listSkills(),
      industries: providerRepository.listIndustries()
    }
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const profile = providerRepository.upsertOnboarding(String(body.userId), {
      displayName: String(body.displayName || ""),
      headline: String(body.headline || ""),
      bio: String(body.bio || ""),
      logoUrl: String(body.logoUrl || ""),
      coverUrl: String(body.coverUrl || ""),
      introVideoUrl: String(body.introVideoUrl || ""),
      acceptingNewClients: Boolean(body.acceptingNewClients),
      serviceAreaMode: body.serviceAreaMode,
      serviceAreaValue: String(body.serviceAreaValue || ""),
      skills: Array.isArray(body.skills) ? body.skills : [],
      industryTags: Array.isArray(body.industryTags) ? body.industryTags : []
    });

    return NextResponse.json(profile);
  } catch (error) {
    return NextResponse.json({ message: error instanceof Error ? error.message : "Unable to update onboarding" }, { status: 400 });
  }
}
