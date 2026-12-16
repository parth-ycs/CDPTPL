"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import type { SolutionRecord } from "@/data/sbus";
import type { ServiceSection } from "@/components/solutions/types";
import FileDropzoneField from "@/components/admin/FileDropzoneField";
import SolutionSectionsEditor from "./SolutionSectionsEditor";

type Props = {
  mode: "create" | "edit";
  initialData?: SolutionRecord;
  sbus: { slug: string; name: string }[];
  groups: { slug: string; sbuSlug: string; title: string }[];
};

function slugify(v: string) {
  return v
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function SolutionForm({
  mode,
  initialData,
  sbus,
  groups,
}: Props) {
  const router = useRouter();

  const [sbuSlug, setSbuSlug] = useState(
    initialData?.sbuSlug ?? sbus[0]?.slug ?? "",
  );
  const [groupSlug, setGroupSlug] = useState(initialData?.groupSlug ?? "");
  const [heroName, setHeroName] = useState(initialData?.hero.name ?? "");
  const [heroDescription, setHeroDescription] = useState(
    initialData?.hero.description ?? "",
  );
  const [heroImage, setHeroImage] = useState(initialData?.hero.image ?? "");

  const [sections, setSections] = useState<ServiceSection[]>(
    initialData?.sections ?? [],
  );

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const availableGroups = groups.filter((g) => g.sbuSlug === sbuSlug);
  const computedSlug =
    mode === "create"
      ? slugify(heroName)
      : slugify(heroName) || initialData!.slug;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const trimmedName = heroName.trim();
    if (!computedSlug) {
      setError("Please enter a valid solution name.");
      setSubmitting(false);
      return;
    }

    const payload = {
      sbuSlug,
      groupSlug: groupSlug || null,
      slug: computedSlug,
      hero: {
        name: trimmedName,
        tagline: "",
        description: heroDescription.trim(),
        image: heroImage.trim(),
        imageAlt: trimmedName,
      },
      sections,
    };

    try {
      const url =
        mode === "create"
          ? "/api/admin/solutions"
          : `/api/admin/solutions/${encodeURIComponent(initialData!.id)}`;

      const res = await fetch(url, {
        method: mode === "create" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not save solution.");
        return;
      }

      router.push("/admin/solutions");
      router.refresh();
    } catch {
      setError("Network error while saving solution.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8 pb-12">
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Placement */}
      <section className="space-y-4 rounded-xl border border-stone-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-stone-900">Placement</h2>
          {computedSlug && (
            <span className="rounded-md bg-stone-100 px-2.5 py-1 font-mono text-xs text-stone-600">
              /{sbuSlug}/{computedSlug}
            </span>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-stone-700">
              Parent SBU *
            </label>
            <select
              value={sbuSlug}
              onChange={(e) => {
                setSbuSlug(e.target.value);
                setGroupSlug("");
              }}
              className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm [color-scheme:light]"
            >
              {sbus.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700">
              Navigation group (optional)
            </label>
            <select
              value={groupSlug}
              onChange={(e) => setGroupSlug(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm [color-scheme:light]"
            >
              <option value="">None (direct under SBU)</option>
              {availableGroups.map((g) => (
                <option key={g.slug} value={g.slug}>
                  {g.title}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Hero content (including Hero photo right after Description) */}
      <section className="space-y-4 rounded-xl border border-stone-200 bg-white p-6">
        <h2 className="text-base font-semibold text-stone-900">Hero content</h2>

        <div>
          <label className="block text-sm font-medium text-stone-700">
            Solution name *
          </label>
          <input
            type="text"
            required
            value={heroName}
            onChange={(e) => setHeroName(e.target.value)}
            placeholder="e.g. CD Smart Mixer"
            className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-700">
            Description *
          </label>
          <textarea
            rows={4}
            required
            value={heroDescription}
            onChange={(e) => setHeroDescription(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-stone-700">
            Hero photo
          </label>
          <FileDropzoneField
            kind="image"
            compact
            value={heroImage}
            onChange={(url) => setHeroImage(url)}
            alt={heroName || "Solution preview"}
            placeholder="/images/solutions/..."
            onError={setError}
          />
        </div>
      </section>

      {/* Sections Builder */}
      <SolutionSectionsEditor sections={sections} onChange={setSections} />

      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={() => router.push("/admin/solutions")}
          className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-stone-900 px-5 py-2 text-sm font-medium text-white hover:bg-stone-800 disabled:opacity-50"
        >
          {submitting
            ? "Saving…"
            : mode === "create"
              ? "Create solution"
              : "Save changes"}
        </button>
      </div>
    </form>
  );
}