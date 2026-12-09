import "server-only";

import type { Prisma } from "@prisma/client";
import prisma from "@/lib/db";
import type { BlogPost } from "@/data/blogs";
import type { CreateBlogInput, UpdateBlogInput } from "@/lib/validation/blogs";

// The shape is defined once, in data/blogs.ts
export type Blog = BlogPost;

type BlogRow = {
  id: string;
  title: string;
  excerpt: string;
  category: string;
  authorName: string;
  publishedAt: string;
  image: string;
  imageAlt: string;
  likes: number;
  content: string;
};

function toBlog(row: BlogRow): Blog {
  return {
    id: row.id,
    title: row.title,
    excerpt: row.excerpt,
    category: row.category,
    author: { name: row.authorName },
    publishedAt: row.publishedAt,
    image: row.image,
    imageAlt: row.imageAlt,
    likes: row.likes,
    content: row.content,
  };
}

export async function getBlogs(): Promise<Blog[]> {
  const rows = await prisma.blog.findMany({
    orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
  });
  return rows.map(toBlog);
}

export async function getBlogById(id: string): Promise<Blog | null> {
  const row = await prisma.blog.findUnique({ where: { id } });
  return row ? toBlog(row) : null;
}

export async function getBlogCategories(): Promise<string[]> {
  const rows = await prisma.blog.findMany({
    select: { category: true },
    distinct: ["category"],
    orderBy: { category: "asc" },
  });
  return rows.map((r) => r.category);
}

export async function blogExists(id: string): Promise<boolean> {
  const row = await prisma.blog.findUnique({
    where: { id },
    select: { id: true },
  });
  return row !== null;
}

export async function createBlog(input: CreateBlogInput): Promise<Blog> {
  const row = await prisma.blog.create({
    data: {
      id: input.id,
      title: input.title,
      excerpt: input.excerpt,
      category: input.category,
      authorName: input.authorName,
      publishedAt: input.publishedAt,
      image: input.image,
      imageAlt: input.imageAlt,
      likes: 0,
      content: input.content,
    },
  });
  return toBlog(row);
}

// Whitelist of updatable fields.
const UPDATABLE_KEYS: (keyof UpdateBlogInput)[] = [
  "title",
  "excerpt",
  "category",
  "authorName",
  "publishedAt",
  "image",
  "imageAlt",
  "content",
];

export async function updateBlog(
  id: string,
  patch: UpdateBlogInput,
): Promise<Blog | null> {
  const data: Prisma.BlogUpdateManyMutationInput = {};
  for (const key of UPDATABLE_KEYS) {
    const value = patch[key];
    if (value !== undefined) {
      data[key] = value;
    }
  }

  if (Object.keys(data).length > 0) {
    const result = await prisma.blog.updateMany({ where: { id }, data });
    if (result.count === 0) return null;
  }
  return getBlogById(id);
}

export async function deleteBlog(id: string): Promise<boolean> {
  const result = await prisma.blog.deleteMany({ where: { id } });
  return result.count > 0;
}

/* ----------------------------- public site ------------------------------ */

/** Most-liked posts (sidebar on /blogs). */
export async function getTrendingBlogs(limit = 3): Promise<Blog[]> {
  const rows = await prisma.blog.findMany({
    orderBy: [{ likes: "desc" }, { publishedAt: "desc" }, { id: "desc" }],
    take: limit,
  });
  return rows.map(toBlog);
}

/** Same-category posts first, then the latest others to fill the list. */
export async function getRelatedBlogs(
  id: string,
  category: string,
  limit = 3,
): Promise<Blog[]> {
  const sameCategory = await prisma.blog.findMany({
    where: { id: { not: id }, category },
    orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
    take: limit,
  });

  const remaining = limit - sameCategory.length;
  if (remaining <= 0) return sameCategory.map(toBlog);

  const others = await prisma.blog.findMany({
    where: { id: { not: id }, category: { not: category } },
    orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
    take: remaining,
  });

  return [...sameCategory, ...others].map(toBlog);
}

/** delta is +1 (like) or -1 (unlike). Returns the new count, or null if the blog doesn't exist. */
export async function adjustLikes(
  id: string,
  delta: 1 | -1,
): Promise<number | null> {
  if (delta === 1) {
    const result = await prisma.blog.updateMany({
      where: { id },
      data: { likes: { increment: 1 } },
    });
    if (result.count === 0) return null;
  } else {
    // Clamp at zero: only decrement when likes > 0.
    await prisma.blog.updateMany({
      where: { id, likes: { gt: 0 } },
      data: { likes: { decrement: 1 } },
    });
  }

  const row = await prisma.blog.findUnique({
    where: { id },
    select: { likes: true },
  });
  return row ? row.likes : null;
}
