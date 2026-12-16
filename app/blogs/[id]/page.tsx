import type { Metadata } from "next";
import { notFound } from "next/navigation";

import Blog from "@/components/blogs/blog";
import { getBlogById, getBlogs } from "@/lib/db/queries/blogs";

type Props = { params: Promise<{ id: string }> };

export async function generateStaticParams() {
  const blogs = await getBlogs();
  return blogs.map((blog) => ({ id: blog.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const blog = await getBlogById((await params).id);
  return blog ? { title: blog.title, description: blog.excerpt } : {};
}

export default async function BlogPage({ params }: Props) {
  const blog = await getBlogById((await params).id);
  if (!blog) notFound();
  return <Blog blog={blog} />;
}