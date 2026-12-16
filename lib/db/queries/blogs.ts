import "server-only";

import { unstable_cache, revalidateTag } from "next/cache";
import { Prisma } from "@prisma/client";
import prisma from "@/lib/db";
import type { BlogComment, BlogPost } from "@/data/blogs";
import type { CreateBlogInput, UpdateBlogInput } from "@/lib/validation/blogs";

export type BlogSummary = Omit<BlogPost, "content"> & {
  commentCount: number;
};

export type Blog = BlogPost & {
  commentCount: number;
};

const BLOG_SUMMARY_SELECT = {
  id: true,
  title: true,
  excerpt: true,
  publishedAt: true,
  image: true,
  imageAlt: true,
  likes: true,
  isTrending: true,
  _count: { select: { comments: true } },
} satisfies Prisma.BlogSelect;

const BLOG_FULL_SELECT = {
  ...BLOG_SUMMARY_SELECT,
  content: true,
} satisfies Prisma.BlogSelect;

type SummaryRow = Prisma.BlogGetPayload<{ select: typeof BLOG_SUMMARY_SELECT }>;
type FullRow = Prisma.BlogGetPayload<{ select: typeof BLOG_FULL_SELECT }>;

function toSummary(row: SummaryRow): BlogSummary {
  const { _count, ...rest } = row;
  return { ...rest, commentCount: _count.comments };
}

function toFull(row: FullRow): Blog {
  const { _count, ...rest } = row;
  return { ...rest, commentCount: _count.comments };
}

/* ----------------------------- public site (cached) ------------------------------ */

export const getBlogs = unstable_cache(
  async (): Promise<BlogSummary[]> => {
    const rows = await prisma.blog.findMany({
      select: BLOG_SUMMARY_SELECT,
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }, { id: "desc" }],
    });
    return rows.map(toSummary);
  },
  ["blogs-list"],
  { tags: ["blogs"], revalidate: 3600 },
);

export const getBlogById = unstable_cache(
  async (id: string): Promise<Blog | null> => {
    const row = await prisma.blog.findUnique({
      where: { id },
      select: BLOG_FULL_SELECT,
    });
    return row ? toFull(row) : null;
  },
  ["blog-by-id"],
  { tags: ["blogs"], revalidate: 3600 },
);

export const getTrendingBlogs = unstable_cache(
  async (limit = 5): Promise<BlogSummary[]> => {
    const rows = await prisma.blog.findMany({
      where: { isTrending: true },
      select: BLOG_SUMMARY_SELECT,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: limit,
    });
    return rows.map(toSummary);
  },
  ["blogs-trending"],
  { tags: ["blogs"], revalidate: 3600 },
);

export const getRelatedBlogs = unstable_cache(
  async (id: string, limit = 3): Promise<BlogSummary[]> => {
    const rows = await prisma.blog.findMany({
      where: { id: { not: id } },
      select: BLOG_SUMMARY_SELECT,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: limit,
    });
    return rows.map(toSummary);
  },
  ["blogs-related"],
  { tags: ["blogs"], revalidate: 3600 },
);

/* ----------------------------- likes (fingerprint-verified) ------------------------------ */

export async function hasVisitorLiked(
  blogId: string,
  fingerprints: string[],
): Promise<boolean> {
  if (fingerprints.length === 0) return false;
  const existing = await prisma.blogLike.findFirst({
    where: {
      blogId,
      fingerprint: { in: fingerprints },
    },
    select: { id: true },
  });
  return existing !== null;
}

