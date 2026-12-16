import type { Metadata } from "next";
import { notFound } from "next/navigation";

import PageHero from "@/components/shared-page/PageHero";
import ServiceLayout from "@/components/solutions/ServiceLayout";
import Enquiry from "@/components/enquiry";
import Footer from "@/components/footer";

import {
  getSBU,
  getSBUListItems,
  getSolution,
} from "@/lib/db/queries/solutions";
import { solutionHref } from "@/data/sbus";

type PageProps = {
  params: Promise<{ sbu: string; slug: string }>;
};

export async function generateStaticParams() {
  const list = await getSBUListItems();
  const sbus = await Promise.all(list.map((item) => getSBU(item.slug)));

  const params: { sbu: string; slug: string }[] = [];
  for (const sbu of sbus) {
    if (!sbu) continue;
    for (const child of sbu.children) {
      params.push({ sbu: sbu.slug, slug: child.slug });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { sbu, slug } = await params;
  const solution = await getSolution(sbu, slug);
  if (!solution) return {};

  return {
    title: `${solution.hero.name} | Chemdist Group`,
    description: solution.hero.description,
  };
}

export default async function SolutionPage({ params }: PageProps) {
  const { sbu, slug } = await params;
  const [solution, currentSBU] = await Promise.all([
    getSolution(sbu, slug),
    getSBU(sbu),
  ]);

  if (!solution || !currentSBU) notFound();

  const currentChild = currentSBU.children.find(
    (child) => child.slug === slug,
  );
  if (!currentChild) notFound();

  const currentCategory = currentSBU.navigationGroups?.find(
    (category) => category.slug === currentChild.groupSlug,
  );

  const relatedSolutions = currentCategory
    ? currentSBU.children.filter(
        (child) => child.groupSlug === currentCategory.slug,
      )
    : currentSBU.children;

  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Solutions", href: "/solutions" },
    {
      label: currentSBU.name,
      href: `/solutions/${currentSBU.slug}`,
    },
    ...(currentCategory
      ? [
          {
            label: currentCategory.title,
            href: `/solutions/${currentCategory.slug}`,
          },
        ]
      : []),
    { label: solution.hero.name },
  ];

  return (
    <main>
      <PageHero
        name={solution.hero.name}
        tagline={solution.hero.tagline}
        description={solution.hero.description}
        image={solution.hero.image ?? "/images/Hero_BG.png"}
        imageAlt={solution.hero.imageAlt ?? solution.hero.name}
      />

      <ServiceLayout
        sections={solution.sections}
        breadcrumbs={breadcrumbs}
        navigation={{
          label: "Explore other solutions",
          currentLabel: solution.hero.name,
          items: relatedSolutions.map((child) => ({
            slug: child.slug,
            label: child.hero.name,
            href: solutionHref(currentSBU.slug, child.slug),
          })),
        }}
      />

      <div id="enquiry">
        <Enquiry />
      </div>

      <Footer />
    </main>
  );
}