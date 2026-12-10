"use client";

import { useAdminToast } from "@/components/admin/AdminToast";
import StarRating from "@/components/StarRating";
import { GEORGIA_IANA_TIME_ZONE } from "@/lib/georgia-time";
import type { ReviewRecord } from "@/lib/review-types";
import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

/** Fixed en-GB parts - ka-GE dateStyle can differ between Node and browsers. */
function formatDate(iso: string) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: GEORGIA_IANA_TIME_ZONE,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(iso));
}

type EditDraft = {
  authorName: string;
  text: string;
  rating: number;
};

type StatusFilter = "all" | "published" | "hidden";

export default function StoredReviewList({
  initialReviews,
}: {
  initialReviews: ReviewRecord[];
}) {
  const router = useRouter();
  const { toast, confirm } = useAdminToast();
  const [reviews, setReviews] = useState(initialReviews);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [query, setQuery] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<EditDraft | null>(null);

  const filteredReviews = useMemo(() => {
    const q = query.trim().toLowerCase();
    return reviews.filter((review) => {
      if (statusFilter === "published" && !review.published) return false;
      if (statusFilter === "hidden" && review.published) return false;
      if (!q) return true;
      return (
        review.authorName.toLowerCase().includes(q) ||
        review.itemTitle.toLowerCase().includes(q) ||
        review.text.toLowerCase().includes(q) ||
        review.bookingId.toLowerCase().includes(q)
      );
    });
  }, [reviews, statusFilter, query]);

  function startEditing(review: ReviewRecord) {
    setEditingId(review.id);
    setEditDraft({
      authorName: review.authorName,
      text: review.text,
      rating: review.rating,
    });
  }

  function cancelEditing() {
    setEditingId(null);
    setEditDraft(null);
  }

  async function patchReview(
    id: string,
    payload: Record<string, unknown>,
  ): Promise<ReviewRecord> {
    const response = await fetch(
      `/api/admin/reviews/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      },
    );
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error ?? "განახლება ვერ მოხერხდა.");
    }
    return data.review as ReviewRecord;
  }

  async function handlePublishedChange(id: string, published: boolean) {
    setUpdatingId(id);
    try {
      const review = await patchReview(id, { published });
      setReviews((prev) =>
        prev.map((item) => (item.id === id ? review : item)),
      );
      toast.success(
        published ? "რევიუ გამოქვეყნდა." : "რევიუ დაიმალა.",
      );
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "განახლება ვერ მოხერხდა.",
      );
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleSaveEdit(id: string) {
    if (!editDraft) return;

    setUpdatingId(id);
    try {
      const review = await patchReview(id, {
        authorName: editDraft.authorName,
        text: editDraft.text,
        rating: editDraft.rating,
      });
      setReviews((prev) =>
        prev.map((item) => (item.id === id ? review : item)),
      );
      cancelEditing();
      toast.success("რევიუ განახლდა.");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "განახლება ვერ მოხერხდა.",
      );
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleDelete(id: string) {
    const ok = await confirm({
      title: "რევიუს წაშლა",
      message: "ნამდვილად გსურთ ამ რევიუს წაშლა?",
      confirmLabel: "წაშლა",
      danger: true,
    });
    if (!ok) return;

    setUpdatingId(id);
    try {
      const response = await fetch(
        `/api/admin/reviews/${encodeURIComponent(id)}`,
        { method: "DELETE" },
      );
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error ?? "წაშლა ვერ მოხერხდა.");
      }
      setReviews((prev) => prev.filter((review) => review.id !== id));
      if (editingId === id) {
        cancelEditing();
      }
      toast.success("რევიუ წაიშალა.");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "წაშლა ვერ მოხერხდა.",
      );
    } finally {
      setUpdatingId(null);
    }
  }

  if (reviews.length === 0) {
    return (
      <p className="rounded-2xl border border-black/10 bg-white px-6 py-10 text-center text-[15px] text-black/65">
        შეფასებები ჯერ არ არის.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-2xl border border-black/10 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { key: "all", label: `ყველა (${reviews.length})` },
              {
                key: "published",
                label: `გამოქვეყნებული (${reviews.filter((r) => r.published).length})`,
              },
              {
                key: "hidden",
                label: `დამალული (${reviews.filter((r) => !r.published).length})`,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`rounded-xl px-3.5 py-2 text-[14px] font-medium transition-colors md:text-[15px] ${
                statusFilter === tab.key
                  ? "bg-[#DC2626] text-white"
                  : "border border-black/10 bg-white text-black hover:bg-black/5"
              }`}
            >
              {tab.label}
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
            placeholder="ძებნა ავტორით, ტურით ან №-ით..."
            className="w-full rounded-xl border border-black/15 bg-white py-2 pr-3 pl-9 text-[14px] text-black outline-none transition-colors focus:border-[#DC2626] focus:ring-2 focus:ring-[#DC2626]/15"
          />
        </div>
      </div>

      {filteredReviews.length === 0 ? (
        <p className="rounded-2xl border border-black/10 bg-white px-6 py-10 text-center text-[15px] text-black/65">
          ამ ფილტრით რევიუები ვერ მოიძებნა.
        </p>
      ) : (
        <ul className="space-y-4">
          {filteredReviews.map((review) => {
            const isEditing = editingId === review.id;
            const isBusy = updatingId === review.id;

            return (
              <li
                key={review.id}
                className="rounded-2xl border border-black/10 bg-white p-5"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 flex-1 space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[#DC2626]/10 px-3 py-1 text-[14px] font-semibold tracking-wide text-[#DC2626]">
                        {review.itemType === "tour" ? "ტური" : "ექსკურსია"}
                      </span>
                      <span
                        className={`rounded-full px-3 py-1 text-[14px] font-semibold ${
                          review.published
                            ? "bg-green-100 text-green-800"
                            : "bg-amber-100 text-amber-900"
                        }`}
                      >
                        {review.published ? "გამოქვეყნებული" : "დამალული"}
                      </span>
                      <span className="text-[14px] text-black/55 md:text-[15px]">
                        {formatDate(review.createdAt)}
                      </span>
                    </div>

                    <div>
                      <p className="font-afacad text-xl font-semibold text-black">
                        {review.itemTitle}
                      </p>
                      <p className="text-[14px] text-black/65 md:text-[15px]">
                        ჯავშანი № {review.bookingId}
                      </p>
                    </div>

                    {isEditing && editDraft ? (
                      <div className="space-y-4 rounded-xl border border-[#DC2626]/25 bg-[#DC2626]/5 p-4">
                        <label className="block">
                          <span className="mb-1.5 block text-[15px] font-medium text-black md:text-[16px]">
                            სახელი
                          </span>
                          <input
                            type="text"
                            maxLength={120}
                            value={editDraft.authorName}
                            disabled={isBusy}
                            onChange={(e) =>
                              setEditDraft((draft) =>
                                draft
                                  ? { ...draft, authorName: e.target.value }
                                  : draft,
                              )
                            }
                            className="w-full rounded-xl border border-black/15 bg-white px-4 py-2.5 text-[15px] outline-none ring-[#DC2626] focus:ring-2"
                          />
                        </label>

                        <div>
                          <span className="mb-1.5 block text-[15px] font-medium text-black md:text-[16px]">
                            შეფასება
                          </span>
                          <StarRating
                            mode="input"
                            value={editDraft.rating}
                            onChange={(rating) =>
                              setEditDraft((draft) =>
                                draft ? { ...draft, rating } : draft,
                              )
                            }
                          />
                        </div>

                        <label className="block">
                          <span className="mb-1.5 block text-[15px] font-medium text-black md:text-[16px]">
                            რევიუ
                          </span>
                          <textarea
                            rows={5}
                            maxLength={5000}
                            value={editDraft.text}
                            disabled={isBusy}
                            onChange={(e) =>
                              setEditDraft((draft) =>
                                draft
                                  ? { ...draft, text: e.target.value }
                                  : draft,
                              )
                            }
                            className="w-full resize-y rounded-xl border border-black/15 bg-white px-4 py-2.5 text-[15px] outline-none ring-[#DC2626] focus:ring-2"
                          />
                        </label>

                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleSaveEdit(review.id)}
                            className="rounded-xl bg-[#DC2626] px-4 py-2 text-[15px] font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60"
                          >
                            {isBusy ? "ინახება..." : "შენახვა"}
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={cancelEditing}
                            className="rounded-xl border border-black/15 bg-white px-4 py-2 text-[15px] font-medium text-black transition-colors hover:bg-black/[0.03] disabled:opacity-60"
                          >
                            გაუქმება
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div>
                          <p className="text-[16px] font-medium text-black md:text-[17px]">
                            {review.authorName}
                          </p>
                          <div className="mt-1.5">
                            <StarRating
                              value={review.rating}
                              size="sm"
                              showValue
                            />
                          </div>
                        </div>

                        <p className="whitespace-pre-wrap rounded-xl border border-black/8 bg-black/[0.02] px-4 py-3 text-[15px] leading-relaxed text-black md:text-[16px]">
                          {review.text}
                        </p>
                      </>
                    )}
                  </div>

                  <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row lg:w-48 lg:flex-col">
                    <label className="block">
                      <span className="mb-1.5 block text-[14px] font-medium text-black/70">
                        სტატუსი
                      </span>
                      <select
                        value={review.published ? "published" : "hidden"}
                        disabled={isBusy || isEditing}
                        onChange={(e) =>
                          handlePublishedChange(
                            review.id,
                            e.target.value === "published",
                          )
                        }
                        className="w-full rounded-xl border border-black/20 bg-white px-3 py-2 text-[15px] font-medium disabled:opacity-60"
                      >
                        <option value="published">გამოქვეყნებული</option>
                        <option value="hidden">დამალული</option>
                      </select>
                    </label>

                    {!isEditing ? (
                      <button
                        type="button"
                        disabled={isBusy || editingId !== null}
                        onClick={() => startEditing(review)}
                        className="rounded-xl border border-[#DC2626] bg-[#DC2626] px-4 py-2 text-[15px] font-medium text-white transition-colors hover:bg-[#b91c1c] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        რედაქტირება
                      </button>
                    ) : null}

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleDelete(review.id)}
                      className="rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-[15px] font-medium text-red-800 transition-colors hover:bg-red-100 disabled:opacity-60"
                    >
                      წაშლა
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
