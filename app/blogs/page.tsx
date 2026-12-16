import { Suspense } from "react";
import type { Metadata } from "next";

import PageHero from "@/components/shared-page/PageHero";
import Footer from "@/components/footer";
import Blogs from "@/components/blogs/blogs";
import { blogsPageData } from "@/data/blogs";
import { getBlogs, getTrendingBlogs } from "@/lib/db/queries/blogs";

export const metadata: Metadata = {
  title: "Blogs & Insights | Chemdist Group",
  description:
    "Explore technical articles, engineering perspectives, and industry insights from Chemdist Group.",
};

function BlogsFeedSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="grid animate-pulse gap-16 lg:grid-cols-[minmax(0,1fr)_320px]"
    >
      <div className="space-y-12">
        {/* Featured card skeleton */}
        <div className="space-y-4">
          <div className="aspect-[16/9] rounded-lg bg-pale" />
          <div className="h-3 w-32 rounded bg-pale" />
          <div className="h-8 w-3/4 rounded bg-pale" />
          <div className="h-4 w-full rounded bg-pale" />
        </div>

        {/* Feed rows skeleton */}
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="grid grid-cols-1 gap-6 border-t border-line pt-8 sm:grid-cols-[1fr_200px]"
          >
            <div className="space-y-3">
              <div className="h-3 w-28 rounded bg-pale" />
              <div className="h-6 w-5/6 rounded bg-pale" />
              <div className="h-4 w-full rounded bg-pale" />
            </div>
            <div className="aspect-[4/3] rounded bg-pale" />
          </div>
        ))}
      </div>

      {/* Trending sidebar skeleton */}
      <div className="hidden space-y-6 lg:block">
        <div className="h-4 w-32 rounded bg-pale" />
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="space-y-2 border-t border-line pt-4">
            <div className="h-3 w-24 rounded bg-pale" />
            <div className="h-5 w-full rounded bg-pale" />
          </div>
        ))}
      </div>
    </div>
  );
}

async function BlogsFeedLoader() {
  const [blogs, trending] = await Promise.all([
    getBlogs(),
    getTrendingBlogs(),
  ]);

  return <Blogs blogs={blogs} trending={trending} />;
}

export default function BlogsPage() {
  const { hero } = blogsPageData;

  return (
    <main className="bg-white text-ink">
      <PageHero
        name={hero.heading}
        tagline={hero.eyebrow}
        description={hero.description}
        image={hero.image}
        imageAlt={hero.imageAlt}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Blogs" }]}
        ctaLabel="Explore Articles"
        ctaHref="#articles"
      />

      <section
        id="articles"
        className="scroll-mt-24 border-t border-line py-20 md:py-24"
      >
        <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
          <Suspense fallback={<BlogsFeedSkeleton />}>
            <BlogsFeedLoader />
          </Suspense>
        </div>
      </section>

      <Footer />
    </main>
  );
}