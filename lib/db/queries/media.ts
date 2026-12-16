import "server-only";

import { unstable_cache, revalidateTag } from "next/cache";
import { Prisma } from "@prisma/client";
import prisma from "@/lib/db";
import type { NewsItem, NewsItemRecord } from "@/data/media";

export type { NewsItem, NewsItemRecord };

const MEDIA_SELECT = {
  id: true,
  title: true,
  location: true,
  description: true,
  image: true,
} satisfies Prisma.MediaItemSelect;

export const getMediaItems = unstable_cache(
  async (): Promise<NewsItemRecord[]> => {
    return prisma.mediaItem.findMany({
      select: MEDIA_SELECT,
      orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    });
  },
  ["media-items"],
  { tags: ["media"], revalidate: 3600 },
);

export async function getMediaItemsCount(): Promise<number> {
  return prisma.mediaItem.count();
}

export async function getMediaItemById(
  id: string,
): Promise<NewsItemRecord | null> {
  return prisma.mediaItem.findUnique({
    where: { id },
    select: MEDIA_SELECT,
  });
}

export async function mediaItemExists(id: string): Promise<boolean> {
  const row = await prisma.mediaItem.findUnique({
    where: { id },
    select: { id: true },
  });
  return row !== null;
}

export async function createMediaItem(data: {
  id: string;
  title: string;
  location: string;
  description: string;
  image: string;
}): Promise<NewsItemRecord> {
  const created = await prisma.mediaItem.create({
    data,
    select: MEDIA_SELECT,
  });
  revalidateTag("media", "max");
  return created;
}

export async function updateMediaItem(
  id: string,
  patch: Partial<{
    title: string;
    location: string;
    description: string;
    image: string;
  }>,
): Promise<NewsItemRecord | null> {
  const data = {
    ...(patch.title !== undefined && { title: patch.title }),
    ...(patch.location !== undefined && { location: patch.location }),
    ...(patch.description !== undefined && { description: patch.description }),
    ...(patch.image !== undefined && { image: patch.image }),
  };

  if (Object.keys(data).length === 0) return getMediaItemById(id);

  try {
    const updated = await prisma.mediaItem.update({
      where: { id },
      data,
      select: MEDIA_SELECT,
    });
    revalidateTag("media", "max");
    return updated;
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

export async function deleteMediaItem(id: string): Promise<boolean> {
  const result = await prisma.mediaItem.deleteMany({ where: { id } });
  if (result.count > 0) {
    revalidateTag("media", "max");
    return true;
  }
  return false;
}