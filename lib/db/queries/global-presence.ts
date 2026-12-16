import "server-only";

import { unstable_cache, revalidateTag } from "next/cache";
import { Prisma } from "@prisma/client";
import prisma from "@/lib/db";
import type {
  GlobalFacility,
  GlobalLocation,
  GlobalOffice,
  GlobalProject,
} from "@/data/global-presence";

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

function revalidateGlobal() {
  revalidateTag("global-presence", "max");
  revalidateTag("contact", "max");
}

/* -------------------------------------------------------------------------- */
/* Countries                                                                  */
/* -------------------------------------------------------------------------- */

export type GlobalCountryRecord = {
  id: string;
  country: string;
  countryCode: string;
  isoNumeric: string;
  region: string;
  city: string;
  summary: string;
  capabilities: string[];
  longitude: number;
  latitude: number;
  displayOrder: number;
};

type CountryRow = {
  id: string;
  country: string;
  countryCode: string;
  isoNumeric: string;
  region: string;
  city: string;
  summary: string;
  capabilities: string;
  longitude: number;
  latitude: number;
  displayOrder: number;
};

function toCountryRecord(row: CountryRow): GlobalCountryRecord {
  return {
    id: row.id,
    country: row.country,
    countryCode: row.countryCode,
    isoNumeric: row.isoNumeric,
    region: row.region,
    city: row.city,
    summary: row.summary,
    capabilities: parseStringArray(row.capabilities),
    longitude: row.longitude,
    latitude: row.latitude,
    displayOrder: row.displayOrder,
  };
}

export const getCountries = unstable_cache(
  async (): Promise<GlobalCountryRecord[]> => {
    const rows = await prisma.globalCountry.findMany({
      orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
    });
    return rows.map(toCountryRecord);
  },
  ["global-countries"],
  { tags: ["global-presence"], revalidate: 3600 },
);

export async function getCountryById(
  id: string,
): Promise<GlobalCountryRecord | null> {
  const row = await prisma.globalCountry.findUnique({ where: { id } });
  return row ? toCountryRecord(row) : null;
}

export async function countryExists(id: string): Promise<boolean> {
  const row = await prisma.globalCountry.findUnique({
    where: { id },
    select: { id: true },
  });
  return row !== null;
}

export async function createCountry(
  data: GlobalCountryRecord,
): Promise<GlobalCountryRecord> {
  const row = await prisma.globalCountry.create({
    data: {
      id: data.id,
      country: data.country,
      countryCode: data.countryCode.toUpperCase(),
      isoNumeric: data.isoNumeric,
      region: data.region,
      city: data.city,
      summary: data.summary,
      capabilities: JSON.stringify(data.capabilities),
      longitude: data.longitude,
      latitude: data.latitude,
      displayOrder: data.displayOrder,
    },
  });
  revalidateGlobal();
  return toCountryRecord(row);
}

