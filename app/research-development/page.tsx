import type { Metadata } from "next";

import { getInnovationShowcaseProjects } from "@/lib/db/queries/projects";
import ResearchDevelopment from "@/components/research-development/r&d";
import Enquiry from "@/components/enquiry";
import Footer from "@/components/footer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Research and Development | Chemdist Group",
  description:
    "Explore research approaches, process innovation, engineering development and sustainable industrial technologies at Chemdist.",
};

export default async function ResearchDevelopmentPage() {
  const showcaseProjects = await getInnovationShowcaseProjects();

  return (
    <>
      <ResearchDevelopment showcaseProjects={showcaseProjects} />

      <div id="enquiry" className="scroll-mt-24">
        <Enquiry />
      </div>

      <Footer />
    </>
  );
}