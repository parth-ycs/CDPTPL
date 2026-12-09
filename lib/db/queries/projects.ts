import "server-only";

import type { Prisma, Project } from "@prisma/client";
import prisma from "@/lib/db";
import {
  INNOVATION_SHOWCASE_CATEGORY,
  type ProjectData,
} from "@/data/projects/projects";

export type ProjectRecord = ProjectData & {
  countryId: string | null;
  city: string | null;
  longitude: number | null;
  latitude: number | null;
  globalIndustry: string | null;
  globalStatus: "completed" | "ongoing";
  showOnGlobal: boolean;
};

function parseStringArray(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((v): v is string => typeof v === "string")
      : [];
  } catch {
    return [];
  }
}

// Projects have no display-order column; `id` is the stable ordering key.
const PROJECT_ORDER: Prisma.ProjectOrderByWithRelationInput[] = [{ id: "asc" }];

function rowToProject(row: Project): ProjectRecord {
  const hasDetails = Boolean(
    row.location ||
      row.plant ||
      row.capacity ||
      row.yearOfAward ||
      row.yearOfCompletion ||
      row.contractValue ||
      row.executionScope,
  );
  const hasProblem = Boolean(row.problemHeading && row.problemDescription);
  const hasResult = Boolean(row.resultHeading && row.resultDescription);

  return {
    id: row.id,
    category: row.category,
    ...(hasDetails
      ? {
          details: {
            ...(row.location ? { location: row.location } : {}),
            ...(row.plant ? { plant: row.plant } : {}),
            ...(row.capacity ? { capacity: row.capacity } : {}),
            ...(row.yearOfAward ? { yearOfAward: row.yearOfAward } : {}),
            ...(row.yearOfCompletion
              ? { yearOfCompletion: row.yearOfCompletion }
              : {}),
            ...(row.contractValue ? { contractValue: row.contractValue } : {}),
            ...(row.executionScope
              ? { executionScope: row.executionScope }
              : {}),
          },
        }
      : {}),

    hero: {
      eyebrow: row.heroEyebrow,
      heading: row.heroHeading,
      description: row.heroDescription,
      image: row.heroImage,
      imageAlt: row.heroImageAlt,
    },

    overview: {
      heading: {
        before: row.overviewHeadingBefore,
        ...(row.overviewHeadingHighlight
          ? { highlight: row.overviewHeadingHighlight }
          : {}),
        after: row.overviewHeadingAfter,
      },
      description: row.overviewDescription,
      ...(row.overviewImage ? { image: row.overviewImage } : {}),
      ...(row.overviewImageAlt ? { imageAlt: row.overviewImageAlt } : {}),
    },

    ...(hasProblem
      ? {
          problem: {
            heading: row.problemHeading!,
            description: row.problemDescription!,
            ...(row.problemImage ? { image: row.problemImage } : {}),
            ...(row.problemImageAlt ? { imageAlt: row.problemImageAlt } : {}),
          },
        }
      : {}),

    solution: {
      heading: row.solutionHeading,
      description: row.solutionDescription,
      ...(row.solutionImage ? { image: row.solutionImage } : {}),
      ...(row.solutionImageAlt ? { imageAlt: row.solutionImageAlt } : {}),
      points: parseStringArray(row.solutionPoints),
    },

    ...(hasResult
      ? {
          result: {
            heading: row.resultHeading!,
            description: row.resultDescription!,
            points: parseStringArray(row.resultPoints),
          },
        }
      : {}),

    countryId: row.countryId ?? null,
    city: row.city ?? null,
    longitude: row.longitude ?? null,
    latitude: row.latitude ?? null,
    globalIndustry: row.globalIndustry ?? null,
    globalStatus: row.globalStatus === "ongoing" ? "ongoing" : "completed",
    showOnGlobal: Boolean(row.showOnGlobal),
  };
}

export async function getProjects(): Promise<ProjectRecord[]> {
  const rows = await prisma.project.findMany({ orderBy: PROJECT_ORDER });
  return rows.map(rowToProject);
}

export async function getProjectsCount(): Promise<number> {
  return prisma.project.count();
}

export async function getProjectCategories(): Promise<string[]> {
  const rows = await prisma.project.findMany({
    where: { category: { not: "" } },
    select: { category: true },
    distinct: ["category"],
    orderBy: PROJECT_ORDER,
  });
  return rows.map((r) => r.category);
}

export async function getInnovationShowcaseProjects(): Promise<
  ProjectRecord[]
> {
  const rows = await prisma.project.findMany({
    where: { category: INNOVATION_SHOWCASE_CATEGORY },
    orderBy: PROJECT_ORDER,
  });
  return rows.map(rowToProject);
}

export async function getProjectById(id: string): Promise<ProjectRecord | null> {
  const row = await prisma.project.findUnique({ where: { id } });
  return row ? rowToProject(row) : null;
}

