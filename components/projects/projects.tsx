"use client";

import { useMemo, useState } from "react";

import type { PageSectionItem } from "@/components/shared-page/types";
import type { ProjectData } from "@/data/projects/types";

import PageLayout from "@/components/shared-page/PageLayout";
import { getProjectCategory } from "@/data/projects/projects";
import ProjectDirectory from "./listing/ProjectDirectory";

type Props = {
  projects: ProjectData[];
  categories: string[];
};

export default function ProjectsPage({ projects, categories }: Props) {
  const [category, setCategory] = useState(categories[0] ?? "ALL PROJECTS");
  const [query, setQuery] = useState("");

  const filteredProjects = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return projects.filter((project) => {
      const matchesCategory =
        category === "ALL PROJECTS" || getProjectCategory(project) === category;

      if (!matchesCategory) return false;
      if (!normalizedQuery) return true;

      const searchableText = [
        project.hero.heading,
        getProjectCategory(project),
        project.hero.description,
        project.details?.location ?? "",
        project.details?.plant ?? "",
        ...project.solution.points,
      ]
        .join(" ")
        .toLowerCase();

      return searchableText.includes(normalizedQuery);
    });
  }, [projects, category, query]);

  const sections: PageSectionItem[] = [
    {
      id: "project-directory",
      label: "Project Directory",
      content: (
        <ProjectDirectory
          projects={filteredProjects}
          categories={categories}
          selectedCategory={category}
          searchQuery={query}
          onCategoryChange={setCategory}
          onSearchChange={setQuery}
          onReset={() => {
            setCategory(categories[0] ?? "ALL PROJECTS");
            setQuery("");
          }}
        />
      ),
    },
  ];

  return <PageLayout sections={sections} />;
}