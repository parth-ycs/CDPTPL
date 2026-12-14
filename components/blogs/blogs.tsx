"use client";

import { useMemo, useState } from "react";

import PageHero from "@/components/shared-page/PageHero";
import PageOverview from "@/components/shared-page/PageOverview";
import Footer from "@/components/footer";

import BlogCard from "@/components/blogs/sections/BlogCard";
import TrendingBlogs from "@/components/blogs/sections/TrendingBlogs";

import { blogsPageData, type BlogPost } from "@/data/blogs";

interface BlogsProps {
  blogs: BlogPost[];
  trending: BlogPost[];
}

export default function Blogs({ blogs, trending }: BlogsProps) {
  const { hero, overview, section } = blogsPageData;
  const [query, setQuery] = useState("");

  const isSearching = query.trim() !== "";

  const filteredBlogs = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return blogs;

    return blogs.filter((blog) =>
      [blog.title, blog.excerpt].join(" ").toLowerCase().includes(term),
    );
  }, [blogs, query]);

  // Latest uploaded post is featured when not searching
  const featured = !isSearching ? filteredBlogs[0] : undefined;
  const feed = featured ? filteredBlogs.slice(1) : filteredBlogs;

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

          {/* Feed + sidebar */}
          {filteredBlogs.length > 0 ? (
            <div
              className={
                trending.length > 0
                  ? "grid gap-16 lg:grid-cols-[minmax(0,1fr)_320px]"
                  : "max-w-4xl"
              }
            >
              <div>
                {featured && (
                  <div className="mb-12">
                    <BlogCard blog={featured} variant="featured" />
                  </div>
                )}

                <div>
                  {feed.map((blog) => (
                    <BlogCard key={blog.id} blog={blog} variant="row" />
                  ))}
                </div>
              </div>

              {trending.length > 0 && (
                <div className="hidden lg:block">
                  <TrendingBlogs blogs={trending} />
                </div>
              )}
            </div>
          ) : (
            <div className="border-y border-line py-24 text-center">
              <p className="font-heading text-h3 font-semibold text-brand-deep">
                {blogs.length === 0
                  ? section.emptyMessage
                  : section.noResultsMessage}
              </p>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </main>
  );
}