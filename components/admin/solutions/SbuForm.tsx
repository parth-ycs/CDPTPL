"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";

import type { SBU } from "@/data/sbus";
import FileDropzoneField from "@/components/admin/FileDropzoneField";

type Props = {
  mode?: "create" | "edit";
  initialData?: SBU;
  defaultNumber?: string;
};

function slugify(v: string) {
  return v
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function SbuForm({
  mode = "edit",
  initialData,
  defaultNumber = "04",
}: Props) {
  const router = useRouter();

  const [number, setNumber] = useState(initialData?.number ?? defaultNumber);
  const [name, setName] = useState(initialData?.name ?? "");
  const [eyebrow, setEyebrow] = useState(initialData?.eyebrow ?? "");
  const [offerings, setOfferings] = useState(initialData?.offerings ?? "");
  const [image, setImage] = useState(initialData?.image ?? "");
  const [capabilities, setCapabilities] = useState<string[]>(
    initialData?.capabilities ?? [],
  );

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const trimmedName = name.trim();
    const computedSlug = slugify(trimmedName);

    if (mode === "create" && !computedSlug) {
      setError("Please enter a valid SBU name.");
      setSubmitting(false);
      return;
    }

    const payload = {
      ...(mode === "create"
        ? {
            slug: computedSlug,
            displayOrder: Math.max(0, (parseInt(number, 10) || 1) - 1),
          }
        : {}),
      number: number.trim(),
      name: trimmedName,
      eyebrow: eyebrow.trim(),
      offerings: offerings.trim(),
      image: image.trim(),
      imageAlt: trimmedName,
      capabilities: capabilities.map((c) => c.trim()).filter(Boolean),
    };

    try {
      const url =
        mode === "create"
          ? "/api/admin/sbus"
          : `/api/admin/sbus/${encodeURIComponent(initialData!.slug)}`;

      const res = await fetch(url, {
        method: mode === "create" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Failed to save SBU.");
        return;
      }
      router.push("/admin/solutions/sbus");
      router.refresh();
    } catch {
      setError("Network error while saving SBU.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-xl border border-stone-200 bg-white p-6"
    >
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="block text-sm font-medium text-stone-700">
            Number *
          </label>
          <input
            type="text"
            required
            value={number}
            onChange={(e) => setNumber(e.target.value)}
            placeholder="04"
            className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-700">
            Name *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Process Systems"
            className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-700">
            Eyebrow *
          </label>
          <input
            type="text"
            required
            value={eyebrow}
            onChange={(e) => setEyebrow(e.target.value)}
            placeholder="SBU 04 · Process Systems"
            className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-stone-700">
          Offerings / description *
        </label>
        <textarea
          rows={3}
          required
          value={offerings}
          onChange={(e) => setOfferings(e.target.value)}
          className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
        />
      </div>

      <fieldset className="space-y-3 rounded-xl border border-stone-200 p-4">
        <legend className="px-1.5 text-sm font-semibold text-stone-900">
          Hero image *
        </legend>
        <FileDropzoneField
          kind="image"
          value={image}
          onChange={(url) => setImage(url)}
          alt={name || "SBU preview"}
          placeholder="/images/sbus/..."
          required
          onError={setError}
        />
      </fieldset>

      <div>
        <div className="flex items-center justify-between">
          <label className="block text-sm font-medium text-stone-700">
            Key capabilities
          </label>
          <button
            type="button"
            onClick={() => setCapabilities([...capabilities, ""])}
            className="inline-flex items-center gap-1 text-xs font-medium text-stone-700 hover:text-stone-950"
          >
            <Plus className="h-3.5 w-3.5" /> Add capability
          </button>
        </div>
        <div className="mt-2 space-y-2">
          {capabilities.map((cap, i) => (
            <div key={i} className="flex items-center gap-2">
              <input
                type="text"
                value={cap}
                onChange={(e) => {
                  const next = [...capabilities];
                  next[i] = e.target.value;
                  setCapabilities(next);
                }}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={() =>
                  setCapabilities(capabilities.filter((_, idx) => idx !== i))
                }
                className="p-2 text-stone-400 hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={() => router.push("/admin/solutions/sbus")}
          className="rounded-lg border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700"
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
              ? "Create SBU"
              : "Save SBU"}
        </button>
      </div>
    </form>
  );
}