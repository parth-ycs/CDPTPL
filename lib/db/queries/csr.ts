import "server-only";

import prisma from "@/lib/db";
import type { CSRInitiative, CSRInitiativeRecord } from "@/data/csr";

export type { CSRInitiative, CSRInitiativeRecord };

type CsrRow = {
  id: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  createdAt: Date;
};

function toCsrRecord(row: CsrRow): CSRInitiativeRecord {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    image: row.image,
    imageAlt: row.imageAlt,
  };
}

export async function getCsrInitiatives(): Promise<CSRInitiativeRecord[]> {
  const rows = await prisma.csrInitiative.findMany({
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });
  return rows.map(toCsrRecord);
}

export async function getCsrInitiativesCount(): Promise<number> {
  return prisma.csrInitiative.count();
}

export async function getCsrInitiativeById(
  id: string,
): Promise<CSRInitiativeRecord | null> {
  const row = await prisma.csrInitiative.findUnique({ where: { id } });
  return row ? toCsrRecord(row) : null;
}

export async function csrInitiativeExists(id: string): Promise<boolean> {
  const row = await prisma.csrInitiative.findUnique({
    where: { id },
    select: { id: true },
  });
  return row !== null;
}

export async function createCsrInitiative(data: {
  id: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
}): Promise<CSRInitiativeRecord> {
  const row = await prisma.csrInitiative.create({
    data: {
      id: data.id,
      title: data.title,
      description: data.description,
      image: data.image,
      imageAlt: data.imageAlt,
    },
  });
  return toCsrRecord(row);
}

export async function updateCsrInitiative(
  id: string,
  patch: Partial<{
    title: string;
    description: string;
    image: string;
    imageAlt: string;
  }>,
): Promise<CSRInitiativeRecord | null> {
  const data = {
    ...(patch.title !== undefined && { title: patch.title }),
    ...(patch.description !== undefined && { description: patch.description }),
    ...(patch.image !== undefined && { image: patch.image }),
    ...(patch.imageAlt !== undefined && { imageAlt: patch.imageAlt }),
  };

  if (Object.keys(data).length === 0) return getCsrInitiativeById(id);

  const result = await prisma.csrInitiative.updateMany({ where: { id }, data });
  if (result.count === 0) return null;
  return getCsrInitiativeById(id);
}

export async function deleteCsrInitiative(id: string): Promise<boolean> {
  const result = await prisma.csrInitiative.deleteMany({ where: { id } });
  return result.count > 0;
}