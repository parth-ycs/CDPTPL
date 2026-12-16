import "server-only";

import { unstable_cache, revalidateTag } from "next/cache";
import { Prisma } from "@prisma/client";
import prisma from "@/lib/db";
import type { PatentItem, PatentRecord } from "@/data/patents";

export type { PatentItem, PatentRecord };

type PatentRow = {
  id: string;
  title: string;
  referenceLabel: string;
  applicationNumber: string;
  date: string | null;
  image: string;
  imageAlt: string;
  displayOrder: number;
};

function toPatentRecord(row: PatentRow): PatentRecord {
  return {
    id: row.id,
    title: row.title,
    referenceLabel: row.referenceLabel,
    applicationNumber: row.applicationNumber,
    date: row.date,
    image: row.image,
    imageAlt: row.imageAlt,
    displayOrder: row.displayOrder,
  };
}

function normalizeDate(date: string | null | undefined): string | null {
  return date && date.trim().length > 0 ? date.trim() : null;
}

export const getPatents = unstable_cache(
  async (): Promise<PatentRecord[]> => {
    const rows = await prisma.patent.findMany({
      orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
    });
    return rows.map(toPatentRecord);
  },
  ["patents-list"],
  { tags: ["patents"], revalidate: 3600 },
);

export async function getPatentsCount(): Promise<number> {
  return prisma.patent.count();
}

export async function getPatentById(id: string): Promise<PatentRecord | null> {
  const row = await prisma.patent.findUnique({ where: { id } });
  return row ? toPatentRecord(row) : null;
}

export async function patentExists(id: string): Promise<boolean> {
  const row = await prisma.patent.findUnique({
    where: { id },
    select: { id: true },
  });
  return row !== null;
}

export async function createPatent(data: {
  id: string;
  title: string;
  referenceLabel: string;
  applicationNumber: string;
  date?: string | null;
  image: string;
  imageAlt: string;
  displayOrder?: number;
}): Promise<PatentRecord> {
  const row = await prisma.patent.create({
    data: {
      id: data.id,
      title: data.title,
      referenceLabel: data.referenceLabel,
      applicationNumber: data.applicationNumber,
      date: normalizeDate(data.date),
      image: data.image,
      imageAlt: data.imageAlt,
      displayOrder: data.displayOrder ?? 0,
    },
  });
  revalidateTag("patents", "max");
  return toPatentRecord(row);
}

export async function updatePatent(
  id: string,
  patch: Partial<{
    title: string;
    referenceLabel: string;
    applicationNumber: string;
    date: string | null;
    image: string;
    imageAlt: string;
    displayOrder: number;
  }>,
): Promise<PatentRecord | null> {
  const data = {
    ...(patch.title !== undefined && { title: patch.title }),
    ...(patch.referenceLabel !== undefined && {
      referenceLabel: patch.referenceLabel,
    }),
    ...(patch.applicationNumber !== undefined && {
      applicationNumber: patch.applicationNumber,
    }),
    ...("date" in patch && { date: normalizeDate(patch.date) }),
    ...(patch.image !== undefined && { image: patch.image }),
    ...(patch.imageAlt !== undefined && { imageAlt: patch.imageAlt }),
    ...(patch.displayOrder !== undefined && {
      displayOrder: patch.displayOrder,
    }),
  };

  if (Object.keys(data).length === 0) return getPatentById(id);

  try {
    const updated = await prisma.patent.update({ where: { id }, data });
    revalidateTag("patents", "max");
    return toPatentRecord(updated);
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

export async function deletePatent(id: string): Promise<boolean> {
  const result = await prisma.patent.deleteMany({ where: { id } });
  if (result.count > 0) {
    revalidateTag("patents", "max");
    return true;
  }
  return false;
}