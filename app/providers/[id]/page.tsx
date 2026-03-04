import { notFound } from "next/navigation";
import {
  analyticsRepository,
  assetRepository,
  availabilityRepository,
  complianceRepository,
  providerRepository,
  reviewRepository,
  serviceRepository
} from "@/lib/provider-repo";
import { ProviderPublicProfileClient } from "@/components/provider/provider-public-profile-client";

export default async function ProviderProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  analyticsRepository.trackProfileView(id);
  const provider = providerRepository.findById(id);

  if (!provider) {
    notFound();
  }

  return (
    <main>
      <ProviderPublicProfileClient
        provider={provider}
        services={serviceRepository.listByProviderId(provider.id)}
        slots={availabilityRepository.listByProviderId(provider.id)}
        portfolio={assetRepository.listByProviderId(provider.id, "portfolio")}
        proofs={assetRepository.listByProviderId(provider.id, "proof")}
        reviews={reviewRepository.listByProviderId(provider.id)}
        compliance={complianceRepository.getByProviderId(provider.id)}
      />
    </main>
  );
}
