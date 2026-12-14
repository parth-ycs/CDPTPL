// scripts/export-neon.mjs
import fs from "node:fs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Add/adjust model names to match your prisma/schema.prisma
  const data = {
    mediaItems: await prisma.mediaItem.findMany(),
    csrInitiatives: await prisma.csrInitiative.findMany(),
    blogPosts: await prisma.blogPost.findMany().catch(() => []),
    // add any other models from schema.prisma here (e.g. products, enquiries, etc.)
  };

  fs.mkdirSync("backups", { recursive: true });
  fs.writeFileSync("backups/neon-dump.json", JSON.stringify(data, null, 2));
  console.log("Exported:", {
    mediaItems: data.mediaItems.length,
    csrInitiatives: data.csrInitiatives.length,
    blogPosts: data.blogPosts.length,
  });
}

main()
  .finally(() => prisma.$disconnect());