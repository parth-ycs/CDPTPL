import "server-only";

import type {
  Sbu,
  SbuNavigationGroup,
  Solution,
} from "@prisma/client";
import prisma from "@/lib/db";
import {
  sbuHref,
  type NavigationGroup,
  type SBU,
  type SBUGroupRecord,
  type SBUListItem,
  type SolutionChild,
  type SolutionConfig,
  type SolutionRecord,
} from "@/data/sbus";
import type { ServiceSection } from "@/components/solutions/types";

export type {
  SBU,
  NavigationGroup,
  SolutionChild,
  SolutionConfig,
  SBUListItem,
  SolutionRecord,
  SBUGroupRecord,
};

function parseJsonArray<T>(raw: string | null): T[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function toGroup(row: SbuNavigationGroup): SBUGroupRecord {
  return {
    slug: row.slug,
    sbuSlug: row.sbuSlug,
    title: row.title,
    eyebrow: row.eyebrow,
    tagline: row.tagline,
    description: row.description,
    overview: row.overview,
    image: row.image,
    displayOrder: row.displayOrder,
  };
}

function toSolutionRecord(row: Solution): SolutionRecord {
  return {
    id: row.id,
    sbuSlug: row.sbuSlug,
    slug: row.slug,
    ...(row.groupSlug ? { groupSlug: row.groupSlug } : {}),
    displayOrder: row.displayOrder,
    hero: {
      name: row.heroName,
      tagline: row.heroTagline,
      description: row.heroDescription,
      ...(row.heroImage ? { image: row.heroImage } : {}),
      ...(row.heroImageAlt ? { imageAlt: row.heroImageAlt } : {}),
    },
    sections: parseJsonArray<ServiceSection>(row.sections),
  };
}

function hydrateSbu(
  row: Sbu,
  groups: SbuNavigationGroup[],
  solutions: Solution[],
): SBU {
  const sbuGroups: NavigationGroup[] = groups.map((g) => ({
    slug: g.slug,
    title: g.title,
    eyebrow: g.eyebrow,
    tagline: g.tagline,
    description: g.description,
    overview: g.overview,
    image: g.image,
  }));

  const children: SolutionChild[] = solutions.map((s) => ({
    slug: s.slug,
    ...(s.groupSlug ? { groupSlug: s.groupSlug } : {}),
    hero: {
      name: s.heroName,
      tagline: s.heroTagline,
      description: s.heroDescription,
      ...(s.heroImage ? { image: s.heroImage } : {}),
      ...(s.heroImageAlt ? { imageAlt: s.heroImageAlt } : {}),
    },
    sections: parseJsonArray<ServiceSection>(s.sections),
  }));

  return {
    name: row.name,
    slug: row.slug,
    offerings: row.offerings,
    number: row.number,
    eyebrow: row.eyebrow,
    image: row.image,
    imageAlt: row.imageAlt,
    capabilities: parseJsonArray<string>(row.capabilities),
    href: sbuHref({ slug: row.slug }),
    ...(sbuGroups.length > 0 ? { navigationGroups: sbuGroups } : {}),
    children,
  };
}

// =============================================
// SBUs
// =============================================

export async function getSBUs(): Promise<SBU[]> {
  const [sbuRows, groupRows, solutionRows] = await Promise.all([
    prisma.sbu.findMany({
      orderBy: [{ displayOrder: "asc" }, { slug: "asc" }],
    }),
    prisma.sbuNavigationGroup.findMany({
      orderBy: [{ displayOrder: "asc" }, { slug: "asc" }],
    }),
    prisma.solution.findMany({
      orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
    }),
  ]);

  return sbuRows.map((sbu) =>
    hydrateSbu(
      sbu,
      groupRows.filter((g) => g.sbuSlug === sbu.slug),
      solutionRows.filter((s) => s.sbuSlug === sbu.slug),
    ),
  );
}

export async function getSBUListItems(): Promise<SBUListItem[]> {
  const sbus = await getSBUs();
  return sbus.map((sbu) => ({
    number: sbu.number,
    title: sbu.name,
    slug: sbu.slug,
    href: sbu.href,
    eyebrow: sbu.eyebrow,
    description: sbu.offerings,
    image: sbu.image,
    imageAlt: sbu.imageAlt,
    capabilities: sbu.capabilities,
  }));
}

export async function getSBU(slug: string): Promise<SBU | null> {
  const sbuRow = await prisma.sbu.findUnique({
    where: { slug },
    include: {
      navigationGroups: {
        orderBy: [{ displayOrder: "asc" }, { slug: "asc" }],
      },
      solutions: {
        orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
      },
    },
  });
  if (!sbuRow) return null;

  const { navigationGroups, solutions, ...sbu } = sbuRow;
  return hydrateSbu(sbu, navigationGroups, solutions);
}

export async function updateSBU(
  slug: string,
  patch: Partial<{
    number: string;
    name: string;
    eyebrow: string;
    offerings: string;
    image: string;
    imageAlt: string;
    capabilities: string[];
    displayOrder: number;
  }>,
): Promise<SBU | null> {
  const data = {
    ...(patch.number !== undefined && { number: patch.number }),
    ...(patch.name !== undefined && { name: patch.name }),
    ...(patch.eyebrow !== undefined && { eyebrow: patch.eyebrow }),
    ...(patch.offerings !== undefined && { offerings: patch.offerings }),
    ...(patch.image !== undefined && { image: patch.image }),
    ...(patch.imageAlt !== undefined && { imageAlt: patch.imageAlt }),
    ...(patch.capabilities !== undefined && {
      capabilities: JSON.stringify(patch.capabilities),
    }),
    ...(patch.displayOrder !== undefined && {
      displayOrder: patch.displayOrder,
    }),
  };

  if (Object.keys(data).length === 0) return getSBU(slug);

  const result = await prisma.sbu.updateMany({ where: { slug }, data });
  if (result.count === 0) return null;
  return getSBU(slug);
}

// =============================================
// NAVIGATION GROUPS
// =============================================

export async function getAllSBUGroups(): Promise<SBUGroupRecord[]> {
  const rows = await prisma.sbuNavigationGroup.findMany({
    orderBy: [{ displayOrder: "asc" }, { slug: "asc" }],
  });
  return rows.map(toGroup);
}

export async function getSBUGroupBySlug(
  slug: string,
): Promise<SBUGroupRecord | null> {
  const row = await prisma.sbuNavigationGroup.findUnique({ where: { slug } });
  return row ? toGroup(row) : null;
}

export async function getSBUGroup(groupSlug: string): Promise<{
  sbu: SBU;
  group: NavigationGroup;
  children: SolutionChild[];
} | null> {
  const groupRow = await prisma.sbuNavigationGroup.findUnique({
    where: { slug: groupSlug },
  });

  if (!groupRow) return null;

  const sbu = await getSBU(groupRow.sbuSlug);
  if (!sbu) return null;

  const group: NavigationGroup = {
    slug: groupRow.slug,
    title: groupRow.title,
    eyebrow: groupRow.eyebrow,
    tagline: groupRow.tagline,
    description: groupRow.description,
    overview: groupRow.overview,
    image: groupRow.image,
  };

  return {
    sbu,
    group,
    children: sbu.children.filter((c) => c.groupSlug === groupSlug),
  };
}

export async function sbuGroupExists(slug: string): Promise<boolean> {
  const row = await prisma.sbuNavigationGroup.findUnique({
    where: { slug },
    select: { slug: true },
  });
  return row !== null;
}

export async function createSBUGroup(
  data: SBUGroupRecord,
): Promise<SBUGroupRecord> {
  const row = await prisma.sbuNavigationGroup.create({
    data: {
      slug: data.slug,
      sbuSlug: data.sbuSlug,
      title: data.title,
      eyebrow: data.eyebrow,
      tagline: data.tagline,
      description: data.description,
      overview: data.overview,
      image: data.image,
      displayOrder: data.displayOrder ?? 0,
    },
  });
  return toGroup(row);
}

export async function updateSBUGroup(
  slug: string,
  patch: Partial<Omit<SBUGroupRecord, "slug">>,
): Promise<SBUGroupRecord | null> {
  const data = {
    ...(patch.sbuSlug !== undefined && { sbuSlug: patch.sbuSlug }),
    ...(patch.title !== undefined && { title: patch.title }),
    ...(patch.eyebrow !== undefined && { eyebrow: patch.eyebrow }),
    ...(patch.tagline !== undefined && { tagline: patch.tagline }),
    ...(patch.description !== undefined && { description: patch.description }),
    ...(patch.overview !== undefined && { overview: patch.overview }),
    ...(patch.image !== undefined && { image: patch.image }),
    ...(patch.displayOrder !== undefined && {
      displayOrder: patch.displayOrder,
    }),
  };

  if (Object.keys(data).length === 0) return getSBUGroupBySlug(slug);

  const result = await prisma.sbuNavigationGroup.updateMany({
    where: { slug },
    data,
  });
  if (result.count === 0) return null;
  return getSBUGroupBySlug(slug);
}

export async function deleteSBUGroup(slug: string): Promise<boolean> {
  const result = await prisma.sbuNavigationGroup.deleteMany({
    where: { slug },
  });
  return result.count > 0;
}

// =============================================
// SOLUTIONS
// =============================================

export async function getAllSolutions(): Promise<SolutionRecord[]> {
  const rows = await prisma.solution.findMany({
    orderBy: [{ sbuSlug: "asc" }, { displayOrder: "asc" }, { id: "asc" }],
  });
  return rows.map(toSolutionRecord);
}

export async function getSolutionsCount(): Promise<number> {
  return prisma.solution.count();
}

export async function getSolutionById(
  id: string,
): Promise<SolutionRecord | null> {
  const row = await prisma.solution.findUnique({ where: { id } });
  return row ? toSolutionRecord(row) : null;
}

export async function getSolution(
  sbuSlug: string,
  solutionSlug: string,
): Promise<SolutionConfig | null> {
  const row = await prisma.solution.findUnique({
    where: { sbuSlug_slug: { sbuSlug, slug: solutionSlug } },
  });

  if (!row) return null;
  const parsed = toSolutionRecord(row);

  return {
    slug: parsed.slug,
    hero: parsed.hero,
    sections: parsed.sections,
  };
}

export async function solutionExists(
  sbuSlug: string,
  slug: string,
): Promise<boolean> {
  const row = await prisma.solution.findUnique({
    where: { sbuSlug_slug: { sbuSlug, slug } },
    select: { id: true },
  });
  return row !== null;
}

export async function createSolution(data: {
  sbuSlug: string;
  groupSlug?: string;
  slug: string;
  hero: SolutionChild["hero"];
  sections: ServiceSection[];
  displayOrder?: number;
}): Promise<SolutionRecord> {
  const id = `${data.sbuSlug}--${data.slug}`;

  const row = await prisma.solution.create({
    data: {
      id,
      sbuSlug: data.sbuSlug,
      groupSlug: data.groupSlug || null,
      slug: data.slug,
      heroName: data.hero.name,
      heroTagline: data.hero.tagline,
      heroDescription: data.hero.description,
      heroImage: data.hero.image || null,
      heroImageAlt: data.hero.imageAlt || null,
      sections: JSON.stringify(data.sections ?? []),
      displayOrder: data.displayOrder ?? 0,
    },
  });
  return toSolutionRecord(row);
}

export async function updateSolution(
  id: string,
  patch: Partial<{
    sbuSlug: string;
    groupSlug: string | null;
    slug: string;
    hero: SolutionChild["hero"];
    sections: ServiceSection[];
    displayOrder: number;
  }>,
): Promise<SolutionRecord | null> {
  const current = await getSolutionById(id);
  if (!current) return null;

  const nextSbu = patch.sbuSlug ?? current.sbuSlug;
  const nextSlug = patch.slug ?? current.slug;
  const nextId = `${nextSbu}--${nextSlug}`;

  const result = await prisma.solution.updateMany({
    where: { id },
    data: {
      id: nextId,
      ...(patch.sbuSlug !== undefined && { sbuSlug: patch.sbuSlug }),
      ...("groupSlug" in patch && { groupSlug: patch.groupSlug || null }),
      ...(patch.slug !== undefined && { slug: patch.slug }),
      ...(patch.hero !== undefined && {
        heroName: patch.hero.name,
        heroTagline: patch.hero.tagline,
        heroDescription: patch.hero.description,
        heroImage: patch.hero.image || null,
        heroImageAlt: patch.hero.imageAlt || null,
      }),
      ...(patch.sections !== undefined && {
        sections: JSON.stringify(patch.sections),
      }),
      ...(patch.displayOrder !== undefined && {
        displayOrder: patch.displayOrder,
      }),
    },
  });

  if (result.count === 0) return null;
  return getSolutionById(nextId);
}

export async function deleteSolution(id: string): Promise<boolean> {
  const result = await prisma.solution.deleteMany({ where: { id } });
  return result.count > 0;
}
