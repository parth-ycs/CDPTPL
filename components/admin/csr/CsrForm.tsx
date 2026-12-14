"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Loader2, Trash2, UploadCloud } from "lucide-react";

import type { CSRInitiativeRecord } from "@/data/csr";

type Props = {
  mode: "create" | "edit";
  initialData?: CSRInitiativeRecord;
};

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const inputClass =
  "mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 outline-none focus:border-stone-900 focus:ring-1 focus:ring-stone-900 disabled:bg-stone-100 disabled:text-stone-500";

export default function CsrForm({ mode, initialData }: Props) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [id, setId] = useState(initialData?.id ?? "");
  const [idTouched, setIdTouched] = useState(mode === "edit");
  const [title, setTitle] = useState(initialData?.title ?? "");
  const [description, setDescription] = useState(
    initialData?.description ?? "",
  );
  const [image, setImage] = useState(initialData?.image ?? "");
  const [imageAlt, setImageAlt] = useState(initialData?.imageAlt ?? "");

  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function uploadFile(file: File) {
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.url) {
        setError(data.error || "Image upload failed.");
        return;
      }
      setImage(data.url);
      if (!imageAlt && title) setImageAlt(title);
    } catch {
      setError("Network error while uploading image.");
    } finally {
      setUploading(false);
    }
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    await uploadFile(file);
    e.target.value = "";
  }

  async function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) await uploadFile(file);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const payload = {
      ...(mode === "create" ? { id: id.trim() } : {}),
      title,
      description,
      image,
      imageAlt,
    };

    try {
      const endpoint =
        mode === "create"
          ? "/api/admin/csr"
          : `/api/admin/csr/${encodeURIComponent(initialData!.id)}`;

      const res = await fetch(endpoint, {
        method: mode === "create" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not save CSR initiative.");
        return;
      }

      router.push("/admin/csr");
      router.refresh();
    } catch {
      setError("Network error while saving CSR initiative.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="w-full space-y-6 pb-8">
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left column: Initiative details */}
        <section className="space-y-4 rounded-xl border border-stone-200 bg-white p-6 lg:col-span-7">
          <h2 className="text-base font-semibold text-stone-900">
            Initiative details
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-stone-700">
                Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (mode === "create" && !idTouched) {
                    setId(slugify(e.target.value));
                  }
                }}
                placeholder="Team Chemdist Celebrates World Environment Day!"
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700">
                Slug / ID *
              </label>
              <input
                type="text"
                required
                disabled={mode === "edit"}
                value={id}
                onChange={(e) => {
                  setIdTouched(true);
                  setId(e.target.value);
                }}
                placeholder="world-environment-day"
                className={inputClass}
              />
              {mode === "edit" && (
                <span className="mt-1 block text-xs text-stone-500">
                  Slug cannot be changed after creation.
                </span>
              )}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="csr-description"
                className="block text-sm font-medium text-stone-700"
              >
                Description *
              </label>
              <span className="text-xs text-stone-400">
                {description.length} characters
              </span>
            </div>
            <textarea
              id="csr-description"
              rows={10}
              required
              data-lenis-prevent
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the initiative, community impact, and key highlights…"
              className={`${inputClass} min-h-[210px] max-h-[400px] overflow-y-auto resize-y leading-relaxed`}
            />
          </div>
        </section>

        {/* Right column: Initiative photo + actions */}
        <div className="space-y-6 lg:sticky lg:top-6 lg:col-span-5">
          <fieldset className="space-y-4 rounded-xl border border-stone-200 bg-white p-6">
            <legend className="px-1.5 text-base font-semibold text-stone-900">
              Initiative photo
            </legend>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleImageUpload}
              disabled={uploading}
              className="hidden"
            />

            {image ? (
              <div className="overflow-hidden rounded-lg border border-stone-200 bg-stone-50">
                <div className="relative aspect-[16/10] w-full bg-stone-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={image}
                    alt={imageAlt || "CSR initiative preview"}
                    className="h-full w-full object-cover"
                  />
                  {uploading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-white/80 backdrop-blur-xs">
                      <Loader2 className="h-6 w-6 animate-spin text-stone-800" />
                    </div>
                  )}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-200 bg-white px-3.5 py-2.5">
                  <span className="max-w-[180px] truncate font-mono text-xs text-stone-500">
                    {image}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={uploading}
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-md border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50 disabled:opacity-50"
                    >
                      <ImagePlus className="h-3.5 w-3.5" />
                      Replace
                    </button>
                    <button
                      type="button"
                      disabled={uploading}
                      onClick={() => setImage("")}
                      className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDrop}
                onClick={() => !uploading && fileInputRef.current?.click()}
                className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-6 py-10 text-center transition-colors ${
                  dragActive
                    ? "border-stone-900 bg-stone-100"
                    : "border-stone-300 bg-stone-50/60 hover:border-stone-400 hover:bg-stone-50"
                }`}
              >
                {uploading ? (
                  <>
                    <Loader2 className="h-8 w-8 animate-spin text-stone-700" />
                    <p className="mt-2 text-sm font-medium text-stone-700">
                      Uploading image…
                    </p>
                  </>
                ) : (
                  <>
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-xs ring-1 ring-stone-200">
                      <UploadCloud className="h-5 w-5 text-stone-700" />
                    </div>
                    <p className="mt-3 text-sm font-medium text-stone-900">
                      Click to upload or drag and drop
                    </p>
                    <p className="mt-1 text-xs text-stone-500">
                      Recommended 16:10 landscape · JPG, PNG, WebP or GIF (max 5 MB)
                    </p>
                  </>
                )}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-stone-700">
                  Or paste image path / URL *
                </label>
                <input
                  type="text"
                  required
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="/images/csr/..."
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700">
                  Image alt text *
                </label>
                <input
                  type="text"
                  required
                  value={imageAlt}
                  onChange={(e) => setImageAlt(e.target.value)}
                  placeholder="Describe the photo"
                  className={inputClass}
                />
              </div>
            </div>
          </fieldset>

          <div className="flex items-center justify-end gap-3 rounded-xl border border-stone-200 bg-white px-6 py-4">
            <button
              type="button"
              onClick={() => router.push("/admin/csr")}
              className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || uploading}
              className="rounded-lg bg-stone-900 px-5 py-2 text-sm font-medium text-white hover:bg-stone-800 disabled:opacity-50"
            >
              {submitting
                ? "Saving…"
                : mode === "create"
                  ? "Create initiative"
                  : "Save changes"}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}