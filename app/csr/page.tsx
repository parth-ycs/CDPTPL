import { Suspense } from "react";
import type { Metadata } from "next";

import PageHero from "@/components/shared-page/PageHero";
import PageOverview from "@/components/shared-page/PageOverview";
import Enquiry from "@/components/enquiry";
import Footer from "@/components/footer";
import Container from "@/components/container";
import CSR from "@/components/csr/csr";
import { getCsrInitiatives } from "@/lib/db/queries/csr";
import { csrPageData } from "@/data/csr";

export const metadata: Metadata = {
  title: "Corporate Social Responsibility | Chemdist Group",
  description:
    "Creating meaningful impact through environmental responsibility, community participation and a commitment to a sustainable future.",
};

function CSRInitiativesSkeleton() {
  return (
    <div aria-hidden="true" className="mx-auto max-w-[1500px] animate-pulse">
      {[0, 1].map((i) => (
        <div
          key={i}
          className="grid grid-cols-1 items-center gap-8 py-10 md:grid-cols-2 md:gap-16 lg:gap-20"
        >
          <div
            className={`aspect-[16/10] rounded-sm bg-pale ${
              i % 2 !== 0 ? "md:order-2" : "md:order-1"
            }`}
          />
          <div
            className={`space-y-4 ${i % 2 !== 0 ? "md:order-1" : "md:order-2"}`}
          >
            <div className="h-8 w-3/4 rounded bg-pale" />
            <div className="h-4 w-full rounded bg-pale" />
            <div className="h-4 w-5/6 rounded bg-pale" />
            <div className="h-4 w-2/3 rounded bg-pale" />
          </div>
        </div>
      ))}
    </div>
  );
}

async function CSRInitiativesLoader() {
  const initiatives = await getCsrInitiatives();
  return <CSR initiatives={initiatives} />;
}

export default function CSRPage() {
  const { hero, initiativesSection, commitment } = csrPageData;

  return (
    <main className="bg-white text-ink">
      <PageHero
        name={hero.heading}
        tagline={hero.eyebrow}
        description={hero.description}
        image={hero.image}
        imageAlt={hero.imageAlt}
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Corporate Social Responsibility" },
        ]}
        ctaLabel="Explore Our Initiatives"
        ctaHref="#csr-initiatives"
      />

      <PageOverview
        heading={{
          before: initiativesSection.before,
          highlight: initiativesSection.highlight,
          after: initiativesSection.after,
        }}
        description={initiativesSection.description}
      />

      <Container className="pt-0">
        <section id="csr-initiatives">
          <Suspense fallback={<CSRInitiativesSkeleton />}>
            <CSRInitiativesLoader />
          </Suspense>
        </section>

        {/* Commitment - Parallax Background */}
        <section
          className="relative overflow-hidden rounded-xl bg-cover bg-center bg-fixed py-24 sm:py-32"
          style={{
            backgroundImage: `url(${commitment.image})`,
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-brand-deep/90 via-brand-deep/70 to-brand-deep/50" />

          <div className="relative mx-auto max-w-[1500px] px-6 sm:px-10 lg:px-16">
            <div className="max-w-3xl">
              <h2 className="font-heading text-h2 font-bold leading-tight tracking-tight text-white">
                {commitment.heading}
              </h2>

              <p className="mt-7 max-w-2xl text-body leading-relaxed text-white/80">
                {commitment.description}
              </p>

              <p className="mt-8 max-w-xl border-l-2 border-blue-400/60 pl-5 font-heading text-h3 font-semibold leading-snug text-white">
                {commitment.imageLabel}
              </p>
            </div>
          </div>
        </section>
      </Container>

      <Enquiry />
      <Footer />
    </main>
  );
}