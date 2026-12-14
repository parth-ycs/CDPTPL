import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import {
  getAllSBUGroups,
  getSBUs,
  getSolutionById,
} from "@/lib/db/queries/solutions";
import SolutionForm from "@/components/admin/solutions/SolutionForm";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export default async function EditSolutionPage({ params }: Props) {
  const { id } = await params;
  const solution = await getSolutionById(decodeURIComponent(id));
  if (!solution) notFound();

  const sbus = (await getSBUs()).map((s) => ({ slug: s.slug, name: s.name }));
  const groups = (await getAllSBUGroups()).map((g) => ({
    slug: g.slug,
    sbuSlug: g.sbuSlug,
    title: g.title,
  }));

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/solutions"
          className="inline-flex items-center gap-1.5 text-sm text-stone-500 hover:text-stone-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to solutions
        </Link>
        <h1 className="mt-2 text-2xl font-semibold text-stone-900">
          Edit solution
        </h1>
        <p className="mt-0.5 text-sm text-stone-500">{solution.hero.name}</p>
      </div>

      <SolutionForm
        mode="edit"
        initialData={solution}
        sbus={sbus}
        groups={groups}
      />
    </div>
  );
}