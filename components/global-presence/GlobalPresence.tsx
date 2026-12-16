import { Suspense } from "react";
import PageHero from "@/components/shared-page/PageHero";
import PageOverview from "@/components/shared-page/PageOverview";
import { globalPresencePage } from "@/data/global-presence";
import { getGlobalLocations } from "@/lib/db/queries/global-presence";
import { PRECOMPUTED_SHAPES } from "@/lib/world-map";
import GlobeExplorerSection, {
  GlobeExplorerSkeleton,
} from "./sections/GlobeExplorerSection";
import Footer from "@/components/footer";
import Enquiry from "@/components/enquiry";

async function GlobeExplorerLoader() {
  const locations = await getGlobalLocations();
  return (
    <GlobeExplorerSection locations={locations} shapes={PRECOMPUTED_SHAPES} />
  );
}

export default function GlobalPresence() {
  const { hero, overview } = globalPresencePage;

  return (
    <main>
      <PageHero
        name={hero.heading}
        tagline={hero.eyebrow}
        description={hero.description}
        image={hero.image}
        imageAlt={hero.imageAlt}
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Global Presence" },
        ]}
        ctaLabel={hero.cta.label}
        ctaHref={hero.cta.href}
      />

      <PageOverview
        heading={overview.heading}
        description={overview.description}
      />

      <Suspense fallback={<GlobeExplorerSkeleton />}>
        <GlobeExplorerLoader />
      </Suspense>

      <Enquiry />
      <Footer />
    </main>
  );
}