import type { Metadata } from "next";
import { notFound } from "next/navigation";

import {
  getProjectById,
  getProjects,
  getRelatedProjects,
} from "@/lib/db/queries/projects";
import ProjectPage from "@/components/projects/project/ProjectPage";

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateStaticParams() {
  const projects = await getProjects();
  return projects.map((project) => ({ id: project.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const project = await getProjectById(id);

  if (!project) {
    return { title: "Project Not Found | Chemdist Group" };
  }

  return {
    title: `${project.hero.heading} | Chemdist Projects`,
    description: project.hero.description.slice(0, 160),
  };
}

export default async function ProjectRoute({ params }: Props) {
  const { id } = await params;
  const [project, related] = await Promise.all([
    getProjectById(id),
    getRelatedProjects(id, 3),
  ]);

  if (!project) notFound();

  return <ProjectPage project={project} related={related} />;
}