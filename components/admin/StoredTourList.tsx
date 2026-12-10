"use client";

import { useAdminToast } from "@/components/admin/AdminToast";
import {
  tourDestinationIds,
  type TourDestination,
} from "@/data/tour-destinations";
import { routing } from "@/i18n/routing";
import {
  tourDestinationLabels,
  tourDurationLabels,
} from "@/lib/admin-form-options";
import type { StoredTourRecord } from "@/lib/admin-types";
import { Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

export default function StoredTourList({
  initialTours,
}: {
  initialTours: StoredTourRecord[];
}) {
  const router = useRouter();
  const { toast, confirm } = useAdminToast();
  const [tours, setTours] = useState(initialTours);
  const [query, setQuery] = useState("");
  const [destinationFilter, setDestinationFilter] = useState<
    "all" | TourDestination
  >("all");
  const [busyId, setBusyId] = useState<string | null>(null);

  const filteredTours = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tours.filter((tour) => {
      if (
        destinationFilter !== "all" &&
        !tour.destinations.includes(destinationFilter)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        tour.id.toLowerCase().includes(q) ||
        tour.content.ka.title.toLowerCase().includes(q) ||
        tour.content.en.title.toLowerCase().includes(q)
      );
    });
  }, [tours, query, destinationFilter]);

  async function handleToggleFlag(
    tour: StoredTourRecord,
    flag: "popular" | "exclusive",
  ) {
    setBusyId(tour.id);
    const nextValue = !tour.meta[flag];
    try {
      const response = await fetch(
        `/api/admin/tours/${encodeURIComponent(tour.id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ [flag]: nextValue }),
        },
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error ?? "განახლება ვერ მოხერხდა.");
      }
      setTours((prev) =>
        prev.map((item) => (item.id === tour.id ? data.tour : item)),
      );
      toast.success("ტურის სტატუსი განახლდა.");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "განახლება ვერ მოხერხდა.",
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleDuplicate(tour: StoredTourRecord) {
    setBusyId(tour.id);
    try {
      const clonedContent = Object.fromEntries(
        routing.locales.map((loc) => {
          const entry = tour.content[loc];
          return [
            loc,
            {
              ...entry,
              title: entry.title.trim() ? `${entry.title.trim()} (ასლი)` : "",
            },
          ];
        }),
      );

      const response = await fetch("/api/admin/tours", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destinations: tour.destinations,
          meta: tour.meta,
          images: tour.images,
          content: clonedContent,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error ?? "დუბლირება ვერ მოხერხდა.");
      }
      setTours((prev) => [data.tour, ...prev]);
      toast.success("ტური დადუბლირდა.");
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
      title: "ტურის წაშლა",
      message: `ნამდვილად გსურთ ტურის „${title}“ წაშლა?`,
      confirmLabel: "წაშლა",
      danger: true,
    });
    if (!ok) return;

    setBusyId(id);
    try {
      const response = await fetch(
        `/api/admin/tours/${encodeURIComponent(id)}`,
        { method: "DELETE" },
      );
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error ?? "წაშლა ვერ მოხერხდა.");
      }
      setTours((prev) => prev.filter((tour) => tour.id !== id));
      toast.success("ტური წაიშალა.");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "წაშლა ვერ მოხერხდა.",
      );
    } finally {
      setBusyId(null);
    }
  }

  if (tours.length === 0) {
    return (
      <p className="rounded-2xl border border-black/10 bg-white px-6 py-10 text-center text-[15px] text-black/65">
        ტურები ჯერ არ არის.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-2xl border border-black/10 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setDestinationFilter("all")}
            className={`rounded-xl px-3.5 py-2 text-[14px] font-medium transition-colors md:text-[15px] ${
              destinationFilter === "all"
                ? "bg-[#DC2626] text-white"
                : "border border-black/10 bg-white text-black hover:bg-black/5"
            }`}
          >
            ყველა ({tours.length})
          </button>
          {tourDestinationIds.map((dest) => (
            <button
              key={dest}
              type="button"
              onClick={() => setDestinationFilter(dest)}
              className={`rounded-xl px-3.5 py-2 text-[14px] font-medium transition-colors md:text-[15px] ${
                destinationFilter === dest
                  ? "bg-[#DC2626] text-white"
                  : "border border-black/10 bg-white text-black hover:bg-black/5"
              }`}
            >
              {tourDestinationLabels[dest]}
            </button>
          ))}
        </div>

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

      {filteredTours.length === 0 ? (
        <p className="rounded-2xl border border-black/10 bg-white px-6 py-10 text-center text-[15px] text-black/65">
          ამ ძებნით ტურები ვერ მოიძებნა.
        </p>
      ) : (
        <ul className="space-y-3">
          {filteredTours.map((tour) => {
            const title =
              tour.content.ka.title || tour.content.en.title || tour.id;
            const durationLabel =
              tourDurationLabels[tour.meta.durationKey] ??
              tour.meta.durationKey;
            const isBusy = busyId === tour.id;

            return (
              <li
                key={tour.id}
                className="flex flex-col gap-4 rounded-2xl border border-black/10 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 flex-1 items-start gap-3.5">
                  {tour.images[0] ? (
                    <img
                      src={tour.images[0]}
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
                      ID: {tour.id} · {durationLabel} · {tour.meta.priceFrom} ₾
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      {tour.destinations.map((dest) => (
                        <span
                          key={dest}
                          className="rounded-full bg-black/5 px-2.5 py-0.5 text-[12px] font-medium text-black/75"
                        >
                          {tourDestinationLabels[dest]}
                        </span>
                      ))}
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleToggleFlag(tour, "popular")}
                        className={`rounded-full px-2.5 py-0.5 text-[12px] font-semibold transition-colors disabled:opacity-60 ${
                          tour.meta.popular
                            ? "bg-amber-100 text-amber-900 hover:bg-amber-200"
                            : "border border-black/15 bg-white text-black/55 hover:bg-black/5"
                        }`}
                      >
                        {tour.meta.popular ? "★ პოპულარული" : "☆ პოპულარული"}
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleToggleFlag(tour, "exclusive")}
                        className={`rounded-full px-2.5 py-0.5 text-[12px] font-semibold transition-colors disabled:opacity-60 ${
                          tour.meta.exclusive
                            ? "bg-[#DC2626]/15 text-[#DC2626] hover:bg-[#DC2626]/25"
                            : "border border-black/15 bg-white text-black/55 hover:bg-black/5"
                        }`}
                      >
                        {tour.meta.exclusive
                          ? "◆ ექსკლუზივი"
                          : "◇ ექსკლუზივი"}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap gap-2">
                  <Link
                    href={`/ka/tours/${encodeURIComponent(tour.id)}`}
                    target="_blank"
                    className="rounded-lg border border-black/15 px-3 py-2 text-[14px] font-medium hover:bg-black/5 md:text-[15px]"
                  >
                    ნახვა
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDuplicate(tour)}
                    disabled={isBusy}
                    className="rounded-lg border border-black/15 px-3 py-2 text-[14px] font-medium hover:bg-black/5 disabled:opacity-60 md:text-[15px]"
                  >
                    დუბლირება
                  </button>
                  <Link
                    href={`/admin/tours/${encodeURIComponent(tour.id)}/edit`}
                    className="rounded-lg border border-black/15 px-3 py-2 text-[14px] font-medium hover:bg-black/5 md:text-[15px]"
                  >
                    რედაქტირება
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(tour.id, title)}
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

export function AdminCreateLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="inline-flex rounded-xl bg-[#DC2626] px-5 py-2.5 text-[15px] font-medium text-white hover:opacity-90 md:text-[16px]"
    >
      {children}
    </Link>
  );
}
