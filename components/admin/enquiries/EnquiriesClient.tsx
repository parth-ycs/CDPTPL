"use client";

import { useMemo, useState } from "react";
import {
  Briefcase,
  Building2,
  Check,
  Mail,
  MapPin,
  Phone,
  Search,
  Trash2,
} from "lucide-react";
import type { ContactEnquiryRecord } from "@/lib/db/queries/enquiries";
import type { EnquiryStatus } from "@/lib/validation/enquiries";

const STATUS_META: Record<EnquiryStatus, { label: string; badge: string }> = {
  new: {
    label: "New",
    badge: "bg-blue-100 text-blue-800 border-blue-200",
  },
  in_progress: {
    label: "In Progress",
    badge: "bg-amber-100 text-amber-800 border-amber-200",
  },
  replied: {
    label: "Replied",
    badge: "bg-emerald-100 text-emerald-800 border-emerald-200",
  },
  closed: {
    label: "Closed",
    badge: "bg-stone-100 text-stone-600 border-stone-200",
  },
};

export default function EnquiriesClient({
  initialEnquiries,
}: {
  initialEnquiries: ContactEnquiryRecord[];
}) {
  const [enquiries, setEnquiries] = useState(initialEnquiries);
  const [statusFilter, setStatusFilter] = useState<"all" | EnquiryStatus>("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(
    initialEnquiries[0]?.id ?? null,
  );
  const [notesDraft, setNotesDraft] = useState(
    initialEnquiries[0]?.adminNotes ?? "",
  );
  const [savingNotes, setSavingNotes] = useState(false);
  const [notesSaved, setNotesSaved] = useState(false);

  const counts = useMemo(() => {
    const map = {
      all: enquiries.length,
      new: 0,
      in_progress: 0,
      replied: 0,
      closed: 0,
    };
    for (const e of enquiries) map[e.status]++;
    return map;
  }, [enquiries]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return enquiries.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (!term) return true;
      return [
        item.name,
        item.designation,
        item.company,
        item.companyAddress,
        item.email,
        ...item.technologies,
        ...item.products,
        item.message,
      ]
        .join(" ")
        .toLowerCase()
        .includes(term);
    });
  }, [enquiries, query, statusFilter]);

  const selected = useMemo(
    () => enquiries.find((e) => e.id === selectedId) ?? null,
    [enquiries, selectedId],
  );

  function selectEnquiry(item: ContactEnquiryRecord) {
    setSelectedId(item.id);
    setNotesDraft(item.adminNotes);
    setNotesSaved(false);
  }

  async function changeStatus(id: string, status: EnquiryStatus) {
    setEnquiries((prev) =>
      prev.map((e) => (e.id === id ? { ...e, status } : e)),
    );
    await fetch(`/api/admin/enquiries/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
  }

  async function saveNotes() {
    if (!selected) return;
    setSavingNotes(true);
    setNotesSaved(false);
    const res = await fetch(`/api/admin/enquiries/${selected.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ adminNotes: notesDraft }),
    });
    if (res.ok) {
      setEnquiries((prev) =>
        prev.map((e) =>
          e.id === selected.id ? { ...e, adminNotes: notesDraft } : e,
        ),
      );
      setNotesSaved(true);
    }
    setSavingNotes(false);
  }

  async function handleDelete(item: ContactEnquiryRecord) {
    if (!window.confirm(`Delete enquiry from ${item.name}?`)) {
      return;
    }
    const res = await fetch(`/api/admin/enquiries/${item.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      const remaining = enquiries.filter((e) => e.id !== item.id);
      setEnquiries(remaining);
      if (selectedId === item.id) {
        const next = remaining[0] ?? null;
        setSelectedId(next?.id ?? null);
        setNotesDraft(next?.adminNotes ?? "");
      }
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-stone-900">Enquiries</h1>
          <p className="mt-1 text-sm text-stone-500">
            View and respond to customer and partner enquiries from the contact form.
          </p>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, company, technology, product…"
            className="w-full rounded-lg border border-stone-300 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-stone-900"
          />
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {(["all", "new", "in_progress", "replied", "closed"] as const).map(
          (key) => (
            <button
              key={key}
              type="button"
              onClick={() => setStatusFilter(key)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                statusFilter === key
                  ? "border-stone-900 bg-stone-900 text-white"
                  : "border-stone-200 bg-white text-stone-600 hover:border-stone-400"
              }`}
            >
              {key === "all" ? "All" : STATUS_META[key].label} ({counts[key]})
            </button>
          ),
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-stone-300 bg-white p-12 text-center text-sm text-stone-500">
          No enquiries match your current filter.
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left: Inbox List */}
          <div className="divide-y divide-stone-200 overflow-hidden rounded-xl border border-stone-200 bg-white lg:col-span-5">
            {filtered.map((item) => {
              const active = item.id === selected?.id;
              const selectionSummary = [
                item.technologies.length > 0
                  ? `${item.technologies.length} tech`
                  : null,
                item.products.length > 0
                  ? `${item.products.length} product${item.products.length > 1 ? "s" : ""}`
                  : null,
              ]
                .filter(Boolean)
                .join(" · ");

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectEnquiry(item)}
                  className={`block w-full px-4 py-3.5 text-left transition-colors ${
                    active ? "bg-stone-100" : "hover:bg-stone-50"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-stone-900">
                        {item.name}
                      </p>
                      <p className="truncate text-xs text-stone-600">
                        {item.company}
                        {item.designation ? ` · ${item.designation}` : ""}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-medium ${STATUS_META[item.status].badge}`}
                    >
                      {STATUS_META[item.status].label}
                    </span>
                  </div>

                  {selectionSummary && (
                    <p className="mt-1 text-[11px] font-medium text-blue-700">
                      {selectionSummary}
                    </p>
                  )}

                  {item.message && (
                    <p className="mt-1 line-clamp-2 text-xs text-stone-500">
                      {item.message}
                    </p>
                  )}

                  <p className="mt-1.5 text-[11px] text-stone-400">
                    {new Date(item.createdAt).toLocaleString("en-IN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Right: Detail View */}
          {selected && (
            <div className="space-y-5 rounded-xl border border-stone-200 bg-white p-6 lg:sticky lg:top-6 lg:col-span-7">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-200 pb-4">
                <div>
                  <h2 className="text-lg font-semibold text-stone-900">
                    {selected.name}
                  </h2>
                  <p className="text-sm text-stone-500">
                    Submitted{" "}
                    {new Date(selected.createdAt).toLocaleString("en-IN", {
                      dateStyle: "full",
                      timeStyle: "short",
                    })}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    aria-label="Enquiry status"
                    value={selected.status}
                    onChange={(e) =>
                      changeStatus(selected.id, e.target.value as EnquiryStatus)
                    }
                    className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-800 outline-none focus:border-stone-900"
                  >
                    <option value="new">New</option>
                    <option value="in_progress">In Progress</option>
                    <option value="replied">Replied</option>
                    <option value="closed">Closed</option>
                  </select>

                  <a
                    href={`mailto:${selected.email}?subject=${encodeURIComponent(
                      `Re: Your Enquiry with Chemdist Group (${selected.company})`,
                    )}`}
                    onClick={() => {
                      if (selected.status === "new") {
                        changeStatus(selected.id, "replied");
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-stone-800"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    Reply via Email
                  </a>

                  <button
                    type="button"
                    onClick={() => handleDelete(selected)}
                    title="Delete enquiry"
                    className="inline-flex items-center justify-center rounded-lg border border-red-200 bg-red-50 p-1.5 text-red-700 hover:bg-red-100"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Contact Metadata Grid */}
              <div className="grid gap-3 rounded-lg bg-stone-50 p-4 text-sm sm:grid-cols-2">
                <div className="flex items-center gap-2 text-stone-700">
                  <Building2 className="h-4 w-4 shrink-0 text-stone-400" />
                  <span>{selected.company}</span>
                </div>
                {selected.designation && (
                  <div className="flex items-center gap-2 text-stone-700">
                    <Briefcase className="h-4 w-4 shrink-0 text-stone-400" />
                    <span>{selected.designation}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-stone-700">
                  <Mail className="h-4 w-4 shrink-0 text-stone-400" />
                  <a
                    href={`mailto:${selected.email}`}
                    className="truncate text-blue-700 hover:underline"
                  >
                    {selected.email}
                  </a>
                </div>
                <div className="flex items-center gap-2 text-stone-700">
                  <Phone className="h-4 w-4 shrink-0 text-stone-400" />
                  <a
                    href={`tel:${selected.countryCode}${selected.mobile.replace(/\s+/g, "")}`}
                    className="hover:underline"
                  >
                    {selected.countryCode} {selected.mobile}
                  </a>
                </div>
                {selected.companyAddress && (
                  <div className="flex items-center gap-2 text-stone-700 sm:col-span-2">
                    <MapPin className="h-4 w-4 shrink-0 text-stone-400" />
                    <span>{selected.companyAddress}</span>
                  </div>
                )}
              </div>

              {/* Selected Technologies */}
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                  Technologies ({selected.technologies.length})
                </h3>
                {selected.technologies.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {selected.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-900"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="mt-1 text-xs text-stone-400">
                    No technologies selected
                  </p>
                )}
              </div>

              {/* Selected Products */}
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                  Products ({selected.products.length})
                </h3>
                {selected.products.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {selected.products.map((prod) => (
                      <span
                        key={prod}
                        className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-900"
                      >
                        {prod}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="mt-1 text-xs text-stone-400">
                    No products selected
                  </p>
                )}
              </div>

              {/* Notes / Comments */}
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                  Notes / Comments
                </h3>
                <div
                  data-lenis-prevent
                  className="mt-2 max-h-48 overflow-y-auto whitespace-pre-wrap rounded-lg border border-stone-200 bg-white p-4 text-sm leading-relaxed text-stone-800"
                >
                  {selected.message || (
                    <span className="text-stone-400">No notes provided.</span>
                  )}
                </div>
              </div>

              {/* Internal Admin Notes */}
              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="enquiry-notes"
                    className="text-xs font-semibold uppercase tracking-wider text-stone-500"
                  >
                    Internal Admin Notes
                  </label>
                  {notesSaved && (
                    <span className="inline-flex items-center gap-1 text-xs text-emerald-700">
                      <Check className="h-3.5 w-3.5" /> Saved
                    </span>
                  )}
                </div>
                <textarea
                  id="enquiry-notes"
                  rows={3}
                  data-lenis-prevent
                  value={notesDraft}
                  onChange={(e) => {
                    setNotesDraft(e.target.value);
                    setNotesSaved(false);
                  }}
                  placeholder="Add follow-up notes, assigned engineer, or quote reference…"
                  className="mt-2 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-stone-900"
                />
                <div className="mt-2 flex justify-end">
                  <button
                    type="button"
                    disabled={savingNotes}
                    onClick={saveNotes}
                    className="rounded-lg border border-stone-300 bg-white px-3.5 py-1.5 text-xs font-medium text-stone-800 hover:bg-stone-50 disabled:opacity-50"
                  >
                    {savingNotes ? "Saving…" : "Save notes"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}