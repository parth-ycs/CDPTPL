import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { getSBUs } from "@/lib/db/queries/solutions";
import SbuForm from "@/components/admin/solutions/SbuForm";

export const dynamic = "force-dynamic";

export default async function NewSBUPage() {
  const sbus = await getSBUs();
  const nextNumber = String(sbus.length + 1).padStart(2, "0");

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/solutions/sbus"
          className="inline-flex items-center gap-1.5 text-sm text-stone-500 hover:text-stone-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to SBUs
        </Link>
        <h1 className="mt-2 text-2xl font-semibold text-stone-900">
          New Strategic Business Unit
        </h1>
      </div>

      <SbuForm mode="create" defaultNumber={nextNumber} />
    </div>
  );
}