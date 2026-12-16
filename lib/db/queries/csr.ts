import "server-only";

import { unstable_cache, revalidateTag } from "next/cache";
import { Prisma } from "@prisma/client";
import prisma from "@/lib/db";
import type { CSRInitiative, CSRInitiativeRecord } from "@/data/csr";

export type { CSRInitiative, CSRInitiativeRecord };

const CSR_SELECT = {
  id: true,
  title: true,
  description: true,
  image: true,
  imageAlt: true,
} satisfies Prisma.CsrInitiativeSelect;

export const getCsrInitiatives = unstable_cache(
  async (): Promise<CSRInitiativeRecord[]> => {
    return prisma.csrInitiative.findMany({
      select: CSR_SELECT,
      orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    });
  },
  ["csr-initiatives"],
  { tags: ["csr"], revalidate: 3600 },
);

export async function getCsrInitiativesCount(): Promise<number> {
  return prisma.csrInitiative.count();
}

export async function getCsrInitiativeById(
  id: string,
): Promise<CSRInitiativeRecord | null> {
  return prisma.csrInitiative.findUnique({
    where: { id },
    select: CSR_SELECT,
  });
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
  const created = await prisma.csrInitiative.create({
    data,
    select: CSR_SELECT,
  });
  revalidateTag("csr", "max");
  return created;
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

  try {
    const updated = await prisma.csrInitiative.update({
      where: { id },
      data,
      select: CSR_SELECT,
    });
    revalidateTag("csr", "max");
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

export async function deleteCsrInitiative(id: string): Promise<boolean> {
  const result = await prisma.csrInitiative.deleteMany({ where: { id } });
  if (result.count > 0) {
    revalidateTag("csr", "max");
    return true;
  }
  return false;
}