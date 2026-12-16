import { Suspense } from "react";
import type { Metadata } from "next";

import PageHero from "@/components/shared-page/PageHero";
import Enquiry from "@/components/enquiry";
import Footer from "@/components/footer";
import Container from "@/components/container";
import News from "@/components/media/media";
import { getMediaItems } from "@/lib/db/queries/media";
import { newsPageData } from "@/data/media";

export const metadata: Metadata = {
  title: "Media | Chemdist Group",
  description:
    "Stay informed about the latest developments, milestones, announcements and activities from Chemdist Group.",
};

function MediaGridSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="grid animate-pulse grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3"
    >
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="min-w-0">
          <div className="mb-4 aspect-[4/3] bg-pale" />
          <div className="h-3 w-24 rounded bg-pale" />
          <div className="mt-3 h-6 w-11/12 rounded bg-pale" />
          <div className="mt-2 h-6 w-2/3 rounded bg-pale" />
          <div className="mt-3 space-y-2">
            <div className="h-4 w-full rounded bg-pale" />
            <div className="h-4 w-5/6 rounded bg-pale" />
          </div>
        </div>
      ))}
    </div>
  );
}

async function MediaGridLoader() {
  const items = await getMediaItems();
  return <News items={items} />;
}

export default function NewsPage() {
  const { hero } = newsPageData;

  return (
    <main className="bg-white text-ink">
      <PageHero
        name={hero.heading}
        tagline={hero.eyebrow}
        description={hero.description}
        image={hero.image}
        imageAlt={hero.imageAlt}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Media" }]}
        ctaLabel="Explore News"
        ctaHref="#news-listing"
      />

      <Container>
        <section id="news-listing" className="scroll-mt-24">
          <div className="mx-auto max-w-[1500px]">
            <Suspense fallback={<MediaGridSkeleton />}>
              <MediaGridLoader />
            </Suspense>
          </div>
        </section>
      </Container>

      <Enquiry />
      <Footer />
    </main>
  );
}