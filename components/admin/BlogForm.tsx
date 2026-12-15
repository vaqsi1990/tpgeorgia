"use client";

import { AdminInput, AdminTextarea } from "@/components/admin/AdminField";
import { useAdminToast } from "@/components/admin/AdminToast";
import BlogLocaleTabs from "@/components/admin/BlogLocaleTabs";
import StickySaveBar, {
  useUnsavedChangesWarning,
} from "@/components/admin/StickySaveBar";
import ImageUploadForProduct from "@/components/productimage";
import {
  blogLocales,
  type BlogContent,
  type BlogLocale,
  type StoredBlogRecord,
} from "@/lib/blog-types";
import { slugFromTitles } from "@/lib/slug";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

type LocaleBlogForm = {
  title: string;
  excerpt: string;
  body: string;
};

const emptyLocaleForm = (): LocaleBlogForm => ({
  title: "",
  excerpt: "",
  body: "",
});

function localeFormFromContent(content: BlogContent): LocaleBlogForm {
  return {
    title: content.title,
    excerpt: content.excerpt,
    body: content.body,
  };
}

function buildLocaleContent(form: LocaleBlogForm): BlogContent {
  return {
    title: form.title.trim(),
    excerpt: form.excerpt.trim(),
    body: form.body.trim(),
  };
}

