"use client";

import { useAdminToast } from "@/components/admin/AdminToast";
import type { AdminDestinationSuggestion } from "@/lib/suggestion-db";
import { useState } from "react";

type StatusOption = AdminDestinationSuggestion["status"];

const statusLabels: Record<StatusOption, string> = {
  pending: "მოთხოვნილი",
  planned: "იგეგმება",
  added: "დამატებული",
  archived: "დაარქივებული",
};

export default function StoredSuggestionList({
  initialSuggestions,
}: {
  initialSuggestions: AdminDestinationSuggestion[];
}) {
  const { toast } = useAdminToast();
  const [items, setItems] =
    useState<AdminDestinationSuggestion[]>(initialSuggestions);
  const [filter, setFilter] = useState<"all" | StatusOption>("all");

  const filtered = items.filter(
    (item) => filter === "all" || item.status === filter,
  );

  async function handleStatusChange(id: string, nextStatus: StatusOption) {
    try {
      const res = await fetch(`/api/admin/suggestions/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) {
        toast.error("სტატუსის განახლება ვერ მოხერხდა.");
        return;
      }
      setItems((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, status: nextStatus } : item,
        ),
      );
      toast.success("სტატუსი განახლდა.");
    } catch {
      toast.error("შეცდომა სერვერთან დაკავშირებისას.");
    }
  }

  async function handleDelete(id: string) {
    try {
      const res = await fetch(`/api/admin/suggestions/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        toast.error("წაშლა ვერ მოხერხდა.");
        return;
      }
      setItems((prev) => prev.filter((item) => item.id !== id));
      toast.success("შეთავაზება წაიშალა.");
    } catch {
      toast.error("შეცდომა წაშლისას.");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {(["all", "pending", "planned", "added", "archived"] as const).map(
          (key) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`rounded-xl px-3.5 py-2 text-[14px] font-semibold transition-colors ${
                filter === key
                  ? "bg-[#DC2626] text-white"
                  : "border border-black/15 bg-white text-black/80 hover:bg-black/5"
              }`}
            >
              {key === "all" ? `ყველა (${items.length})` : statusLabels[key]}
            </button>
          ),
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-black/10 bg-white p-8 text-center text-[16px] text-black/65">
          შეთავაზებები ჯერ არ არის.
        </div>
      ) : (
        <ul className="space-y-3">
          {filtered.map((item) => (
            <li
              key={item.id}
              className="rounded-2xl border border-black/10 bg-white p-5 shadow-xs"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-[12px] font-semibold">
                    <span className="rounded-full bg-[#0f4f4f]/10 px-2.5 py-0.5 uppercase text-[#0f4f4f]">
                      {item.kind === "tour" ? "ტური" : "ექსკურსია"}
                    </span>
                    <span className="rounded-full bg-black/5 px-2.5 py-0.5 text-black/75">
                      რეგიონი: {item.region}
                    </span>
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-amber-900">
                      ხმა: {item.votes}
                    </span>
                  </div>

                  <p className="font-afacad text-2xl font-semibold text-black">
                    {item.locationName}
                  </p>
                  <p className="whitespace-pre-line text-[15px] text-black/80">
                    {item.description}
                  </p>
                  <p className="text-[13px] text-black/60">
                    ავტორი: {item.authorName}
                    {item.authorEmail ? ` (${item.authorEmail})` : ""} · გასვლა:{" "}
                    {item.startCity}
                  </p>
                  {item.mapLat !== null && item.mapLng !== null ? (
                    <a
                      href={`https://www.google.com/maps?q=${item.mapLat},${item.mapLng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block text-[13px] font-semibold text-[#DC2626] hover:underline"
                    >
                      Google Maps ({item.mapLat}, {item.mapLng}) →
                    </a>
                  ) : null}
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <select
                    aria-label="სტატუსი"
                    value={item.status}
                    onChange={(e) =>
                      handleStatusChange(item.id, e.target.value as StatusOption)
                    }
                    className="rounded-xl border border-black/15 bg-[#fafcfb] px-3 py-2 text-[14px] font-medium"
                  >
                    {(
                      Object.entries(statusLabels) as Array<[StatusOption, string]>
                    ).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="rounded-xl border border-red-200 px-3 py-2 text-[14px] font-medium text-red-700 hover:bg-red-50"
                  >
                    წაშლა
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
