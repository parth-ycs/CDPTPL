"use client";

import { useMemo, useState } from "react";

import BlogCard from "@/components/blogs/sections/BlogCard";
import TrendingBlogs from "@/components/blogs/sections/TrendingBlogs";

import { blogsPageData } from "@/data/blogs";
import type { BlogSummary } from "@/lib/db/queries/blogs";

interface BlogsProps {
  blogs: BlogSummary[];
  trending: BlogSummary[];
}

export default function Blogs({ blogs, trending }: BlogsProps) {
  const { section } = blogsPageData;
  const [query, setQuery] = useState("");

  const isSearching = query.trim() !== "";

  const filteredBlogs = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return blogs;

    return blogs.filter((blog) =>
      [blog.title, blog.excerpt].join(" ").toLowerCase().includes(term),
    );
  }, [blogs, query]);

  const featured = !isSearching ? filteredBlogs[0] : undefined;
  const feed = featured ? filteredBlogs.slice(1) : filteredBlogs;

  if (filteredBlogs.length === 0) {
    return (
      <div className="border-y border-line py-24 text-center">
        <p className="font-heading text-h3 font-semibold text-brand-deep">
          {blogs.length === 0
            ? section.emptyMessage
            : section.noResultsMessage}
        </p>
      </div>
    );
  }

  return (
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
  );
}