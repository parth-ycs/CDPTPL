import "server-only";

import prisma from "@/lib/db";
import type { NewsItem, NewsItemRecord } from "@/data/media";

export type { NewsItem, NewsItemRecord };

type MediaRow = {
  id: string;
  title: string;
  location: string;
  description: string;
  image: string;
  createdAt: Date;
};

function toNewsRecord(row: MediaRow): NewsItemRecord {
  return {
    id: row.id,
    title: row.title,
    location: row.location,
    description: row.description,
    image: row.image,
  };
}

export async function getMediaItems(): Promise<NewsItemRecord[]> {
  const rows = await prisma.mediaItem.findMany({
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
  });
  return rows.map(toNewsRecord);
}

export async function getMediaItemsCount(): Promise<number> {
  return prisma.mediaItem.count();
}

export async function getMediaItemById(
  id: string,
): Promise<NewsItemRecord | null> {
  const row = await prisma.mediaItem.findUnique({ where: { id } });
  return row ? toNewsRecord(row) : null;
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
  const row = await prisma.mediaItem.create({
    data: {
      id: data.id,
      title: data.title,
      location: data.location,
      description: data.description,
      image: data.image,
    },
  });
  return toNewsRecord(row);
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

  const result = await prisma.mediaItem.updateMany({ where: { id }, data });
  if (result.count === 0) return null;
  return getMediaItemById(id);
}

export async function deleteMediaItem(id: string): Promise<boolean> {
  const result = await prisma.mediaItem.deleteMany({ where: { id } });
  return result.count > 0;
}