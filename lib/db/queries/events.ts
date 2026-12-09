import "server-only";

import prisma from "@/lib/db";
import type { EventItem, EventRecord } from "@/data/events";

export type { EventItem, EventRecord };

type EventRow = {
  id: string;
  title: string;
  category: string;
  date: string;
  location: string;
  venue: string;
  stand: string | null;
  description: string;
  image: string;
  imageAlt: string;
  url: string | null;
  displayOrder: number;
};

function toEventRecord(row: EventRow): EventRecord {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    date: row.date,
    location: row.location,
    venue: row.venue,
    ...(row.stand ? { stand: row.stand } : {}),
    description: row.description,
    image: row.image,
    imageAlt: row.imageAlt,
    ...(row.url ? { url: row.url } : {}),
    displayOrder: row.displayOrder,
  };
}

export async function getEvents(): Promise<EventRecord[]> {
  const rows = await prisma.event.findMany({
    orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
  });
  return rows.map(toEventRecord);
}

export async function getEventsCount(): Promise<number> {
  return prisma.event.count();
}

export async function getEventById(id: string): Promise<EventRecord | null> {
  const row = await prisma.event.findUnique({ where: { id } });
  return row ? toEventRecord(row) : null;
}

export async function eventExists(id: string): Promise<boolean> {
  const row = await prisma.event.findUnique({
    where: { id },
    select: { id: true },
  });
  return row !== null;
}

export async function createEvent(data: {
  id: string;
  title: string;
  category: string;
  date: string;
  location: string;
  venue: string;
  stand?: string | null;
  description: string;
  image: string;
  imageAlt: string;
  url?: string | null;
  displayOrder?: number;
}): Promise<EventRecord> {
  const row = await prisma.event.create({
    data: {
      id: data.id,
      title: data.title,
      category: data.category,
      date: data.date,
      location: data.location,
      venue: data.venue,
      stand: data.stand || null,
      description: data.description,
      image: data.image,
      imageAlt: data.imageAlt,
      url: data.url || null,
      displayOrder: data.displayOrder ?? 0,
    },
  });
  return toEventRecord(row);
}

export async function updateEvent(
  id: string,
  patch: Partial<{
    title: string;
    category: string;
    date: string;
    location: string;
    venue: string;
    stand: string | null;
    description: string;
    image: string;
    imageAlt: string;
    url: string | null;
    displayOrder: number;
  }>,
): Promise<EventRecord | null> {
  const data = {
    ...(patch.title !== undefined && { title: patch.title }),
    ...(patch.category !== undefined && { category: patch.category }),
    ...(patch.date !== undefined && { date: patch.date }),
    ...(patch.location !== undefined && { location: patch.location }),
    ...(patch.venue !== undefined && { venue: patch.venue }),
    ...("stand" in patch && { stand: patch.stand || null }),
    ...(patch.description !== undefined && { description: patch.description }),
    ...(patch.image !== undefined && { image: patch.image }),
    ...(patch.imageAlt !== undefined && { imageAlt: patch.imageAlt }),
    ...("url" in patch && { url: patch.url || null }),
    ...(patch.displayOrder !== undefined && {
      displayOrder: patch.displayOrder,
    }),
  };

  if (Object.keys(data).length === 0) return getEventById(id);

  const result = await prisma.event.updateMany({ where: { id }, data });
  if (result.count === 0) return null;
  return getEventById(id);
}

export async function deleteEvent(id: string): Promise<boolean> {
  const result = await prisma.event.deleteMany({ where: { id } });
  return result.count > 0;
}
