"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function DeleteSbuButton({
  slug,
  name,
  solutionsCount,
}: {
  slug: string;
  name: string;
  solutionsCount: number;
}) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    const warning =
      solutionsCount > 0
        ? `Delete SBU "${name}" AND its ${solutionsCount} solution(s)? This cannot be undone.`
        : `Delete SBU "${name}"? This cannot be undone.`;
    if (!confirm(warning)) return;

    setDeleting(true);
    try {
      const res = await fetch(
        `/api/admin/sbus/${encodeURIComponent(slug)}`,
        { method: "DELETE" },
      );
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        alert(data.error || "Failed to delete SBU.");
        return;
      }
      router.refresh();
    } catch {
      alert("Network error while deleting SBU.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={deleting}
      className="text-red-600 hover:text-red-800 disabled:opacity-50"
    >
      {deleting ? "Deleting…" : "Delete"}
    </button>
  );
}