export async function toggleBlogLike(
  blogId: string,
  fingerprints: string[],
  primaryFingerprint: string,
  liked: boolean,
): Promise<{ likes: number; liked: boolean } | null> {
  const blog = await prisma.blog.findUnique({
    where: { id: blogId },
    select: { id: true, likes: true },
  });
  if (!blog) return null;

  const existing = await prisma.blogLike.findFirst({
    where: { blogId, fingerprint: { in: fingerprints } },
    select: { id: true },
  });

  if (liked) {
    // Already liked by this IP/cookie — do NOT increment again
    if (existing) {
      return { likes: blog.likes, liked: true };
    }

    const [, updated] = await prisma.$transaction([
      prisma.blogLike.create({
        data: { blogId, fingerprint: primaryFingerprint },
      }),
      prisma.blog.update({
        where: { id: blogId },
        data: { likes: { increment: 1 } },
        select: { likes: true },
      }),
    ]);

    revalidateTag("blogs", "max");
    return { likes: updated.likes, liked: true };
  } else {
    // Not liked by this visitor — nothing to remove
    if (!existing) {
      return { likes: blog.likes, liked: false };
    }

    const [, updated] = await prisma.$transaction([
      prisma.blogLike.deleteMany({
        where: { blogId, fingerprint: { in: fingerprints } },
      }),
      prisma.blog.update({
        where: { id: blogId },
        data: { likes: blog.likes > 0 ? { decrement: 1 } : 0 },
        select: { likes: true },
      }),
    ]);

    revalidateTag("blogs", "max");
    return { likes: updated.likes, liked: false };
  }
}

/* ----------------------------- comments ------------------------------ */

export const getBlogComments = unstable_cache(
  async (blogId: string): Promise<BlogComment[]> => {
    const rows = await prisma.blogComment.findMany({
      where: { blogId, parentId: null },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      include: {
        replies: {
          orderBy: [{ createdAt: "asc" }, { id: "asc" }],
        },
      },
    });

    return rows.map((c) => ({
      id: c.id,
      author: c.author,
      text: c.text,
      createdAt: c.createdAt.toISOString(),
      likes: c.likes,
      replies: c.replies.map((r) => ({
        id: r.id,
        author: r.author,
        text: r.text,
        createdAt: r.createdAt.toISOString(),
        likes: r.likes,
      })),
    }));
  },
  ["blog-comments"],
  { tags: ["blogs"], revalidate: 3600 },
);

export async function createBlogComment(input: {
  blogId: string;
  parentId?: string | null;
  author: string;
  text: string;
}): Promise<BlogComment | null> {
  const blog = await prisma.blog.findUnique({
    where: { id: input.blogId },
    select: { id: true },
  });
  if (!blog) return null;

  if (input.parentId) {
    const parent = await prisma.blogComment.findUnique({
      where: { id: input.parentId },
      select: { blogId: true, parentId: true },
    });
    // Ensure parent exists, belongs to same blog, and isn't nested > 1 level
    if (!parent || parent.blogId !== input.blogId || parent.parentId !== null) {
      return null;
    }
  }

  const created = await prisma.blogComment.create({
    data: {
      blogId: input.blogId,
      parentId: input.parentId ?? null,
      author: input.author,
      text: input.text,
    },
  });

  revalidateTag("blogs", "max");
  return {
    id: created.id,
    author: created.author,
    text: created.text,
    createdAt: created.createdAt.toISOString(),
    likes: created.likes,
    ...(created.parentId === null ? { replies: [] } : {}),
  };
}

/* ----------------------------- mutations & admin ------------------------------ */

export async function blogExists(id: string): Promise<boolean> {
  const row = await prisma.blog.findUnique({
    where: { id },
    select: { id: true },
  });
  return row !== null;
}

export async function createBlog(input: CreateBlogInput): Promise<Blog> {
  const blog = await prisma.blog.create({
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
    select: BLOG_FULL_SELECT,
  });

  revalidateTag("blogs", "max");
  return toFull(blog);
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
  const data: Prisma.BlogUpdateInput = {};
  for (const key of UPDATABLE_KEYS) {
    const value = patch[key];
    if (value !== undefined) {
      (data as Record<string, unknown>)[key] = value;
    }
  }

  if (Object.keys(data).length === 0) {
    const row = await prisma.blog.findUnique({
      where: { id },
      select: BLOG_FULL_SELECT,
    });
    return row ? toFull(row) : null;
  }

  try {
    const updated = await prisma.blog.update({
      where: { id },
      data,
      select: BLOG_FULL_SELECT,
    });
    revalidateTag("blogs", "max");
    return toFull(updated);
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2025"
    ) {
      return null;
    }
    throw err;
  }
}

export async function deleteBlog(id: string): Promise<boolean> {
  const result = await prisma.blog.deleteMany({ where: { id } });
  if (result.count > 0) {
    revalidateTag("blogs", "max");
    return true;
  }
  return false;
}