export async function getRelatedProjects(
  currentId: string,
  limit = 3,
): Promise<ProjectRecord[]> {
  const current = await getProjectById(currentId);

  if (current) {
    const sameCategory = await prisma.project.findMany({
      where: { id: { not: currentId }, category: current.category },
      orderBy: PROJECT_ORDER,
      take: limit,
    });

    if (sameCategory.length >= limit) {
      return sameCategory.map(rowToProject);
    }

    const remaining = limit - sameCategory.length;
    const otherProjects = await prisma.project.findMany({
      where: { id: { not: currentId }, category: { not: current.category } },
      orderBy: PROJECT_ORDER,
      take: remaining,
    });

    return [...sameCategory, ...otherProjects].map(rowToProject);
  }

  const rows = await prisma.project.findMany({
    where: { id: { not: currentId } },
    orderBy: PROJECT_ORDER,
    take: limit,
  });

  return rows.map(rowToProject);
}

export async function projectExists(id: string): Promise<boolean> {
  const row = await prisma.project.findUnique({
    where: { id },
    select: { id: true },
  });
  return row !== null;
}

/** Flattens a ProjectRecord into Prisma column values (everything except `id`). */
function toProjectColumns(
  data: ProjectRecord,
): Omit<Prisma.ProjectUncheckedCreateInput, "id"> {
  return {
    category: data.category,
    location: data.details?.location ?? null,
    plant: data.details?.plant ?? null,
    capacity: data.details?.capacity ?? null,
    yearOfAward: data.details?.yearOfAward ?? null,
    yearOfCompletion: data.details?.yearOfCompletion ?? null,
    contractValue: data.details?.contractValue ?? null,
    executionScope: data.details?.executionScope ?? null,

    heroEyebrow: data.hero.eyebrow,
    heroHeading: data.hero.heading,
    heroDescription: data.hero.description,
    heroImage: data.hero.image,
    heroImageAlt: data.hero.imageAlt,

    overviewHeadingBefore: data.overview.heading.before,
    overviewHeadingHighlight: data.overview.heading.highlight ?? null,
    overviewHeadingAfter: data.overview.heading.after,
    overviewDescription: data.overview.description,
    overviewImage: data.overview.image ?? null,
    overviewImageAlt: data.overview.imageAlt ?? null,

    problemHeading: data.problem?.heading ?? null,
    problemDescription: data.problem?.description ?? null,
    problemImage: data.problem?.image ?? null,
    problemImageAlt: data.problem?.imageAlt ?? null,

    solutionHeading: data.solution.heading,
    solutionDescription: data.solution.description,
    solutionImage: data.solution.image ?? null,
    solutionImageAlt: data.solution.imageAlt ?? null,
    solutionPoints: JSON.stringify(data.solution.points),

    resultHeading: data.result?.heading ?? null,
    resultDescription: data.result?.description ?? null,
    resultPoints: data.result ? JSON.stringify(data.result.points) : null,

    countryId: data.countryId || null,
    city: data.city || null,
    longitude: data.longitude ?? null,
    latitude: data.latitude ?? null,
    globalIndustry: data.globalIndustry || null,
    globalStatus: data.globalStatus || "completed",
    showOnGlobal: Boolean(data.showOnGlobal),
  };
}

export async function createProject(data: ProjectRecord): Promise<ProjectRecord> {
  const row = await prisma.project.create({
    data: { id: data.id, ...toProjectColumns(data) },
  });
  return rowToProject(row);
}

export async function updateProject(
  id: string,
  patch: Partial<Omit<ProjectRecord, "id">>,
): Promise<ProjectRecord | null> {
  const existing = await getProjectById(id);
  if (!existing) return null;

  const merged: ProjectRecord = {
    ...existing,
    ...patch,
    id: existing.id,
    details: patch.details
      ? { ...(existing.details ?? {}), ...patch.details }
      : existing.details,
    hero: patch.hero ? { ...existing.hero, ...patch.hero } : existing.hero,
    overview: patch.overview
      ? {
          ...existing.overview,
          ...patch.overview,
          heading: patch.overview.heading
            ? { ...existing.overview.heading, ...patch.overview.heading }
            : existing.overview.heading,
        }
      : existing.overview,
    problem:
      "problem" in patch
        ? patch.problem === undefined
          ? undefined
          : patch.problem
        : existing.problem,
    solution: patch.solution
      ? { ...existing.solution, ...patch.solution }
      : existing.solution,
    result:
      "result" in patch
        ? patch.result === undefined
          ? undefined
          : patch.result
        : existing.result,
  };

  const result = await prisma.project.updateMany({
    where: { id },
    data: toProjectColumns(merged),
  });
  if (result.count === 0) return null;

  return getProjectById(id);
}

export async function deleteProject(id: string): Promise<boolean> {
  const result = await prisma.project.deleteMany({ where: { id } });
  return result.count > 0;
}
