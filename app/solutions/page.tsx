import { Suspense } from "react";
import type { Metadata } from "next";

import PageHero from "@/components/shared-page/PageHero";
import Container from "@/components/container";
import Enquiry from "@/components/enquiry";
import Footer from "@/components/footer";
import SolutionsIndexClient from "@/components/solutions/SolutionsIndexClient";
import { getSBUListItems } from "@/lib/db/queries/solutions";
import { sbuPageData } from "@/data/sbus";

export const metadata: Metadata = {
  title: "Solutions | Chemdist Group",
  description:
    "Integrated engineering capabilities and technology-driven solutions across six strategic business units.",
};

function SolutionsStackSkeleton() {
  return (
    <section
      aria-hidden="true"
      className="bg-pale px-3 py-10 sm:px-5 sm:py-16"
    >
      <div className="mx-auto grid h-[560px] w-full max-w-[1440px] animate-pulse grid-cols-1 overflow-hidden rounded-xl bg-white shadow-sm md:grid-cols-2">
        <div className="bg-brand-deep/10" />
        <div className="flex flex-col justify-center space-y-5 p-8 sm:p-12">
          <div className="h-3 w-32 rounded bg-pale" />
          <div className="h-9 w-3/4 rounded bg-pale" />
          <div className="h-4 w-full rounded bg-pale" />
          <div className="h-4 w-5/6 rounded bg-pale" />
          <div className="space-y-3 border-t border-line pt-6">
            <div className="h-3 w-40 rounded bg-pale" />
            <div className="h-3 w-48 rounded bg-pale" />
            <div className="h-3 w-36 rounded bg-pale" />
          </div>
        </div>
      </div>
    </section>
  );
}

async function SolutionsStackLoader() {
  const sbus = await getSBUListItems();
  return <SolutionsIndexClient sbus={sbus} />;
}

export default function SolutionsPage() {
  const data = sbuPageData;

  return (
    <main className="bg-white">
      <PageHero
        name={data.hero.heading}
        tagline={data.hero.eyebrow}
        description={data.hero.description}
        image={data.hero.image}
        imageAlt={data.hero.imageAlt}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Solutions" }]}
        ctaLabel={data.hero.ctaLabel}
        ctaHref={data.hero.ctaHref}
      />

      {/* OVERVIEW */}
      <section className="relative z-10 bg-white">
        <Container>
          <div className="grid grid-cols-1 gap-8 border-t border-line pt-10 lg:grid-cols-2 lg:gap-16">
            <h2 className="max-w-2xl font-heading text-3xl font-semibold leading-[1.2] tracking-tight text-brand-deep sm:text-4xl lg:text-[40px]">
              {data.overview.heading.before}{" "}
              {data.overview.heading.highlight && (
                <span className="text-brand-blue">
                  {data.overview.heading.highlight}
                </span>
              )}{" "}
              {data.overview.heading.after}
            </h2>

            <p className="font-sans text-base leading-[1.75] text-ink sm:text-lg">
              {data.overview.description}
            </p>
          </div>
        </Container>
      </section>

      {/* SBU DIRECTORY: STACKING CARDS */}
      <Suspense fallback={<SolutionsStackSkeleton />}>
        <SolutionsStackLoader />
      </Suspense>

      {/* ENQUIRY */}
      <div className="relative z-30 bg-white">
        <Enquiry />
      </div>

      {/* FOOTER */}
      <div className="relative z-30">
        <Footer />
      </div>
    </main>
  );
}