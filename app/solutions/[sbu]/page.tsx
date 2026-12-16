import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";

import PageHero from "@/components/shared-page/PageHero";
import Enquiry from "@/components/enquiry";
import Footer from "@/components/footer";
import Container from "@/components/container";

import {
  getSBU,
  getSBUGroup,
  getSBUListItems,
} from "@/lib/db/queries/solutions";
import { solutionHref } from "@/data/sbus";

type Props = {
  params: Promise<{ sbu: string }>;
};

export async function generateStaticParams() {
  const list = await getSBUListItems();
  const sbus = await Promise.all(list.map((item) => getSBU(item.slug)));

  const params: { sbu: string }[] = [];
  for (const sbu of sbus) {
    if (!sbu) continue;
    params.push({ sbu: sbu.slug });
    for (const group of sbu.navigationGroups ?? []) {
      params.push({ sbu: group.slug });
    }
  }
  return params;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { sbu: slug } = await params;

  const [groupPage, sbu] = await Promise.all([
    getSBUGroup(slug),
    getSBU(slug),
  ]);

  if (groupPage) {
    return {
      title: `${groupPage.group.title} | Chemdist Group`,
      description: groupPage.group.description,
    };
  }

  if (!sbu) {
    return { title: "Page Not Found" };
  }

  return {
    title: `${sbu.name} | Chemdist Group`,
    description: sbu.offerings,
  };
}

function SolutionPreviewCard({
  href,
  image,
  title,
  description,
  ctaLabel,
}: {
  href: string;
  image?: string;
  title: string;
  description: string;
  ctaLabel: string;
}) {
  return (
    <Link
      href={href}
      className="group overflow-hidden rounded-xl border border-line bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-brand-deep">
        {image && (
          <Image
            src={image}
            alt={title}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
        )}
      </div>

      <div className="p-6">
        <h3 className="font-heading text-xl font-semibold text-brand-deep transition-colors group-hover:text-brand-blue">
          {title}
        </h3>

        <p className="mt-3 line-clamp-3 text-sm leading-7 text-muted">
          {description}
        </p>

        <div className="mt-6 flex items-center justify-between border-t border-line pt-4">
          <span className="text-sm font-semibold text-brand-deep">
            {ctaLabel}
          </span>

          <ArrowUpRight
            size={18}
            className="text-brand-red transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
          />
        </div>
      </div>
    </Link>
  );
}

export default async function SBUPage({ params }: Props) {
  const { sbu: slug } = await params;

  const [groupPage, sbu] = await Promise.all([
    getSBUGroup(slug),
    getSBU(slug),
  ]);

  if (groupPage) {
    const { sbu: parentSbu, group, children } = groupPage;

    return (
      <>
        <main>
          <PageHero
            name={group.title}
            tagline={group.eyebrow}
            description={group.description}
            image={group.image}
            imageAlt={group.title}
            breadcrumbs={[
              { label: "Home", href: "/" },
              { label: "Solutions", href: "/solutions" },
              { label: parentSbu.name, href: `/solutions/${parentSbu.slug}` },
              { label: group.title },
            ]}
            ctaLabel="Explore Our Solutions"
            ctaHref="#our-services"
          />

          <section id="our-services" className="bg-pale py-16 sm:py-20">
            <Container>
              <div className="mb-10 max-w-3xl">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-red">
                  {group.eyebrow}
                </p>

                <h2 className="mt-3 font-heading text-3xl font-semibold text-brand-deep sm:text-4xl">
                  {group.title} Solutions
                </h2>

                <p className="mt-4 text-base leading-8 text-muted">
                  {group.overview}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {children.map((child) => (
                  <SolutionPreviewCard
                    key={child.slug}
                    href={solutionHref(parentSbu.slug, child.slug)}
                    image={child.hero.image}
                    title={child.hero.name}
                    description={child.hero.description}
                    ctaLabel="Explore Solution"
                  />
                ))}
              </div>
            </Container>
          </section>
        </main>

        <Enquiry />
        <Footer />
      </>
    );
  }

  if (!sbu) notFound();

  const groups = sbu.navigationGroups ?? [];
  const showGroups = groups.length > 0;

  return (
    <>
      <main>
        <PageHero
          name={sbu.name}
          tagline={sbu.eyebrow}
          description={sbu.offerings}
          image={sbu.image}
          imageAlt={sbu.imageAlt}
          breadcrumbs={[
            { label: "Home", href: "/" },
            { label: "Solutions", href: "/solutions" },
            { label: sbu.name },
          ]}
          ctaLabel="Explore Our Solutions"
          ctaHref="#our-services"
        />

        <section id="our-services" className="bg-pale py-16 sm:py-20">
          <Container>
            <div className="mb-10">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-red">
                {sbu.name}
              </p>

              <h2 className="mt-3 font-heading text-3xl font-semibold text-brand-deep sm:text-4xl">
                {showGroups
                  ? "Categories & Capabilities"
                  : "Our Solutions & Capabilities"}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {showGroups
                ? groups.map((group) => (
                    <SolutionPreviewCard
                      key={group.slug}
                      href={`/solutions/${group.slug}`}
                      image={group.image}
                      title={group.title}
                      description={group.description}
                      ctaLabel="Explore Category"
                    />
                  ))
                : sbu.children.map((child) => (
                    <SolutionPreviewCard
                      key={child.slug}
                      href={solutionHref(sbu.slug, child.slug)}
                      image={child.hero.image}
                      title={child.hero.name}
                      description={child.hero.description}
                      ctaLabel="Explore Solution"
                    />
                  ))}
            </div>
          </Container>
        </section>
      </main>

      <Enquiry />
      <Footer />
    </>
  );
}