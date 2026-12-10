"use client";

import { useAdminToast } from "@/components/admin/AdminToast";
import { routing } from "@/i18n/routing";
import { excursionDurationLabels } from "@/lib/admin-form-options";
import type { StoredExcursionRecord } from "@/lib/admin-types";
import { Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

export default function StoredExcursionList({
  initialExcursions,
}: {
  initialExcursions: StoredExcursionRecord[];
}) {
  const router = useRouter();
  const { toast, confirm } = useAdminToast();
  const [excursions, setExcursions] = useState(initialExcursions);
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const filteredExcursions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return excursions;
    return excursions.filter(
      (item) =>
        item.id.toLowerCase().includes(q) ||
        item.content.ka.title.toLowerCase().includes(q) ||
        item.content.en.title.toLowerCase().includes(q),
    );
  }, [excursions, query]);

  async function handleTogglePopular(excursion: StoredExcursionRecord) {
    setBusyId(excursion.id);
    const nextPopular = !excursion.meta.popular;
    try {
      const response = await fetch(
        `/api/admin/excursions/${encodeURIComponent(excursion.id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ popular: nextPopular }),
        },
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error ?? "განახლება ვერ მოხერხდა.");
      }
      setExcursions((prev) =>
        prev.map((item) =>
          item.id === excursion.id ? data.excursion : item,
        ),
      );
      toast.success("ექსკურსიის სტატუსი განახლდა.");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "განახლება ვერ მოხერხდა.",
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleDuplicate(excursion: StoredExcursionRecord) {
    setBusyId(excursion.id);
    try {
      const clonedContent = Object.fromEntries(
        routing.locales.map((loc) => {
          const entry = excursion.content[loc];
          return [
            loc,
            {
              ...entry,
              title: entry.title.trim() ? `${entry.title.trim()} (ასლი)` : "",
            },
          ];
        }),
      );

      const response = await fetch("/api/admin/excursions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destinations: excursion.destinations,
          meta: excursion.meta,
          images: excursion.images,
          content: clonedContent,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error ?? "დუბლირება ვერ მოხერხდა.");
      }
      setExcursions((prev) => [data.excursion, ...prev]);
      toast.success("ექსკურსია დადუბლირდა.");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "დუბლირება ვერ მოხერხდა.",
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: string, title: string) {
    const ok = await confirm({
      title: "ექსკურსიის წაშლა",
      message: `ნამდვილად გსურთ ექსკურსიის „${title}“ წაშლა?`,
      confirmLabel: "წაშლა",
      danger: true,
    });
    if (!ok) return;

    setBusyId(id);
    try {
      const response = await fetch(
        `/api/admin/excursions/${encodeURIComponent(id)}`,
        { method: "DELETE" },
      );
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error ?? "წაშლა ვერ მოხერხდა.");
      }
      setExcursions((prev) => prev.filter((item) => item.id !== id));
      toast.success("ექსკურსია წაიშალა.");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "წაშლა ვერ მოხერხდა.",
      );
    } finally {
      setBusyId(null);
    }
  }

  if (excursions.length === 0) {
    return (
      <p className="rounded-2xl border border-black/10 bg-white px-6 py-10 text-center text-[15px] text-black/65">
        ექსკურსიები ჯერ არ არის.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-black/10 bg-white p-4">
        <p className="text-[14px] font-medium text-black/65">
          სულ: {excursions.length}
        </p>
        <div className="relative w-full sm:max-w-xs">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-black/45"
            aria-hidden
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ძებნა სათაურით ან ID-ით..."
            className="w-full rounded-xl border border-black/15 bg-white py-2 pr-3 pl-9 text-[14px] text-black outline-none transition-colors focus:border-[#DC2626] focus:ring-2 focus:ring-[#DC2626]/15"
          />
        </div>
      </div>

      {filteredExcursions.length === 0 ? (
        <p className="rounded-2xl border border-black/10 bg-white px-6 py-10 text-center text-[15px] text-black/65">
          ამ ძებნით ექსკურსიები ვერ მოიძებნა.
        </p>
      ) : (
        <ul className="space-y-3">
          {filteredExcursions.map((excursion) => {
            const title =
              excursion.content.ka.title ||
              excursion.content.en.title ||
              excursion.id;
            const durationLabel =
              excursionDurationLabels[excursion.meta.durationKey] ??
              excursion.meta.durationKey;
            const isBusy = busyId === excursion.id;

            return (
              <li
                key={excursion.id}
                className="flex flex-col gap-4 rounded-2xl border border-black/10 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 flex-1 items-start gap-3.5">
                  {excursion.images[0] ? (
                    <img
                      src={excursion.images[0]}
                      alt={title}
                      loading="lazy"
                      className="size-16 shrink-0 rounded-xl border border-black/10 object-cover"
                    />
                  ) : (
                    <div className="flex size-16 shrink-0 items-center justify-center rounded-xl border border-dashed border-black/15 bg-black/[0.03] text-[11px] text-black/45">
                      ფოტო
                    </div>
                  )}

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <p className="text-[16px] font-semibold text-black md:text-[18px]">
                      {title}
                    </p>
                    <p className="text-[14px] text-black/65 md:text-[15px]">
                      ID: {excursion.id} · {durationLabel} ·{" "}
                      {excursion.meta.grades} · {excursion.meta.priceFrom} ₾
                    </p>
                    <div className="pt-0.5">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleTogglePopular(excursion)}
                        className={`rounded-full px-2.5 py-0.5 text-[12px] font-semibold transition-colors disabled:opacity-60 ${
                          excursion.meta.popular
                            ? "bg-amber-100 text-amber-900 hover:bg-amber-200"
                            : "border border-black/15 bg-white text-black/55 hover:bg-black/5"
                        }`}
                      >
                        {excursion.meta.popular
                          ? "★ პოპულარული"
                          : "☆ პოპულარული"}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap gap-2">
                  <Link
                    href={`/ka/excursions/${encodeURIComponent(excursion.id)}`}
                    target="_blank"
                    className="rounded-lg border border-black/15 px-3 py-2 text-[14px] font-medium hover:bg-black/5 md:text-[15px]"
                  >
                    ნახვა
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDuplicate(excursion)}
                    disabled={isBusy}
                    className="rounded-lg border border-black/15 px-3 py-2 text-[14px] font-medium hover:bg-black/5 disabled:opacity-60 md:text-[15px]"
                  >
                    დუბლირება
                  </button>
                  <Link
                    href={`/admin/excursions/${encodeURIComponent(excursion.id)}/edit`}
                    className="rounded-lg border border-black/15 px-3 py-2 text-[14px] font-medium hover:bg-black/5 md:text-[15px]"
                  >
                    რედაქტირება
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(excursion.id, title)}
                    disabled={isBusy}
                    className="rounded-lg border border-red-200 px-3 py-2 text-[14px] font-medium text-red-700 hover:bg-red-50 disabled:opacity-60 md:text-[15px]"
                  >
                    წაშლა
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
