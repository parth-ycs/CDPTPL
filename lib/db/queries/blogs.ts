import "server-only";

import type { Prisma } from "@prisma/client";
import prisma from "@/lib/db";
import type { BlogPost } from "@/data/blogs";
import type { CreateBlogInput, UpdateBlogInput } from "@/lib/validation/blogs";

export type Blog = BlogPost;

type BlogRow = {
  id: string;
  title: string;
  excerpt: string;
  publishedAt: string;
  image: string;
  imageAlt: string;
  likes: number;
  isTrending: boolean;
  content: string;
  createdAt: Date;
};

function toBlog(row: BlogRow): Blog {
  return {
    id: row.id,
    title: row.title,
    excerpt: row.excerpt,
    publishedAt: row.publishedAt,
    image: row.image,
    imageAlt: row.imageAlt,
    likes: row.likes,
    isTrending: row.isTrending,
    content: row.content,
  };
}

/** Latest published blog first (tie-broken by upload time). */
export async function getBlogs(): Promise<Blog[]> {
  const rows = await prisma.blog.findMany({
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }, { id: "desc" }],
  });
  return rows.map(toBlog);
}

export async function getBlogById(id: string): Promise<Blog | null> {
  const row = await prisma.blog.findUnique({ where: { id } });
  return row ? toBlog(row) : null;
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
      publishedAt: input.publishedAt,
      image: input.image,
      imageAlt: input.imageAlt,
      likes: 0,
      isTrending: input.isTrending ?? false,
      content: input.content,
    },
  });
  return toBlog(row);
}

const UPDATABLE_KEYS: (keyof UpdateBlogInput)[] = [
  "title",
  "excerpt",
  "publishedAt",
  "image",
  "imageAlt",
  "isTrending",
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
      (data as Record<string, unknown>)[key] = value;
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

/** Only blogs marked as trending, ordered by latest upload time. */
export async function getTrendingBlogs(limit = 5): Promise<Blog[]> {
  const rows = await prisma.blog.findMany({
    where: { isTrending: true },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: limit,
  });
  return rows.map(toBlog);
}

/** Latest posts excluding the current one. */
export async function getRelatedBlogs(
  id: string,
  limit = 3,
): Promise<Blog[]> {
  const rows = await prisma.blog.findMany({
    where: { id: { not: id } },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: limit,
  });
  return rows.map(toBlog);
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