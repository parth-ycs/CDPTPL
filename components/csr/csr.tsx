import Image from "next/image";

import PageHero from "@/components/shared-page/PageHero";
import PageOverview from "@/components/shared-page/PageOverview";

import Enquiry from "@/components/enquiry";
import Footer from "@/components/footer";
import Container from "@/components/container";
import { csrPageData, type CSRInitiative } from "@/data/csr";

function InitiativeCard({
  item,
  index,
}: {
  item: CSRInitiative;
  index: number;
}) {
  const isReversed = index % 2 !== 0;

  return (
    <article
      className={`group grid grid-cols-1 items-center gap-8 py-10 md:grid-cols-2 md:gap-16 lg:gap-20 ${
        isReversed ? "md:flex-row-reverse" : ""
      }`}
    >
      {/* Image */}
      <div
        className={`relative aspect-[16/10] overflow-hidden rounded-sm bg-pale ${
          isReversed ? "md:order-2" : "md:order-1"
        }`}
      >
        <Image
          src={item.image}
          alt={item.imageAlt}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover transition-transform duration-700 group-hover:scale-[1.035]"
        />
      </div>

      {/* Content */}
      <div
        className={`flex flex-col items-start ${
          isReversed ? "md:order-1" : "md:order-2"
        }`}
      >
        <h3 className="max-w-xl font-heading text-h2 font-bold tracking-tight text-brand-deep">
          {item.title}
        </h3>

        <p className="mt-5 max-w-lg text-body text-muted">
          {item.description}
        </p>
      </div>
    </article>
  );
}

export default function CSR({
  initiatives,
}: {
  initiatives: CSRInitiative[];
}) {
  const { hero, initiativesSection, commitment } = csrPageData;

  return (
    <main className="bg-white text-ink">
      {/* Hero */}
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
        {/* Initiatives */}
        <section id="csr-initiatives">
          <div className="mx-auto max-w-[1500px]">
            {initiatives.length > 0 ? (
              <div>
                {initiatives.map((item, index) => (
                  <InitiativeCard key={item.id} item={item} index={index} />
                ))}
              </div>
            ) : (
              <div className="border-y border-line py-16 text-center">
                <p className="font-heading text-h3 font-semibold text-brand-deep">
                  No initiatives available at the moment.
                </p>
                <p className="mt-2 text-small text-muted">
                  Check back soon for updates on our community and
                  environmental programs.
                </p>
              </div>
            )}
          </div>
        </section>

        
{/* Commitment - Parallax Background */}
<section
  className="relative overflow-hidden rounded-xl bg-cover bg-center bg-fixed py-24 sm:py-32"
  style={{
    backgroundImage: `url(${commitment.image})`,
  }}
>
  {/* Dark overlay */}
  <div className="absolute inset-0" />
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