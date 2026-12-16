"use client";

import { useRef, useState } from "react";
import {
  FileText,
  ImagePlus,
  Loader2,
  Trash2,
  Upload,
  UploadCloud,
} from "lucide-react";

type Props = {
  value: string;
  onChange: (url: string, meta?: { fileName: string; ext?: string }) => void;
  kind?: "image" | "document";
  accept?: string;
  alt?: string;
  placeholder?: string;
  hint?: string;
  required?: boolean;
  showUrlInput?: boolean;
  compact?: boolean;
  onError?: (msg: string | null) => void;
};

const inputClass =
  "mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 outline-none focus:border-stone-900 focus:ring-1 focus:ring-stone-900 disabled:bg-stone-100 disabled:text-stone-500";

export default function FileDropzoneField({
  value,
  onChange,
  kind = "image",
  accept = kind === "image"
    ? "image/jpeg,image/png,image/webp,image/gif"
    : "application/pdf,.doc,.docx,.xls,.xlsx,image/*",
  alt = "Uploaded preview",
  placeholder = kind === "image" ? "/images/..." : "/api/uploads/...",
  hint = kind === "image"
    ? "Recommended 16:10 landscape · JPG, PNG, WebP or GIF (max 5 MB)"
    : "PDF, DOC, DOCX, XLS, XLSX or image",
  required = false,
  showUrlInput = true,
  compact = false,
  onError,
}: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  async function uploadFile(file: File) {
    setUploading(true);
    onError?.(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.url) {
        const msg = data.error || "File upload failed.";
        if (onError) onError(msg);
        else alert(msg);
        return;
      }
      const ext = file.name.split(".").pop()?.toUpperCase();
      onChange(data.url, { fileName: file.name, ext });
    } catch {
      const msg = "Network error while uploading file.";
      if (onError) onError(msg);
      else alert(msg);
    } finally {
      setUploading(false);
    }
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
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

  return (
    <div className="space-y-3">
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        onChange={handleFileChange}
        disabled={uploading}
        className="hidden"
      />

      {value ? (
        kind === "image" ? (
          <div className="overflow-hidden rounded-lg border border-stone-200 bg-stone-50">
            <div
              className={`relative w-full bg-stone-100 ${
                compact ? "aspect-[16/9] max-h-44" : "aspect-[16/10]"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={value}
                alt={alt}
                className="h-full w-full object-cover"
              />
              {uploading && (
                <div className="absolute inset-0 flex items-center justify-center bg-white/80 backdrop-blur-xs">
                  <Loader2 className="h-6 w-6 animate-spin text-stone-800" />
                </div>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-200 bg-white px-3.5 py-2.5">
              <span className="max-w-[220px] truncate font-mono text-xs text-stone-500">
                {value}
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
                  onClick={() => onChange("")}
                  className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100 disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-stone-200 bg-white px-3.5 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-stone-100 text-stone-700">
                {uploading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <FileText className="h-5 w-5" />
                )}
              </div>
              <span className="max-w-[260px] truncate font-mono text-xs text-stone-600">
                {value}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-md border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50 disabled:opacity-50"
              >
                <Upload className="h-3.5 w-3.5" />
                Replace
              </button>
              <button
                type="button"
                disabled={uploading}
                onClick={() => onChange("")}
                className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100 disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </button>
            </div>
          </div>
        )
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          onClick={() => !uploading && fileInputRef.current?.click()}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-6 text-center transition-colors ${
            compact ? "py-6" : "py-10"
          } ${
            dragActive
              ? "border-stone-900 bg-stone-100"
              : "border-stone-300 bg-stone-50/60 hover:border-stone-400 hover:bg-stone-50"
          }`}
        >
          {uploading ? (
            <>
              <Loader2 className="h-8 w-8 animate-spin text-stone-700" />
              <p className="mt-2 text-sm font-medium text-stone-700">
                Uploading {kind === "image" ? "image" : "file"}…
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
              <p className="mt-1 text-xs text-stone-500">{hint}</p>
            </>
          )}
        </div>
      )}

      {showUrlInput && (
        <div>
          <label className="block text-xs font-medium text-stone-700">
            Or paste {kind === "image" ? "image" : "file"} path / URL{" "}
            {required && "*"}
          </label>
          <input
            type="text"
            required={required}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className={inputClass}
          />
        </div>
      )}
    </div>
  );
}