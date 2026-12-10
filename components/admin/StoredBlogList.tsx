"use client";

import { useAdminToast } from "@/components/admin/AdminToast";
import type { StoredBlogRecord } from "@/lib/blog-types";
import { Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

type StatusFilter = "all" | "published" | "draft";

export default function StoredBlogList({
  initialPosts,
}: {
  initialPosts: StoredBlogRecord[];
}) {
  const router = useRouter();
  const { toast, confirm } = useAdminToast();
  const [posts, setPosts] = useState(initialPosts);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [busyId, setBusyId] = useState<string | null>(null);

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      if (statusFilter === "published" && !post.published) return false;
      if (statusFilter === "draft" && post.published) return false;
      if (!q) return true;
      return (
        post.id.toLowerCase().includes(q) ||
        post.content.ka.title.toLowerCase().includes(q) ||
        post.content.en.title.toLowerCase().includes(q)
      );
    });
  }, [posts, query, statusFilter]);

  async function handleTogglePublished(post: StoredBlogRecord) {
    setBusyId(post.id);
    const nextPublished = !post.published;
    try {
      const response = await fetch(
        `/api/admin/blog/${encodeURIComponent(post.id)}`,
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
      setPosts((prev) =>
        prev.map((item) => (item.id === post.id ? data.post : item)),
      );
      toast.success(
        nextPublished ? "ბლოგი გამოქვეყნდა." : "ბლოგი გადავიდა დრაფტში.",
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

  async function handleDelete(id: string, title: string) {
    const ok = await confirm({
      title: "ბლოგის წაშლა",
      message: `ნამდვილად გსურთ ჩანაწერის „${title}“ წაშლა?`,
      confirmLabel: "წაშლა",
      danger: true,
    });
    if (!ok) return;

    setBusyId(id);
    try {
      const response = await fetch(
        `/api/admin/blog/${encodeURIComponent(id)}`,
        { method: "DELETE" },
      );
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error ?? "წაშლა ვერ მოხერხდა.");
      }
      setPosts((prev) => prev.filter((item) => item.id !== id));
      toast.success("ბლოგის ჩანაწერი წაიშალა.");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "წაშლა ვერ მოხერხდა.",
      );
    } finally {
      setBusyId(null);
    }
  }

  if (posts.length === 0) {
    return (
      <p className="rounded-2xl border border-black/10 bg-white px-6 py-10 text-center text-[15px] text-black/65">
        ბლოგის ჩანაწერები ჯერ არ არის.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-2xl border border-black/10 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { key: "all", label: `ყველა (${posts.length})` },
              {
                key: "published",
                label: `გამოქვეყნებული (${posts.filter((p) => p.published).length})`,
              },
              {
                key: "draft",
                label: `დრაფტი (${posts.filter((p) => !p.published).length})`,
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
            placeholder="ძებნა სათაურით ან ID-ით..."
            className="w-full rounded-xl border border-black/15 bg-white py-2 pr-3 pl-9 text-[14px] text-black outline-none transition-colors focus:border-[#DC2626] focus:ring-2 focus:ring-[#DC2626]/15"
          />
        </div>
      </div>

      {filteredPosts.length === 0 ? (
        <p className="rounded-2xl border border-black/10 bg-white px-6 py-10 text-center text-[15px] text-black/65">
          ამ ფილტრით ჩანაწერები ვერ მოიძებნა.
        </p>
      ) : (
        <ul className="space-y-3">
          {filteredPosts.map((post) => {
            const title =
              post.content.ka.title || post.content.en.title || post.id;
            const isBusy = busyId === post.id;

            return (
              <li
                key={post.id}
                className="flex flex-col gap-4 rounded-2xl border border-black/10 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 flex-1 items-start gap-3.5">
                  {post.coverImage ? (
                    <img
                      src={post.coverImage}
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
                    <p className="text-[14px] text-black/60 md:text-[15px]">
                      ID: {post.id}
                    </p>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleTogglePublished(post)}
                      className={`rounded-full px-2.5 py-0.5 text-[12px] font-semibold transition-colors disabled:opacity-60 ${
                        post.published
                          ? "bg-green-100 text-green-800 hover:bg-green-200"
                          : "bg-amber-100 text-amber-900 hover:bg-amber-200"
                      }`}
                    >
                      {post.published ? "გამოქვეყნებული" : "დრაფტი"}
                    </button>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap gap-2">
                  {post.published ? (
                    <Link
                      href={`/ka/blog/${encodeURIComponent(post.id)}`}
                      target="_blank"
                      className="rounded-lg border border-black/15 px-3 py-2 text-[14px] font-medium hover:bg-black/5 md:text-[15px]"
                    >
                      ნახვა
                    </Link>
                  ) : null}
                  <Link
                    href={`/admin/blog/${encodeURIComponent(post.id)}/edit`}
                    className="rounded-lg border border-black/15 px-3 py-2 text-[14px] font-medium hover:bg-black/5 md:text-[15px]"
                  >
                    რედაქტირება
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(post.id, title)}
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
