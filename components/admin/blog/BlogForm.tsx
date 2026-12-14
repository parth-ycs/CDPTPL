"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Flame, ImagePlus, Loader2, Trash2, UploadCloud } from "lucide-react";
import type { Blog } from "@/lib/db/queries/blogs";
import RichTextEditor from "@/components/ui/RichTextEditor";

type Props = {
  mode: "create" | "edit";
  blog?: Blog;
};

const slugify = (s: string) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const inputClass =
  "mt-1 w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-stone-900 focus:ring-1 focus:ring-stone-900 disabled:bg-stone-100 disabled:text-stone-500";

export default function BlogForm({ mode, blog }: Props) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [values, setValues] = useState({
    id: blog?.id ?? "",
    title: blog?.title ?? "",
    excerpt: blog?.excerpt ?? "",
    publishedAt: (blog?.publishedAt ?? new Date().toISOString()).slice(0, 10),
    image: blog?.image ?? "",
    imageAlt: blog?.imageAlt ?? "",
    isTrending: blog?.isTrending ?? false,
    content: blog?.content ?? "",
  });

  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const set = <K extends keyof typeof values>(
    key: K,
    value: (typeof values)[K],
  ) => setValues((v) => ({ ...v, [key]: value }));

  function onTitleChange(title: string) {
    setValues((v) => ({
      ...v,
      title,
      id: slugTouched ? v.id : slugify(title),
    }));
  }

  async function uploadFile(file: File) {
    setUploading(true);
    setError("");
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.url) {
        set("image", data.url);
      } else {
        setError(data?.error ?? "Image upload failed");
      }
    } catch {
      setError("Network error while uploading image.");
    } finally {
      setUploading(false);
    }
  }

  async function onImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    await uploadFile(file);
    e.target.value = "";
  }

  async function onDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) await uploadFile(file);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!values.content.trim()) {
      setError("Blog content cannot be empty.");
      return;
    }

    setSaving(true);
    setError("");

    const { id, ...fields } = values;
    const res =
      mode === "create"
        ? await fetch("/api/admin/blogs", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id, ...fields }),
          })
        : await fetch(`/api/admin/blogs/${blog!.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(fields),
          });

    if (res.ok) {
      router.push("/admin/blogs");
      router.refresh();
      return;
    }
    const data = await res.json().catch(() => null);
    setError(data?.error ?? "Couldn't save the blog. Try again.");
    setSaving(false);
  }

  return (
    <form onSubmit={onSubmit} className="max-w-3xl space-y-6">
      {/* Title & Slug */}
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-medium">
          Title
          <input
            required
            value={values.title}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder="e.g. Future of Green Hydrogen in EPC"
            className={inputClass}
          />
        </label>

        <label className="block text-sm font-medium">
          Slug (URL path)
          <input
            required
            value={values.id}
            disabled={mode === "edit"}
            onChange={(e) => {
              setSlugTouched(true);
              set("id", e.target.value);
            }}
            className={inputClass}
          />
          {mode === "edit" && (
            <span className="mt-1 block text-xs font-normal text-stone-500">
              Slug cannot be changed after creation.
            </span>
          )}
        </label>
      </div>

      {/* Excerpt */}
      <label className="block text-sm font-medium">
        Excerpt (short summary)
        <textarea
          required
          rows={3}
          value={values.excerpt}
          onChange={(e) => set("excerpt", e.target.value)}
          placeholder="A short summary shown on blog listing cards…"
          className={inputClass}
        />
      </label>

      {/* Published Date & Trending Toggle */}
      <div className="grid gap-5 sm:grid-cols-2 sm:items-end">
        <label className="block text-sm font-medium">
          Published on
          <input
            required
            type="date"
            value={values.publishedAt}
            onChange={(e) => set("publishedAt", e.target.value)}
            className={inputClass}
          />
        </label>

        <div className="flex items-center justify-between rounded-lg border border-stone-200 bg-stone-50/80 px-4 py-2.5">
          <div className="flex items-center gap-2.5">
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-md ${
                values.isTrending
                  ? "bg-amber-100 text-amber-600"
                  : "bg-stone-200/70 text-stone-500"
              }`}
            >
              <Flame className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-medium text-stone-900">
                Trending Article
              </p>
              <p className="text-xs text-stone-500">
                Pin to the Trending sidebar on /blogs
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={values.isTrending}
            onClick={() => set("isTrending", !values.isTrending)}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-stone-900 focus:ring-offset-2 ${
              values.isTrending ? "bg-stone-900" : "bg-stone-300"
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ${
                values.isTrending ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </button>
        </div>
      </div>

      {/* Cover Image Upload UI */}
      <fieldset className="space-y-4 rounded-xl border border-stone-200 bg-white p-5">
        <legend className="px-1.5 text-sm font-semibold text-stone-900">
          Cover image
        </legend>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={onImageChange}
          disabled={uploading}
          className="hidden"
        />

        {values.image ? (
          <div className="overflow-hidden rounded-lg border border-stone-200 bg-stone-50">
            <div className="relative aspect-[16/9] max-h-64 w-full bg-stone-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={values.image}
                alt={values.imageAlt || "Cover preview"}
                className="h-full w-full object-cover"
              />
              {uploading && (
                <div className="absolute inset-0 flex items-center justify-center bg-white/80 backdrop-blur-xs">
                  <Loader2 className="h-6 w-6 animate-spin text-stone-800" />
                </div>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-200 bg-white px-3.5 py-2.5">
              <span className="max-w-xs truncate font-mono text-xs text-stone-500">
                {values.image}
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
                  onClick={() => set("image", "")}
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
            onDrop={onDrop}
            onClick={() => !uploading && fileInputRef.current?.click()}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-6 py-8 text-center transition-colors ${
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
                  JPG, PNG, WebP or GIF (max 5 MB)
                </p>
              </>
            )}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-xs font-medium text-stone-700">
            Or paste image path / URL
            <input
              required
              value={values.image}
              onChange={(e) => set("image", e.target.value)}
              placeholder="/api/uploads/..."
              className={inputClass}
            />
          </label>

          <label className="block text-xs font-medium text-stone-700">
            Image alt text (accessibility & SEO)
            <input
              required
              value={values.imageAlt}
              onChange={(e) => set("imageAlt", e.target.value)}
              placeholder="Describe the cover image"
              className={inputClass}
            />
          </label>
        </div>
      </fieldset>

      {/* Rich Text Content */}
      <div>
        <span className="block text-sm font-medium">Content</span>
        <RichTextEditor
          value={values.content}
          onChange={(val) => set("content", val)}
        />
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      <div className="flex gap-3">
        <button
          disabled={saving || uploading}
          className="rounded-md bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-700 disabled:opacity-50"
        >
          {saving
            ? "Saving…"
            : mode === "create"
              ? "Create blog"
              : "Save changes"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/blogs")}
          className="rounded-md border border-stone-300 px-4 py-2 text-sm font-medium hover:bg-stone-100"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}