export async function updateCountry(
  id: string,
  patch: Partial<Omit<GlobalCountryRecord, "id">>,
): Promise<GlobalCountryRecord | null> {
  const data = {
    ...(patch.country !== undefined && { country: patch.country }),
    ...(patch.countryCode !== undefined && {
      countryCode: patch.countryCode.toUpperCase(),
    }),
    ...(patch.isoNumeric !== undefined && { isoNumeric: patch.isoNumeric }),
    ...(patch.region !== undefined && { region: patch.region }),
    ...(patch.city !== undefined && { city: patch.city }),
    ...(patch.summary !== undefined && { summary: patch.summary }),
    ...(patch.capabilities !== undefined && {
      capabilities: JSON.stringify(patch.capabilities),
    }),
    ...(patch.longitude !== undefined && { longitude: patch.longitude }),
    ...(patch.latitude !== undefined && { latitude: patch.latitude }),
    ...(patch.displayOrder !== undefined && {
      displayOrder: patch.displayOrder,
    }),
  };

  if (Object.keys(data).length === 0) return getCountryById(id);

  try {
    const updated = await prisma.globalCountry.update({
      where: { id },
      data,
    });
    revalidateGlobal();
    return toCountryRecord(updated);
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

export async function deleteCountry(
  id: string,
): Promise<{ ok: boolean; error?: string }> {
  const [officeCount, facilityCount] = await Promise.all([
    prisma.office.count({ where: { countryId: id } }),
    prisma.facility.count({ where: { countryId: id } }),
  ]);

  if (officeCount + facilityCount > 0) {
    return {
      ok: false,
      error:
        "Cannot delete country while offices or facilities are assigned to it.",
    };
  }

  const result = await prisma.globalCountry.deleteMany({ where: { id } });
  if (result.count > 0) revalidateGlobal();
  return { ok: result.count > 0 };
}

/* -------------------------------------------------------------------------- */
/* Offices                                                                    */
/* -------------------------------------------------------------------------- */

export type OfficeRecord = {
  id: string;
  countryId: string;
  countryName?: string;
  name: string;
  title: string;
  company: string;
  city: string;
  summary: string;
  capabilities: string[];
  longitude: number | null;
  latitude: number | null;
  addressLines: string[];
  phones: string[];
  email: string | null;
  note: string | null;
  mapUrl: string | null;
  showOnContact: boolean;
  showOnGlobal: boolean;
  displayOrder: number;
};

type OfficeRow = {
  id: string;
  countryId: string;
  name: string;
  title: string;
  company: string;
  city: string;
  summary: string;
  capabilities: string;
  longitude: number | null;
  latitude: number | null;
  addressLines: string;
  phones: string;
  email: string | null;
  note: string | null;
  mapUrl: string | null;
  showOnContact: boolean;
  showOnGlobal: boolean;
  displayOrder: number;
  country?: { country: string } | null;
};

const OFFICE_INCLUDE = { country: { select: { country: true } } } as const;

function toOfficeRecord(row: OfficeRow): OfficeRecord {
  return {
    id: row.id,
    countryId: row.countryId,
    ...(row.country?.country ? { countryName: row.country.country } : {}),
    name: row.name,
    title: row.title,
    company: row.company,
    city: row.city,
    summary: row.summary,
    capabilities: parseStringArray(row.capabilities),
    longitude: row.longitude,
    latitude: row.latitude,
    addressLines: parseStringArray(row.addressLines),
    phones: parseStringArray(row.phones),
    email: row.email,
    note: row.note,
    mapUrl: row.mapUrl,
    showOnContact: row.showOnContact,
    showOnGlobal: row.showOnGlobal,
    displayOrder: row.displayOrder,
  };
}

export const getOffices = unstable_cache(
  async (): Promise<OfficeRecord[]> => {
    const rows = await prisma.office.findMany({
      include: OFFICE_INCLUDE,
      orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
    });
    return rows.map(toOfficeRecord);
  },
  ["global-offices"],
  { tags: ["global-presence"], revalidate: 3600 },
);

export async function getOfficesCount(): Promise<number> {
  return prisma.office.count();
}

export async function getOfficeById(id: string): Promise<OfficeRecord | null> {
  const row = await prisma.office.findUnique({
    where: { id },
    include: OFFICE_INCLUDE,
  });
  return row ? toOfficeRecord(row) : null;
}

export async function officeExists(id: string): Promise<boolean> {
  const row = await prisma.office.findUnique({
    where: { id },
    select: { id: true },
  });
  return row !== null;
}

export async function createOffice(
  data: Omit<OfficeRecord, "countryName">,
): Promise<OfficeRecord> {
  const row = await prisma.office.create({
    data: {
      id: data.id,
      countryId: data.countryId,
      name: data.name,
      title: data.title,
      company: data.company,
      city: data.city,
      summary: data.summary,
      capabilities: JSON.stringify(data.capabilities),
      longitude: data.longitude,
      latitude: data.latitude,
      addressLines: JSON.stringify(data.addressLines),
      phones: JSON.stringify(data.phones),
      email: data.email || null,
      note: data.note || null,
      mapUrl: data.mapUrl || null,
      showOnContact: Boolean(data.showOnContact),
      showOnGlobal: Boolean(data.showOnGlobal),
      displayOrder: data.displayOrder,
    },
    include: OFFICE_INCLUDE,
  });

  revalidateGlobal();
  return toOfficeRecord(row);
}

export async function updateOffice(
  id: string,
  patch: Partial<Omit<OfficeRecord, "id" | "countryName">>,
): Promise<OfficeRecord | null> {
  const data = {
    ...(patch.countryId !== undefined && { countryId: patch.countryId }),
    ...(patch.name !== undefined && { name: patch.name }),
    ...(patch.title !== undefined && { title: patch.title }),
    ...(patch.company !== undefined && { company: patch.company }),
    ...(patch.city !== undefined && { city: patch.city }),
    ...(patch.summary !== undefined && { summary: patch.summary }),
    ...(patch.capabilities !== undefined && {
      capabilities: JSON.stringify(patch.capabilities),
    }),
    ...("longitude" in patch && { longitude: patch.longitude ?? null }),
    ...("latitude" in patch && { latitude: patch.latitude ?? null }),
    ...(patch.addressLines !== undefined && {
      addressLines: JSON.stringify(patch.addressLines),
    }),
    ...(patch.phones !== undefined && { phones: JSON.stringify(patch.phones) }),
    ...("email" in patch && { email: patch.email || null }),
    ...("note" in patch && { note: patch.note || null }),
    ...("mapUrl" in patch && { mapUrl: patch.mapUrl || null }),
    ...(patch.showOnContact !== undefined && {
      showOnContact: Boolean(patch.showOnContact),
    }),
    ...(patch.showOnGlobal !== undefined && {
      showOnGlobal: Boolean(patch.showOnGlobal),
    }),
    ...(patch.displayOrder !== undefined && {
      displayOrder: patch.displayOrder,
    }),
  };

  if (Object.keys(data).length === 0) return getOfficeById(id);

  try {
    const updated = await prisma.office.update({
      where: { id },
      data,
      include: OFFICE_INCLUDE,
    });
    revalidateGlobal();
    return toOfficeRecord(updated);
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

export async function deleteOffice(id: string): Promise<boolean> {
  const result = await prisma.office.deleteMany({ where: { id } });
  if (result.count > 0) {
    revalidateGlobal();
    return true;
  }
  return false;
}

/* -------------------------------------------------------------------------- */
/* Facilities                                                                 */
/* -------------------------------------------------------------------------- */

export type FacilityRecord = {
  id: string;
  countryId: string;
  countryName?: string;
  name: string;
  city: string;
  summary: string;
  capabilities: string[];
  longitude: number;
  latitude: number;
  displayOrder: number;
};

type FacilityRow = {
  id: string;
  countryId: string;
  name: string;
  city: string;
  summary: string;
  capabilities: string;
  longitude: number;
  latitude: number;
  displayOrder: number;
  country?: { country: string } | null;
};

const FACILITY_INCLUDE = { country: { select: { country: true } } } as const;

function toFacilityRecord(row: FacilityRow): FacilityRecord {
  return {
    id: row.id,
    countryId: row.countryId,
    ...(row.country?.country ? { countryName: row.country.country } : {}),
    name: row.name,
    city: row.city,
    summary: row.summary,
    capabilities: parseStringArray(row.capabilities),
    longitude: row.longitude,
    latitude: row.latitude,
    displayOrder: row.displayOrder,
  };
}

export const getFacilities = unstable_cache(
  async (): Promise<FacilityRecord[]> => {
    const rows = await prisma.facility.findMany({
      include: FACILITY_INCLUDE,
      orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
    });
    return rows.map(toFacilityRecord);
  },
  ["global-facilities"],
  { tags: ["global-presence"], revalidate: 3600 },
);

export async function getFacilitiesCount(): Promise<number> {
  return prisma.facility.count();
}

export async function getFacilityById(
  id: string,
): Promise<FacilityRecord | null> {
  const row = await prisma.facility.findUnique({
    where: { id },
    include: FACILITY_INCLUDE,
  });
  return row ? toFacilityRecord(row) : null;
}

export async function facilityExists(id: string): Promise<boolean> {
  const row = await prisma.facility.findUnique({
    where: { id },
    select: { id: true },
  });
  return row !== null;
}

export async function createFacility(
  data: Omit<FacilityRecord, "countryName">,
): Promise<FacilityRecord> {
  const row = await prisma.facility.create({
    data: {
      id: data.id,
      countryId: data.countryId,
      name: data.name,
      city: data.city,
      summary: data.summary,
      capabilities: JSON.stringify(data.capabilities),
      longitude: data.longitude,
      latitude: data.latitude,
      displayOrder: data.displayOrder,
    },
    include: FACILITY_INCLUDE,
  });

  revalidateGlobal();
  return toFacilityRecord(row);
}

export async function updateFacility(
  id: string,
  patch: Partial<Omit<FacilityRecord, "id" | "countryName">>,
): Promise<FacilityRecord | null> {
  const data = {
    ...(patch.countryId !== undefined && { countryId: patch.countryId }),
    ...(patch.name !== undefined && { name: patch.name }),
    ...(patch.city !== undefined && { city: patch.city }),
    ...(patch.summary !== undefined && { summary: patch.summary }),
    ...(patch.capabilities !== undefined && {
      capabilities: JSON.stringify(patch.capabilities),
    }),
    ...(patch.longitude !== undefined && { longitude: patch.longitude }),
    ...(patch.latitude !== undefined && { latitude: patch.latitude }),
    ...(patch.displayOrder !== undefined && {
      displayOrder: patch.displayOrder,
    }),
  };

  if (Object.keys(data).length === 0) return getFacilityById(id);

  try {
    const updated = await prisma.facility.update({
      where: { id },
      data,
      include: FACILITY_INCLUDE,
    });
    revalidateGlobal();
    return toFacilityRecord(updated);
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

export async function deleteFacility(id: string): Promise<boolean> {
  const result = await prisma.facility.deleteMany({ where: { id } });
  if (result.count > 0) {
    revalidateGlobal();
    return true;
  }
  return false;
}

/* -------------------------------------------------------------------------- */
/* Combined Global Presence Explorer Tree                                     */
/* -------------------------------------------------------------------------- */

export const getGlobalLocations = unstable_cache(
  async (): Promise<GlobalLocation[]> => {
    const [countries, allOffices, facilities, projectRows] = await Promise.all([
      prisma.globalCountry.findMany({
        orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
      }),
      prisma.office.findMany({
        where: {
          showOnGlobal: true,
          longitude: { not: null },
          latitude: { not: null },
        },
        orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
      }),
      prisma.facility.findMany({
        orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
      }),
      prisma.project.findMany({
        where: {
          showOnGlobal: true,
          countryId: { not: null },
          longitude: { not: null },
          latitude: { not: null },
        },
        select: {
          id: true,
          countryId: true,
          heroHeading: true,
          heroDescription: true,
          overviewDescription: true,
          category: true,
          city: true,
          location: true,
          longitude: true,
          latitude: true,
          globalIndustry: true,
          globalStatus: true,
        },
        orderBy: { id: "asc" },
      }),
    ]);

    return countries.map((c) => {
      const countryOffices: GlobalOffice[] = allOffices
        .filter((o) => o.countryId === c.id)
        .map((o) => ({
          id: o.id,
          type: "office",
          name: o.name,
          city: o.city,
          summary: o.summary,
          capabilities: parseStringArray(o.capabilities),
          coordinates: [o.longitude!, o.latitude!],
        }));

      const countryFacilities: GlobalFacility[] = facilities
        .filter((f) => f.countryId === c.id)
        .map((f) => ({
          id: f.id,
          type: "facility",
          name: f.name,
          city: f.city,
          summary: f.summary,
          capabilities: parseStringArray(f.capabilities),
          coordinates: [f.longitude, f.latitude],
        }));

      const countryProjects: GlobalProject[] = projectRows
        .filter((p) => p.countryId === c.id)
        .map((p) => ({
          id: p.id,
          type: "project",
          name: p.heroHeading,
          city: p.city || p.location || c.country,
          summary: p.heroDescription || p.overviewDescription,
          industry: p.globalIndustry || p.category,
          status: p.globalStatus === "ongoing" ? "ongoing" : "completed",
          coordinates: [p.longitude!, p.latitude!],
          href: `/projects/${encodeURIComponent(p.id)}`,
        }));

      return {
        id: c.id,
        country: c.country,
        countryCode: c.countryCode,
        isoNumeric: c.isoNumeric,
        region: c.region,
        city: c.city,
        summary: c.summary,
        capabilities: parseStringArray(c.capabilities),
        coordinates: [c.longitude, c.latitude],
        offices: countryOffices,
        facilities: countryFacilities,
        projects: countryProjects,
      };
    });
  },
  ["global-locations-tree"],
  { tags: ["global-presence", "projects"], revalidate: 3600 },
);