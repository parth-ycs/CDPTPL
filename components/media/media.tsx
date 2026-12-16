"use client";

import { useState } from "react";

import PageHero from "@/components/shared-page/PageHero";
import Enquiry from "@/components/enquiry";
import Footer from "@/components/footer";
import Container from "@/components/container";
import { newsPageData, type NewsItem } from "@/data/media";

function NewsCard({ item }: { item: NewsItem }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <article className="group min-w-0">
      {/* Image */}
      <div className="mb-4 aspect-[4/3] overflow-hidden bg-pale">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.image}
          alt={item.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
      </div>

      {/* Location */}
      <p className="text-caption font-medium uppercase tracking-[0.08em] text-muted">
        {item.location}
      </p>

      {/* Title */}
      <h3
        className={`mt-2 font-heading text-h3 font-bold tracking-tight text-brand-deep ${
          expanded ? "" : "line-clamp-2"
        }`}
      >
        {item.title}
      </h3>

      {/* Description */}
      {item.description && (
        <p
          className={`mt-3 whitespace-pre-line text-small text-muted ${
            expanded ? "" : "line-clamp-3"
          }`}
        >
          {item.description}
        </p>
      )}

      {/* Expand / Collapse */}
      <button
        type="button"
        onClick={() => setExpanded((value) => !value)}
        aria-expanded={expanded}
        className="mt-3 inline-flex items-center gap-2 text-small font-semibold text-brand-blue transition-colors hover:text-brand-deep"
      >
        {expanded ? "Read less" : "Read more"}

        <svg
          viewBox="0 0 20 20"
          fill="none"
          className={`h-3.5 w-3.5 transition-transform duration-300 ${
            expanded ? "-rotate-90" : ""
          }`}
        >
          <path
            d="M4 10h12m-5-5 5 5-5 5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </article>
  );
}

export default function News({ items }: { items: NewsItem[] }) {
  const { hero, listing } = newsPageData;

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
            {items.length > 0 ? (
              <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
                {items.map((item) => (
                  <NewsCard key={item.id} item={item} />
                ))}
              </div>
            ) : (
              <div className="py-20 text-center text-small text-muted">
                {listing.emptyMessage}
              </div>
            )}
          </div>
        </section>
      </Container>
      <Enquiry />
      <Footer />
    </main>
  );
}