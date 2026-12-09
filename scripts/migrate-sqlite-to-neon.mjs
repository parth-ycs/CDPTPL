/**
 * One-off: copy data from data/cdptpl.db into Neon Postgres via Prisma.
 * Usage: node scripts/migrate-sqlite-to-neon.mjs
 */
import Database from "better-sqlite3";
import { PrismaClient } from "@prisma/client";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const sqlitePath = path.join(root, "data", "cdptpl.db");

const sqlite = new Database(sqlitePath, { readonly: true });
const prisma = new PrismaClient();

function bool(v) {
  return v === true || v === 1 || v === "1";
}

async function main() {
  const sbus = sqlite.prepare("SELECT * FROM sbus").all();
  const groups = sqlite.prepare("SELECT * FROM sbu_navigation_groups").all();
  const solutions = sqlite.prepare("SELECT * FROM solutions").all();
  const blogs = sqlite.prepare("SELECT * FROM blogs").all();
  const events = sqlite.prepare("SELECT * FROM events").all();
  const csr = sqlite.prepare("SELECT * FROM csr_initiatives").all();
  const media = sqlite.prepare("SELECT * FROM media_items").all();
  const patents = sqlite.prepare("SELECT * FROM patents").all();
  const countries = sqlite.prepare("SELECT * FROM global_countries").all();
  const offices = sqlite.prepare("SELECT * FROM offices").all();
  const facilities = sqlite.prepare("SELECT * FROM facilities").all();
  const projects = sqlite.prepare("SELECT * FROM projects").all();
  const contact = sqlite.prepare("SELECT * FROM contact_settings").all();

  console.log("Clearing existing Postgres rows...");
  await prisma.solution.deleteMany();
  await prisma.sbuNavigationGroup.deleteMany();
  await prisma.sbu.deleteMany();
  await prisma.office.deleteMany();
  await prisma.facility.deleteMany();
  await prisma.project.deleteMany();
  await prisma.globalCountry.deleteMany();
  await prisma.blog.deleteMany();
  await prisma.event.deleteMany();
  await prisma.csrInitiative.deleteMany();
  await prisma.mediaItem.deleteMany();
  await prisma.patent.deleteMany();
  await prisma.contactSetting.deleteMany();

  console.log(`Inserting ${sbus.length} sbus...`);
  for (const r of sbus) {
    await prisma.sbu.create({
      data: {
        slug: r.slug,
        number: r.number,
        name: r.name,
        eyebrow: r.eyebrow,
        offerings: r.offerings,
        image: r.image,
        imageAlt: r.image_alt,
        capabilities: r.capabilities ?? "[]",
        displayOrder: r.display_order ?? 0,
      },
    });
  }

  console.log(`Inserting ${groups.length} groups...`);
  for (const r of groups) {
    await prisma.sbuNavigationGroup.create({
      data: {
        slug: r.slug,
        sbuSlug: r.sbu_slug,
        title: r.title,
        eyebrow: r.eyebrow,
        tagline: r.tagline,
        description: r.description,
        overview: r.overview,
        image: r.image,
        displayOrder: r.display_order ?? 0,
      },
    });
  }

  console.log(`Inserting ${solutions.length} solutions...`);
  for (const r of solutions) {
    await prisma.solution.create({
      data: {
        id: r.id,
        sbuSlug: r.sbu_slug,
        groupSlug: r.group_slug,
        slug: r.slug,
        heroName: r.hero_name,
        heroTagline: r.hero_tagline,
        heroDescription: r.hero_description,
        heroImage: r.hero_image,
        heroImageAlt: r.hero_image_alt,
        sections: r.sections ?? "[]",
        displayOrder: r.display_order ?? 0,
      },
    });
  }

  console.log(`Inserting ${blogs.length} blogs...`);
  for (const r of blogs) {
    await prisma.blog.create({
      data: {
        id: r.id,
        title: r.title,
        excerpt: r.excerpt,
        category: r.category,
        authorName: r.author_name,
        publishedAt: r.published_at,
        image: r.image,
        imageAlt: r.image_alt,
        likes: r.likes ?? 0,
        content: r.content,
      },
    });
  }

  console.log(`Inserting ${events.length} events...`);
  for (const r of events) {
    await prisma.event.create({
      data: {
        id: r.id,
        title: r.title,
        category: r.category,
        date: r.date,
        location: r.location,
        venue: r.venue,
        stand: r.stand,
        description: r.description,
        image: r.image,
        imageAlt: r.image_alt,
        url: r.url,
        displayOrder: r.display_order ?? 0,
      },
    });
  }

  console.log(`Inserting ${csr.length} csr...`);
  for (const r of csr) {
    await prisma.csrInitiative.create({
      data: {
        id: r.id,
        title: r.title,
        category: r.category,
        location: r.location,
        description: r.description,
        image: r.image,
        imageAlt: r.image_alt,
        displayOrder: r.display_order ?? 0,
      },
    });
  }

  console.log(`Inserting ${media.length} media...`);
  for (const r of media) {
    await prisma.mediaItem.create({
      data: {
        id: r.id,
        category: r.category,
        date: r.date,
        title: r.title,
        location: r.location,
        description: r.description,
        image: r.image,
        href: r.href ?? "#enquiry",
        displayOrder: r.display_order ?? 0,
      },
    });
  }

  console.log(`Inserting ${patents.length} patents...`);
  for (const r of patents) {
    await prisma.patent.create({
      data: {
        id: r.id,
        title: r.title,
        referenceLabel: r.reference_label,
        applicationNumber: r.application_number,
        date: r.date,
        image: r.image,
        imageAlt: r.image_alt,
        displayOrder: r.display_order ?? 0,
      },
    });
  }

  console.log(`Inserting ${countries.length} countries...`);
  for (const r of countries) {
    await prisma.globalCountry.create({
      data: {
        id: r.id,
        country: r.country,
        countryCode: r.country_code,
        isoNumeric: r.iso_numeric,
        region: r.region,
        city: r.city,
        summary: r.summary,
        capabilities: r.capabilities ?? "[]",
        longitude: r.longitude,
        latitude: r.latitude,
        displayOrder: r.display_order ?? 0,
      },
    });
  }

  console.log(`Inserting ${offices.length} offices...`);
  for (const r of offices) {
    await prisma.office.create({
      data: {
        id: r.id,
        countryId: r.country_id,
        name: r.name,
        title: r.title,
        company: r.company ?? "Chemdist Group",
        city: r.city,
        summary: r.summary ?? "",
        capabilities: r.capabilities ?? "[]",
        longitude: r.longitude,
        latitude: r.latitude,
        addressLines: r.address_lines ?? "[]",
        phones: r.phones ?? "[]",
        email: r.email,
        note: r.note,
        mapUrl: r.map_url,
        showOnContact: bool(r.show_on_contact ?? 1),
        showOnGlobal: bool(r.show_on_global ?? 1),
        displayOrder: r.display_order ?? 0,
      },
    });
  }

  console.log(`Inserting ${facilities.length} facilities...`);
  for (const r of facilities) {
    await prisma.facility.create({
      data: {
        id: r.id,
        countryId: r.country_id,
        name: r.name,
        city: r.city,
        summary: r.summary,
        capabilities: r.capabilities ?? "[]",
        longitude: r.longitude,
        latitude: r.latitude,
        displayOrder: r.display_order ?? 0,
      },
    });
  }

  console.log(`Inserting ${projects.length} projects...`);
  for (const r of projects) {
    await prisma.project.create({
      data: {
        id: r.id,
        category: r.category,
        location: r.location,
        plant: r.plant,
        capacity: r.capacity,
        yearOfAward: r.year_of_award,
        yearOfCompletion: r.year_of_completion,
        contractValue: r.contract_value,
        executionScope: r.execution_scope,
        heroEyebrow: r.hero_eyebrow,
        heroHeading: r.hero_heading,
        heroDescription: r.hero_description,
        heroImage: r.hero_image,
        heroImageAlt: r.hero_image_alt,
        overviewHeadingBefore: r.overview_heading_before,
        overviewHeadingHighlight: r.overview_heading_highlight,
        overviewHeadingAfter: r.overview_heading_after ?? "",
        overviewDescription: r.overview_description,
        overviewImage: r.overview_image,
        overviewImageAlt: r.overview_image_alt,
        problemHeading: r.problem_heading,
        problemDescription: r.problem_description,
        problemImage: r.problem_image,
        problemImageAlt: r.problem_image_alt,
        solutionHeading: r.solution_heading,
        solutionDescription: r.solution_description,
        solutionImage: r.solution_image,
        solutionImageAlt: r.solution_image_alt,
        solutionPoints: r.solution_points ?? "[]",
        resultHeading: r.result_heading,
        resultDescription: r.result_description,
        resultPoints: r.result_points,
        countryId: r.country_id,
        city: r.city,
        longitude: r.longitude,
        latitude: r.latitude,
        globalIndustry: r.global_industry,
        globalStatus: r.global_status ?? "completed",
        showOnGlobal: bool(r.show_on_global ?? 0),
      },
    });
  }

  console.log(`Inserting ${contact.length} contact settings...`);
  for (const r of contact) {
    await prisma.contactSetting.create({
      data: {
        id: r.id ?? "default",
        hqHeading: r.hq_heading,
        hqCompany: r.hq_company,
        hqAddressLines: r.hq_address_lines ?? "[]",
        hqImage: r.hq_image,
        hqImageAlt: r.hq_image_alt,
        supportHeading: r.support_heading,
        supportTollFree: r.support_toll_free,
        supportTollFreeHref: r.support_toll_free_href,
        supportEmail: r.support_email,
      },
    });
  }

  console.log("Done.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    sqlite.close();
    await prisma.$disconnect();
  });
