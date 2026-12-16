import "server-only";

import { unstable_cache, revalidateTag } from "next/cache";
import prisma from "@/lib/db";
import type { ContactOffice, ContactSettingsData } from "@/data/contact";

export type { ContactOffice, ContactSettingsData };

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

const DEFAULT_CONTACT_SETTINGS: ContactSettingsData = {
  hqHeading: "Headquarters",
  hqCompany: "Chemdist Group",
  hqAddressLines: [
    "Chemdist House,",
    "00 Sample Road, Wakdewadi,",
    "Pune 411003, Maharashtra, India",
  ],
  hqImage: "/images/contact/headquarters.png",
  hqImageAlt: "Chemdist Group headquarters building in Pune",
  supportHeading: "For customer support & general enquiries",
  supportTollFree: "1800-000-0000",
  supportTollFreeHref: "tel:18000000000",
  supportEmail: "customer.support@chemdist.com",
};

export const getContactSettings = unstable_cache(
  async (): Promise<ContactSettingsData> => {
    const row = await prisma.contactSetting.findUnique({
      where: { id: "default" },
    });

    if (!row) return DEFAULT_CONTACT_SETTINGS;

    return {
      hqHeading: row.hqHeading,
      hqCompany: row.hqCompany,
      hqAddressLines: parseStringArray(row.hqAddressLines),
      hqImage: row.hqImage,
      hqImageAlt: row.hqImageAlt,
      supportHeading: row.supportHeading,
      supportTollFree: row.supportTollFree,
      supportTollFreeHref: row.supportTollFreeHref,
      supportEmail: row.supportEmail,
    };
  },
  ["contact-settings"],
  { tags: ["contact"], revalidate: 3600 },
);

export async function updateContactSettings(
  data: ContactSettingsData,
): Promise<ContactSettingsData> {
  const fields = {
    hqHeading: data.hqHeading,
    hqCompany: data.hqCompany,
    hqAddressLines: JSON.stringify(data.hqAddressLines),
    hqImage: data.hqImage,
    hqImageAlt: data.hqImageAlt,
    supportHeading: data.supportHeading,
    supportTollFree: data.supportTollFree,
    supportTollFreeHref: data.supportTollFreeHref,
    supportEmail: data.supportEmail,
  };

  await prisma.contactSetting.upsert({
    where: { id: "default" },
    create: { id: "default", ...fields },
    update: fields,
  });

  revalidateTag("contact", "max");
  return data;
}

export const getContactOffices = unstable_cache(
  async (): Promise<ContactOffice[]> => {
    const rows = await prisma.office.findMany({
      where: { showOnContact: true },
      orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
      select: {
        id: true,
        title: true,
        company: true,
        addressLines: true,
        phones: true,
        email: true,
        note: true,
        mapUrl: true,
      },
    });

    return rows.map((r) => ({
      id: r.id,
      title: r.title,
      company: r.company,
      addressLines: parseStringArray(r.addressLines),
      phones: parseStringArray(r.phones),
      email: r.email ?? "",
      ...(r.note ? { note: r.note } : {}),
      ...(r.mapUrl ? { mapUrl: r.mapUrl } : {}),
    }));
  },
  ["contact-offices"],
  { tags: ["global-presence", "contact"], revalidate: 3600 },
);