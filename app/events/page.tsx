import { Suspense } from "react";
import type { Metadata } from "next";

import PageHero from "@/components/shared-page/PageHero";
import Enquiry from "@/components/enquiry";
import Footer from "@/components/footer";
import Container from "@/components/container";
import Events from "@/components/events/events";
import { getEvents } from "@/lib/db/queries/events";
import { eventsPageData } from "@/data/events";

export const metadata: Metadata = {
  title: "Events | Chemdist Group",
  description:
    "Discover the exhibitions, industry events and engagements where Chemdist Group connects with ideas, innovations and opportunities.",
};

function EventsListSkeleton() {
  return (
    <div aria-hidden="true" className="animate-pulse">
      <div className="mb-10 flex flex-col gap-6 sm:mb-12 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl space-y-3">
          <div className="h-3 w-28 rounded bg-pale" />
          <div className="h-9 w-80 max-w-full rounded bg-pale" />
          <div className="h-4 w-96 max-w-full rounded bg-pale" />
        </div>
        <div className="h-4 w-20 rounded bg-pale" />
      </div>

      <div className="grid grid-cols-1 gap-x-8 gap-y-14 md:grid-cols-2 lg:gap-x-10 lg:gap-y-16">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="space-y-4">
            <div className="aspect-[1212/477] w-full bg-pale" />
            <div className="h-3 w-40 rounded bg-pale" />
            <div className="h-6 w-3/4 rounded bg-pale" />
            <div className="h-4 w-1/2 rounded bg-pale" />
            <div className="h-16 w-full rounded bg-pale" />
          </div>
        ))}
      </div>
    </div>
  );
}

async function EventsListLoader() {
  const events = await getEvents();
  return <Events items={events} />;
}

export default function EventsPage() {
  const { hero } = eventsPageData;

  return (
    <main className="bg-white text-ink">
      <PageHero
        name={hero.heading}
        tagline={hero.eyebrow}
        description={hero.description}
        image={hero.image}
        imageAlt={hero.imageAlt}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Events" }]}
        ctaLabel="Explore Events"
        ctaHref="#events-list"
      />

      <Container>
        <section id="events-list">
          <Suspense fallback={<EventsListSkeleton />}>
            <EventsListLoader />
          </Suspense>
        </section>
      </Container>

      <Enquiry />
      <Footer />
    </main>
  );
}