"use client";

import { useAdminToast } from "@/components/admin/AdminToast";
import type { StoredPlaceRecord } from "@/lib/place-types";
import { Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

export default function StoredPlaceList({
  initialPlaces,
}: {
  initialPlaces: StoredPlaceRecord[];
}) {
  const router = useRouter();
  const { toast, confirm } = useAdminToast();
  const [places, setPlaces] = useState(initialPlaces);
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const filteredPlaces = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return places;
    return places.filter(
      (place) =>
        place.id.toLowerCase().includes(q) ||
        place.content.ka.name.toLowerCase().includes(q) ||
        place.content.en.name.toLowerCase().includes(q),
    );
  }, [places, query]);

  async function handleTogglePublished(place: StoredPlaceRecord) {
    setBusyId(place.id);
    const nextPublished = !place.published;
    try {
      const response = await fetch(
        `/api/admin/places/${encodeURIComponent(place.id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ published: nextPublished }),
        },
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error ?? "განახლება ვერ მოხერხდა.");
      }
      setPlaces((prev) =>
        prev.map((item) => (item.id === place.id ? data.place : item)),
      );
      toast.success(
        nextPublished ? "ადგილი გამოქვეყნდა." : "ადგილი დაიმალა.",
      );
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "განახლება ვერ მოხერხდა.",
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: string, name: string) {
    const ok = await confirm({
      title: "ადგილის წაშლა",
      message: `ნამდვილად გსურთ ადგილის „${name || id}“ წაშლა?`,
      confirmLabel: "წაშლა",
      danger: true,
    });
    if (!ok) return;

    setBusyId(id);
    try {
      const response = await fetch(
        `/api/admin/places/${encodeURIComponent(id)}`,
        { method: "DELETE" },
      );
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error ?? "წაშლა ვერ მოხერხდა.");
      }
      setPlaces((prev) => prev.filter((item) => item.id !== id));
      toast.success("ადგილი წაიშალა.");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "წაშლა ვერ მოხერხდა.",
      );
    } finally {
      setBusyId(null);
    }
  }

  if (places.length === 0) {
    return (
      <p className="rounded-2xl border border-black/10 bg-white px-6 py-10 text-center text-[15px] text-black/65">
        ადგილები ჯერ არ არის.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-black/10 bg-white p-4">
        <p className="text-[14px] font-medium text-black/65">
          სულ: {places.length}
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
            placeholder="ძებნა სახელით ან ბმულით..."
            className="w-full rounded-xl border border-black/15 bg-white py-2 pr-3 pl-9 text-[14px] text-black outline-none transition-colors focus:border-[#DC2626] focus:ring-2 focus:ring-[#DC2626]/15"
          />
        </div>
      </div>

      {filteredPlaces.length === 0 ? (
        <p className="rounded-2xl border border-black/10 bg-white px-6 py-10 text-center text-[15px] text-black/65">
          ამ ძებნით ადგილები ვერ მოიძებნა.
        </p>
      ) : (
        <ul className="space-y-3">
          {filteredPlaces.map((place) => {
            const name =
              place.content.ka.name || place.content.en.name || place.id;
            const isBusy = busyId === place.id;

            return (
              <li
                key={place.id}
                className="flex flex-col gap-4 rounded-2xl border border-black/10 bg-white p-4 md:flex-row md:items-center md:justify-between"
              >
                <div className="flex min-w-0 flex-1 items-start gap-3.5">
                  {place.image ? (
                    <img
                      src={place.image}
                      alt={name}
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
                      {name}
                    </p>
                    <p className="text-[14px] text-black/60 md:text-[15px]">
                      /places/{place.id} · {place.attractions.length}{" "}
                      ღირსშესანიშნაობა
                    </p>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleTogglePublished(place)}
                      className={`rounded-full px-2.5 py-0.5 text-[12px] font-semibold transition-colors disabled:opacity-60 ${
                        place.published
                          ? "bg-green-100 text-green-800 hover:bg-green-200"
                          : "bg-amber-100 text-amber-900 hover:bg-amber-200"
                      }`}
                    >
                      {place.published ? "გამოქვეყნებული" : "დამალული"}
                    </button>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap gap-2">
                  <Link
                    href={`/ka/places/${encodeURIComponent(place.id)}`}
                    target="_blank"
                    className="rounded-lg border border-black/15 px-3 py-2 text-[14px] font-medium hover:bg-black/5 md:text-[15px]"
                  >
                    ნახვა
                  </Link>
                  <Link
                    href={`/admin/places/${encodeURIComponent(place.id)}/edit`}
                    className="rounded-lg border border-black/15 px-3 py-2 text-[14px] font-medium hover:bg-black/5 md:text-[15px]"
                  >
                    რედაქტირება
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(place.id, name)}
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
