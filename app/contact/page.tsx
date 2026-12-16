import { Suspense } from "react";
import type { Metadata } from "next";

import PageHero from "@/components/shared-page/PageHero";
import ContactFormSection from "@/components/contact/sections/ContactFormSection";
import HeadquartersSection from "@/components/contact/sections/HeadquartersSection";
import OfficesSection from "@/components/contact/sections/OfficesSection";
import Container from "@/components/container";
import Footer from "@/components/footer";
import { contactPageData } from "@/data/contact";
import {
  getContactOffices,
  getContactSettings,
} from "@/lib/db/queries/contact";

export const metadata: Metadata = {
  title: "Contact Us | Chemdist Group",
  description:
    "Connect with Chemdist Group for engineered process systems, technologies, project enquiries, and global office contacts.",
};

function ContactLocationsSkeleton() {
  return (
    <div aria-hidden="true" className="animate-pulse space-y-16 py-10">
      <Container>
        <div className="grid items-center gap-10 rounded-2xl bg-[#f5f7fb] p-8 lg:grid-cols-2">
          <div className="space-y-3">
            <div className="h-8 w-56 rounded bg-white" />
            <div className="h-5 w-48 rounded bg-white" />
            <div className="h-4 w-72 rounded bg-white" />
            <div className="h-4 w-64 rounded bg-white" />
          </div>
          <div className="aspect-[16/9] rounded-3xl bg-white" />
        </div>
      </Container>

      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-56 rounded-3xl border border-[#102c59]/10 bg-pale/50"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

async function ContactLocationsLoader() {
  const [settings, offices] = await Promise.all([
    getContactSettings(),
    getContactOffices(),
  ]);

  return (
    <>
      <HeadquartersSection settings={settings} />
      <OfficesSection offices={offices} />
    </>
  );
}

export default function ContactPage() {
  const { hero } = contactPageData;

  return (
    <main className="bg-white text-[#102c59]">
      <PageHero
        name={hero.heading}
        tagline={hero.eyebrow}
        description={hero.description}
        image={hero.image}
        imageAlt={hero.imageAlt}
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Contact Us" },
        ]}
      />

      <ContactFormSection />

      <Suspense fallback={<ContactLocationsSkeleton />}>
        <ContactLocationsLoader />
      </Suspense>

      <Footer />
    </main>
  );
}