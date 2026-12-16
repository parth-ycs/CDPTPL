import { Suspense } from "react";
import type { Metadata } from "next";

import PageHero from "@/components/shared-page/PageHero";
import PageOverview from "@/components/shared-page/PageOverview";
import Footer from "@/components/footer";
import Enquiry from "@/components/enquiry";
import ProjectsPage from "@/components/projects/projects";
import { getProjects } from "@/lib/db/queries/projects";
import { getProjectCategory, projectsPageData } from "@/data/projects/projects";

export const metadata: Metadata = {
  title: "Projects & Case Studies | Chemdist Group",
  description:
    "Explore Chemdist Group's industrial projects, engineering capabilities, process plants, and EPC execution references.",
};

function ProjectsDirectorySkeleton() {
  return (
    <section
      aria-hidden="true"
      className="mx-auto max-w-[1400px] animate-pulse px-6 py-16 lg:px-12"
    >
      <div className="mb-8 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="space-y-3">
          <div className="h-3 w-28 rounded bg-pale" />
          <div className="h-9 w-72 rounded bg-pale" />
          <div className="h-4 w-96 max-w-full rounded bg-pale" />
        </div>
        <div className="h-10 w-full rounded-full bg-pale md:w-72" />
      </div>
      <div className="mb-12 flex gap-2 border-b border-line pb-5">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-9 w-28 rounded-full bg-pale" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="aspect-[4/4.6] rounded-xl bg-pale sm:aspect-[4/5]"
          />
        ))}
      </div>
    </section>
  );
}

async function ProjectsDirectoryLoader() {
  const projects = await getProjects();
  const uniqueCategories = Array.from(
    new Set(projects.map((p) => getProjectCategory(p)).filter(Boolean)),
  );
  const categories = ["ALL PROJECTS", ...uniqueCategories];

  return <ProjectsPage projects={projects} categories={categories} />;
}

export default function ProjectsRoute() {
  const { hero, overview } = projectsPageData;

  return (
    <main className="bg-white text-[#102c59]">
      <PageHero
        name={hero.heading}
        tagline={hero.eyebrow}
        description={hero.description}
        image={hero.image}
        imageAlt={hero.imageAlt}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Projects" }]}
      />
      <PageOverview
        heading={overview.heading}
        description={overview.description}
      />

      <Suspense fallback={<ProjectsDirectorySkeleton />}>
        <ProjectsDirectoryLoader />
      </Suspense>

      <Enquiry />
      <Footer />
    </main>
  );
}