export default function BlogForm({
  initialPost,
}: {
  initialPost?: StoredBlogRecord;
}) {
  const router = useRouter();
  const { toast } = useAdminToast();
  const isEditing = Boolean(initialPost);
  const recordId = initialPost?.id;
  const [locale, setLocale] = useState<BlogLocale>("ka");
  const [published, setPublished] = useState(initialPost?.published ?? true);
  const [coverImage, setCoverImage] = useState<string[]>(
    initialPost?.coverImage ? [initialPost.coverImage] : [],
  );
  const [localeForms, setLocaleForms] = useState<
    Record<BlogLocale, LocaleBlogForm>
  >(() =>
    Object.fromEntries(
      blogLocales.map((loc) => [
        loc,
        initialPost
          ? localeFormFromContent(initialPost.content[loc])
          : emptyLocaleForm(),
      ]),
    ) as Record<BlogLocale, LocaleBlogForm>,
  );
  const [isDirty, setIsDirty] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useUnsavedChangesWarning(isDirty && !saving);

  const form = localeForms[locale];
  const filledLocales = useMemo(
    () =>
      Object.fromEntries(
        blogLocales.map((loc) => [
          loc,
          localeForms[loc].title.trim().length > 0,
        ]),
      ) as Record<BlogLocale, boolean>,
    [localeForms],
  );

  const generatedSlug = useMemo(
    () =>
      slugFromTitles(
        blogLocales
          .map((loc) => localeForms[loc].title.trim())
          .filter(Boolean),
      ),
    [localeForms],
  );

  function updateLocaleField<K extends keyof LocaleBlogForm>(
    key: K,
    value: LocaleBlogForm[K],
  ) {
    setIsDirty(true);
    setLocaleForms((prev) => ({
      ...prev,
      [locale]: { ...prev[locale], [key]: value },
    }));
  }

  function copyFromGeorgian() {
    if (locale === "ka") return;
    const source = localeForms.ka;
    setIsDirty(true);
    setLocaleForms((prev) => ({
      ...prev,
      [locale]: { ...source },
    }));
    toast.info("ქართული ტექსტი დაკოპირდა - შეგიძლიათ თარგმნოთ.");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const hasAnyTitle = blogLocales.some(
      (loc) => localeForms[loc].title.trim().length > 0,
    );
    if (!hasAnyTitle) {
      setError("ბლოგის სათაური ერთ ენაზე მაინც შეავსეთ.");
      return;
    }

    setSaving(true);

    const content = Object.fromEntries(
      blogLocales.map((loc) => [loc, buildLocaleContent(localeForms[loc])]),
    ) as Record<BlogLocale, BlogContent>;

    const payload = {
      ...(isEditing && recordId ? { id: recordId } : {}),
      coverImage: coverImage[0]?.trim() || null,
      published,
      content,
    };

    try {
      const response = await fetch(
        isEditing && recordId
          ? `/api/admin/blog/${encodeURIComponent(recordId)}`
          : "/api/admin/blog",
        {
          method: isEditing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error ?? "ბლოგის შენახვა ვერ მოხერხდა.");
      }

      setIsDirty(false);
      toast.success(isEditing ? "ბლოგი განახლდა." : "ბლოგი შეიქმნა.");
      router.push("/admin/blog");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "ბლოგის შენახვა ვერ მოხერხდა.",
      );
    } finally {
      setSaving(false);
    }
  }

  const showCopyButton =
    locale !== "ka" &&
    !form.title.trim() &&
    localeForms.ka.title.trim().length > 0;

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <section className="space-y-4 rounded-2xl border border-black/10 bg-white p-5 sm:p-6">
        <h2 className="font-afacad text-xl font-semibold">ბლოგის პარამეტრები</h2>
        {isEditing && recordId ? (
          <p className="text-[14px] text-black/60">
            ID: <span className="font-medium text-black/85">{recordId}</span>
          </p>
        ) : null}
        <label className="flex cursor-pointer items-center gap-2 text-[15px] font-medium">
          <input
            type="checkbox"
            checked={published}
            onChange={(e) => {
              setIsDirty(true);
              setPublished(e.target.checked);
            }}
            className="size-4 rounded border-black/20 accent-[#DC2626]"
          />
          გამოქვეყნებული (მთავარ გვერდზე ჩანს)
        </label>
        <div>
          <p className="mb-1.5 block text-[15px] font-medium text-black/85 md:text-[16px]">
            მთავარი სურათი
          </p>
          <ImageUploadForProduct
            maxImages={1}
            compact
            value={coverImage.slice(0, 1)}
            onChange={(urls) => {
              setIsDirty(true);
              setCoverImage(urls.slice(0, 1));
            }}
          />
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-black/10 bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-afacad text-xl font-semibold">
            კონტენტი ენების მიხედვით
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <BlogLocaleTabs
              active={locale}
              onChange={setLocale}
              filledLocales={filledLocales}
            />
            {showCopyButton ? (
              <button
                type="button"
                onClick={copyFromGeorgian}
                className="rounded-lg border border-black/15 bg-white px-3 py-1.5 text-[13px] font-medium text-black hover:bg-black/5"
              >
                კოპირება ქართულიდან
              </button>
            ) : null}
          </div>
        </div>

        <AdminInput
          label="სათაური"
          value={form.title}
          onChange={(e) => updateLocaleField("title", e.target.value)}
          placeholder="მაგ: „საქართველოს ულამაზესი მარშრუტები“"
        />
        {!isEditing && generatedSlug ? (
          <p className="text-[13px] text-black/60">
            ავტომატური ID:{" "}
            <span className="font-medium text-black/85">{generatedSlug}</span>
          </p>
        ) : null}
        <AdminTextarea
          label="მოკლე აღწერა"
          hint="ბარათზე ჩანს მოკლე ტექსტი"
          value={form.excerpt}
          onChange={(e) => updateLocaleField("excerpt", e.target.value)}
          className="min-h-20"
        />
        <AdminTextarea
          label="ტექსტი"
          value={form.body}
          onChange={(e) => updateLocaleField("body", e.target.value)}
          className="min-h-48"
        />
      </section>

      <StickySaveBar
        saving={saving}
        isDirty={isDirty}
        submitLabel={
          saving
            ? "ინახება…"
            : isEditing
              ? "ბლოგის განახლება"
              : "ბლოგის შექმნა"
        }
        cancelHref="/admin/blog"
        error={error}
      />
    </form>
  );
}
