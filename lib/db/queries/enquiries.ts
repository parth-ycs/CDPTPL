import "server-only";

import { Prisma } from "@prisma/client";
import prisma from "@/lib/db";
import type {
  CreateEnquiryInput,
  EnquiryStatus,
  UpdateEnquiryInput,
} from "@/lib/validation/enquiries";

export type ContactEnquiryRecord = {
  id: string;
  name: string;
  designation: string;
  countryCode: string;
  mobile: string;
  email: string;
  company: string;
  companyAddress: string;
  technologies: string[];
  products: string[];
  message: string;
  status: EnquiryStatus;
  adminNotes: string;
  createdAt: string;
};

type EnquiryRow = {
  id: string;
  name: string;
  designation: string;
  countryCode: string;
  mobile: string;
  email: string;
  company: string;
  companyAddress: string;
  technologies: string;
  products: string;
  message: string;
  status: string;
  adminNotes: string;
  createdAt: Date;
};

function parseStringArray(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === "string")
      : [];
  } catch {
    return [];
  }
}

function toRecord(row: EnquiryRow): ContactEnquiryRecord {
  return {
    id: row.id,
    name: row.name,
    designation: row.designation,
    countryCode: row.countryCode,
    mobile: row.mobile,
    email: row.email,
    company: row.company,
    companyAddress: row.companyAddress,
    technologies: parseStringArray(row.technologies),
    products: parseStringArray(row.products),
    message: row.message,
    status: row.status as EnquiryStatus,
    adminNotes: row.adminNotes,
    createdAt: row.createdAt.toISOString(),
  };
}

export async function getEnquiries(): Promise<ContactEnquiryRecord[]> {
  const rows = await prisma.contactEnquiry.findMany({
    orderBy: [{ createdAt: "desc" }],
  });
  return rows.map(toRecord);
}

export async function getNewEnquiriesCount(): Promise<number> {
  return prisma.contactEnquiry.count({ where: { status: "new" } });
}

export async function createEnquiry(
  input: Omit<CreateEnquiryInput, "recaptchaToken">,
): Promise<ContactEnquiryRecord> {
  const row = await prisma.contactEnquiry.create({
    data: {
      name: input.name,
      designation: input.designation ?? "",
      countryCode: input.countryCode,
      mobile: input.mobile,
      email: input.email,
      company: input.company,
      companyAddress: input.companyAddress ?? "",
      technologies: JSON.stringify(input.technologies ?? []),
      products: JSON.stringify(input.products ?? []),
      message: input.message ?? "",
      status: "new",
    },
  });
  return toRecord(row);
}

export async function updateEnquiry(
  id: string,
  patch: UpdateEnquiryInput,
): Promise<ContactEnquiryRecord | null> {
  const data = {
    ...(patch.status !== undefined && { status: patch.status }),
    ...(patch.adminNotes !== undefined && { adminNotes: patch.adminNotes }),
  };

  if (Object.keys(data).length === 0) {
    const row = await prisma.contactEnquiry.findUnique({ where: { id } });
    return row ? toRecord(row) : null;
  }

  try {
    const updated = await prisma.contactEnquiry.update({
      where: { id },
      data,
    });
    return toRecord(updated);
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

export async function deleteEnquiry(id: string): Promise<boolean> {
  const result = await prisma.contactEnquiry.deleteMany({ where: { id } });
  return result.count > 0;
}