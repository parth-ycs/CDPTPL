"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";

import { INNOVATION_SHOWCASE_CATEGORY } from "@/data/projects/projects";
import type { ProjectRecord } from "@/lib/db/queries/projects";
import type { GlobalCountryRecord } from "@/lib/db/queries/global-presence";
import FileDropzoneField from "@/components/admin/FileDropzoneField";

type Props = {
  mode: "create" | "edit";
  initialData?: ProjectRecord;
  categories: string[];
  countries: GlobalCountryRecord[];
};

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function PointsEditor({
  label,
  points,
  onChange,
}: {
  label: string;
  points: string[];
  onChange: (next: string[]) => void;
}) {
  return (
    <div>
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-stone-700">
          {label}
        </label>
        <button
          type="button"
          onClick={() => onChange([...points, ""])}
          className="inline-flex items-center gap-1 text-xs font-medium text-stone-700 hover:text-stone-950"
        >
          <Plus className="h-3.5 w-3.5" />
          Add bullet
        </button>
      </div>

      {points.length === 0 ? (
        <p className="mt-1.5 text-xs text-stone-500">No bullet points added.</p>
      ) : (
        <div className="mt-2 space-y-2">
          {points.map((point, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="text"
                value={point}
                onChange={(e) => {
                  const copy = [...points];
                  copy[idx] = e.target.value;
                  onChange(copy);
                }}
                placeholder={`Point ${idx + 1}`}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => onChange(points.filter((_, i) => i !== idx))}
                aria-label="Remove point"
                className="rounded-lg p-2 text-stone-400 hover:bg-stone-100 hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ProjectForm({
  mode,
  initialData,
  categories,
  countries,
}: Props) {
  const router = useRouter();

  const [category, setCategory] = useState(initialData?.category ?? "");

  // Hero
  const [heroHeading, setHeroHeading] = useState(
    initialData?.hero.heading ?? "",
  );
  const [heroDescription, setHeroDescription] = useState(
    initialData?.hero.description ?? "",
  );
  const [heroImage, setHeroImage] = useState(initialData?.hero.image ?? "");

  // Auto-derived slug
  const computedSlug =
    mode === "edit" ? initialData!.id : slugify(heroHeading);

  // Details
  const [location, setLocation] = useState(
    initialData?.details?.location ?? "",
  );
  const [plant, setPlant] = useState(initialData?.details?.plant ?? "");
  const [capacity, setCapacity] = useState(
    initialData?.details?.capacity ?? "",
  );
  const [yearOfAward, setYearOfAward] = useState(
    initialData?.details?.yearOfAward ?? "",
  );
  const [yearOfCompletion, setYearOfCompletion] = useState(
    initialData?.details?.yearOfCompletion ?? "",
  );
  const [contractValue, setContractValue] = useState(
    initialData?.details?.contractValue ?? "",
  );
  const [executionScope, setExecutionScope] = useState(
    initialData?.details?.executionScope ?? "",
  );

  // Global Presence
  const [showOnGlobal, setShowOnGlobal] = useState(
    initialData?.showOnGlobal ?? false,
  );
  const [countryId, setCountryId] = useState(initialData?.countryId ?? "");
  const [city, setCity] = useState(initialData?.city ?? "");
  const [longitude, setLongitude] = useState(
    initialData?.longitude != null ? String(initialData.longitude) : "",
  );
  const [latitude, setLatitude] = useState(
    initialData?.latitude != null ? String(initialData.latitude) : "",
  );
  const [globalIndustry, setGlobalIndustry] = useState(
    initialData?.globalIndustry ?? "",
  );
  const [globalStatus, setGlobalStatus] = useState<"completed" | "ongoing">(
    initialData?.globalStatus ?? "completed",
  );

  // Overview
  const [overviewBefore, setOverviewBefore] = useState(
    initialData?.overview.heading.before ?? "",
  );
  const [overviewHighlight, setOverviewHighlight] = useState(
    initialData?.overview.heading.highlight ?? "",
  );
  const [overviewAfter, setOverviewAfter] = useState(
    initialData?.overview.heading.after ?? "",
  );
  const [overviewDescription, setOverviewDescription] = useState(
    initialData?.overview.description ?? "",
  );
  const [overviewImage, setOverviewImage] = useState(
    initialData?.overview.image ?? "",
  );

  // Problem (optional)
  const [includeProblem, setIncludeProblem] = useState(
    Boolean(initialData?.problem),
  );
  const [problemHeading, setProblemHeading] = useState(
    initialData?.problem?.heading ?? "",
  );
  const [problemDescription, setProblemDescription] = useState(
    initialData?.problem?.description ?? "",
  );
  const [problemImage, setProblemImage] = useState(
    initialData?.problem?.image ?? "",
  );

  // Solution (required)
  const [solutionHeading, setSolutionHeading] = useState(
    initialData?.solution.heading ?? "",
  );
  const [solutionDescription, setSolutionDescription] = useState(
    initialData?.solution.description ?? "",
  );
  const [solutionImage, setSolutionImage] = useState(
    initialData?.solution.image ?? "",
  );
  const [solutionPoints, setSolutionPoints] = useState<string[]>(
    initialData?.solution.points ?? [""],
  );

  // Result (optional)
  const [includeResult, setIncludeResult] = useState(
    Boolean(initialData?.result),
  );
  const [resultHeading, setResultHeading] = useState(
    initialData?.result?.heading ?? "",
  );
  const [resultDescription, setResultDescription] = useState(
    initialData?.result?.description ?? "",
  );
  const [resultPoints, setResultPoints] = useState<string[]>(
    initialData?.result?.points ?? [],
  );

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const categorySuggestions = Array.from(
    new Set([
      "PROCESS PLANTS & EPC",
      INNOVATION_SHOWCASE_CATEGORY,
      ...categories,
    ]),
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    if (mode === "create" && !computedSlug) {
      setError("Please enter a valid hero heading to generate the URL slug.");
      setSubmitting(false);
      return;
    }

    const overviewAlt =
      [overviewBefore, overviewHighlight, overviewAfter]
        .filter(Boolean)
        .join(" ")
        .trim() || heroHeading.trim();

    const payload = {
      ...(mode === "create" ? { id: computedSlug } : {}),
      category: category.trim(),
      details: {
        location,
        plant,
        capacity,
        yearOfAward,
        yearOfCompletion,
        contractValue,
        executionScope,
      },
      globalPresence: {
        countryId: countryId.trim() || null,
        city: city.trim() || null,
        longitude: longitude.trim() ? Number(longitude) : null,
        latitude: latitude.trim() ? Number(latitude) : null,
        globalIndustry: globalIndustry.trim() || null,
        globalStatus,
        showOnGlobal,
      },
      hero: {
        eyebrow: initialData?.hero.eyebrow ?? "",
        heading: heroHeading.trim(),
        description: heroDescription.trim(),
        image: heroImage.trim(),
        imageAlt: heroHeading.trim(),
      },
      overview: {
        heading: {
          before: overviewBefore,
          highlight: overviewHighlight,
          after: overviewAfter,
        },
        description: overviewDescription,
        image: overviewImage.trim(),
        imageAlt: overviewAlt,
      },
      problem: includeProblem
        ? {
            heading: problemHeading,
            description: problemDescription,
            image: problemImage.trim(),
            imageAlt: problemHeading.trim() || heroHeading.trim(),
          }
        : null,
      solution: {
        heading: solutionHeading,
        description: solutionDescription,
        image: solutionImage.trim(),
        imageAlt: solutionHeading.trim() || heroHeading.trim(),
        points: solutionPoints.map((p) => p.trim()).filter(Boolean),
      },
      result: includeResult
        ? {
            heading: resultHeading,
            description: resultDescription,
            points: resultPoints.map((p) => p.trim()).filter(Boolean),
          }
        : null,
    };

    try {
      const url =
        mode === "create"
          ? "/api/admin/projects"
          : `/api/admin/projects/${encodeURIComponent(initialData!.id)}`;

      const res = await fetch(url, {
        method: mode === "create" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not save project.");
        return;
      }

      router.push("/admin/projects");
      router.refresh();
    } catch {
      setError("Network error while saving project.");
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

      {/* Classification */}
      <section className="space-y-4 rounded-xl border border-stone-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-stone-900">
            Classification
          </h2>
          {computedSlug && (
            <span className="rounded-md bg-stone-100 px-2.5 py-1 font-mono text-xs text-stone-600">
              /projects/{computedSlug}
            </span>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-700">
            Category <span className="text-red-600">*</span>
          </label>
          <input
            type="text"
            list="project-categories"
            required
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="PROCESS PLANTS & EPC"
            className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
          />
          <datalist id="project-categories">
            {categorySuggestions.map((cat) => (
              <option key={cat} value={cat} />
            ))}
          </datalist>
          <p className="mt-1 text-xs text-stone-500">
            Use &ldquo;{INNOVATION_SHOWCASE_CATEGORY}&rdquo; to feature this
            project on the R&amp;D page.
          </p>
        </div>
      </section>

      {/* Hero */}
      <section className="space-y-4 rounded-xl border border-stone-200 bg-white p-6">
        <h2 className="text-base font-semibold text-stone-900">Hero section</h2>

        <div>
          <label className="block text-sm font-medium text-stone-700">
            Heading <span className="text-red-600">*</span>
          </label>
          <input
            type="text"
            required
            value={heroHeading}
            onChange={(e) => setHeroHeading(e.target.value)}
            placeholder="Project title"
            className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-700">
            Description <span className="text-red-600">*</span>
          </label>
          <textarea
            rows={3}
            required
            value={heroDescription}
            onChange={(e) => setHeroDescription(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-stone-700">
            Hero photo <span className="text-red-600">*</span>
          </label>
          <FileDropzoneField
            kind="image"
            compact
            required
            value={heroImage}
            onChange={setHeroImage}
            alt={heroHeading || "Project hero image"}
            placeholder="/images/projects/..."
            onError={setError}
          />
        </div>
      </section>

      {/* Project Information (optional) */}
      <section className="space-y-4 rounded-xl border border-stone-200 bg-white p-6">
        <div>
          <h2 className="text-base font-semibold text-stone-900">
            Project information (optional)
          </h2>
          <p className="text-xs text-stone-500">
            Leave blank for innovation showcase entries without client specs.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="block text-sm font-medium text-stone-700">
              Location
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Saudi Arabia"
              className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700">
              Plant / facility
            </label>
            <input
              type="text"
              value={plant}
              onChange={(e) => setPlant(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700">
              Capacity
            </label>
            <input
              type="text"
              value={capacity}
              onChange={(e) => setCapacity(e.target.value)}
              placeholder="6,800 TPA"
              className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700">
              Year of award
            </label>
            <input
              type="text"
              value={yearOfAward}
              onChange={(e) => setYearOfAward(e.target.value)}
              placeholder="2018"
              className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700">
              Year of completion
            </label>
            <input
              type="text"
              value={yearOfCompletion}
              onChange={(e) => setYearOfCompletion(e.target.value)}
              placeholder="2019"
              className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700">
              Contract value
            </label>
            <input
              type="text"
              value={contractValue}
              onChange={(e) => setContractValue(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-700">
            Execution scope
          </label>
          <input
            type="text"
            value={executionScope}
            onChange={(e) => setExecutionScope(e.target.value)}
            placeholder="Engineering, Procurement, Fabrication and Site Construction"
            className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
          />
        </div>
      </section>

      {/* Global Presence Map Placement */}
      <section className="space-y-4 rounded-xl border border-stone-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-stone-900">
              Global presence map placement
            </h2>
            <p className="text-xs text-stone-500">
              Pin this project on the interactive map at{" "}
              <code>/global-presence</code>.
            </p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-stone-700">
            <input
              type="checkbox"
              checked={showOnGlobal}
              onChange={(e) => setShowOnGlobal(e.target.checked)}
              className="h-4 w-4 rounded border-stone-300 text-stone-900"
            />
            Show on Global Presence map
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="block text-sm font-medium text-stone-700">
              Country
            </label>
            <select
              value={countryId}
              onChange={(e) => setCountryId(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
            >
              <option value="">— Select country —</option>
              {countries.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.country} ({c.countryCode})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700">
              City (map label)
            </label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Mundra"
              className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700">
              Project status
            </label>
            <select
              value={globalStatus}
              onChange={(e) =>
                setGlobalStatus(e.target.value as "completed" | "ongoing")
              }
              className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
            >
              <option value="completed">Completed</option>
              <option value="ongoing">Ongoing</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700">
              Longitude (X)
            </label>
            <input
              type="number"
              step="any"
              value={longitude}
              onChange={(e) => setLongitude(e.target.value)}
              placeholder="69.721"
              className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700">
              Latitude (Y)
            </label>
            <input
              type="number"
              step="any"
              value={latitude}
              onChange={(e) => setLatitude(e.target.value)}
              placeholder="22.842"
              className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700">
              Map industry tag
            </label>
            <input
              type="text"
              value={globalIndustry}
              onChange={(e) => setGlobalIndustry(e.target.value)}
              placeholder="Hydrogen & New Energy"
              className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Overview */}
      <section className="space-y-4 rounded-xl border border-stone-200 bg-white p-6">
        <h2 className="text-base font-semibold text-stone-900">
          Overview section
        </h2>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-sm font-medium text-stone-700">
              Heading (before) <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              required
              value={overviewBefore}
              onChange={(e) => setOverviewBefore(e.target.value)}
              placeholder="Engineering a"
              className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700">
              Heading (highlighted)
            </label>
            <input
              type="text"
              value={overviewHighlight}
              onChange={(e) => setOverviewHighlight(e.target.value)}
              placeholder="multipurpose reaction facility"
              className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700">
              Heading (after)
            </label>
            <input
              type="text"
              value={overviewAfter}
              onChange={(e) => setOverviewAfter(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-700">
            Overview description <span className="text-red-600">*</span>
          </label>
          <textarea
            rows={3}
            required
            value={overviewDescription}
            onChange={(e) => setOverviewDescription(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-stone-700">
            Overview image (optional, defaults to hero image)
          </label>
          <FileDropzoneField
            kind="image"
            compact
            value={overviewImage}
            onChange={setOverviewImage}
            alt={heroHeading || "Overview image"}
            placeholder="/images/projects/..."
            onError={setError}
          />
        </div>
      </section>

      {/* Challenges (optional) */}
      <section className="space-y-4 rounded-xl border border-stone-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-stone-900">
              Challenges section
            </h2>
            <p className="text-xs text-stone-500">
              Optional. Hidden on the public page when disabled.
            </p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-stone-700">
            <input
              type="checkbox"
              checked={includeProblem}
              onChange={(e) => setIncludeProblem(e.target.checked)}
              className="h-4 w-4 rounded border-stone-300 text-stone-900"
            />
            Include challenges
          </label>
        </div>

        {includeProblem && (
          <div className="space-y-4 pt-2">
            <div>
              <label className="block text-sm font-medium text-stone-700">
                Heading <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                required
                value={problemHeading}
                onChange={(e) => setProblemHeading(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700">
                Description <span className="text-red-600">*</span>
              </label>
              <textarea
                rows={3}
                required
                value={problemDescription}
                onChange={(e) => setProblemDescription(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-stone-700">
                Section image (optional)
              </label>
              <FileDropzoneField
                kind="image"
                compact
                value={problemImage}
                onChange={setProblemImage}
                alt={problemHeading || "Challenges image"}
                placeholder="/images/projects/..."
                onError={setError}
              />
            </div>
          </div>
        )}
      </section>

      {/* Solution (required) */}
      <section className="space-y-4 rounded-xl border border-stone-200 bg-white p-6">
        <h2 className="text-base font-semibold text-stone-900">
          Solution section
        </h2>

        <div>
          <label className="block text-sm font-medium text-stone-700">
            Heading <span className="text-red-600">*</span>
          </label>
          <input
            type="text"
            required
            value={solutionHeading}
            onChange={(e) => setSolutionHeading(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-700">
            Description <span className="text-red-600">*</span>
          </label>
          <textarea
            rows={3}
            required
            value={solutionDescription}
            onChange={(e) => setSolutionDescription(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
          />
        </div>

        <PointsEditor
          label="Solution points"
          points={solutionPoints}
          onChange={setSolutionPoints}
        />

        <div>
          <label className="mb-1.5 block text-sm font-medium text-stone-700">
            Section image (optional)
          </label>
          <FileDropzoneField
            kind="image"
            compact
            value={solutionImage}
            onChange={setSolutionImage}
            alt={solutionHeading || "Solution image"}
            placeholder="/images/projects/..."
            onError={setError}
          />
        </div>
      </section>

      {/* Results (optional) */}
      <section className="space-y-4 rounded-xl border border-stone-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-stone-900">
              Results section
            </h2>
            <p className="text-xs text-stone-500">
              Optional. Hidden on the public page when disabled.
            </p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-stone-700">
            <input
              type="checkbox"
              checked={includeResult}
              onChange={(e) => setIncludeResult(e.target.checked)}
              className="h-4 w-4 rounded border-stone-300 text-stone-900"
            />
            Include results
          </label>
        </div>

        {includeResult && (
          <div className="space-y-4 pt-2">
            <div>
              <label className="block text-sm font-medium text-stone-700">
                Heading <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                required
                value={resultHeading}
                onChange={(e) => setResultHeading(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700">
                Description <span className="text-red-600">*</span>
              </label>
              <textarea
                rows={3}
                required
                value={resultDescription}
                onChange={(e) => setResultDescription(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
              />
            </div>

            <PointsEditor
              label="Result points"
              points={resultPoints}
              onChange={setResultPoints}
            />
          </div>
        )}
      </section>

      <div className="flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={() => router.push("/admin/projects")}
          className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50"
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
              ? "Create project"
              : "Save changes"}
        </button>
      </div>
    </form>
  );
}