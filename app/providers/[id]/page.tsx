import { notFound } from "next/navigation";
import { providerRepository, serviceRepository, availabilityRepository } from "@/lib/provider-repo";
import { ProviderPublicProfileClient } from "@/components/provider/provider-public-profile-client";

export default async function ProviderProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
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
      />
    </main>
  );
}
