"use client";

import {
  AdminInput,
  AdminSelect,
  AdminTextarea,
  linesToList,
} from "@/components/admin/AdminField";
import { useAdminToast } from "@/components/admin/AdminToast";
import DestinationCheckboxes from "@/components/admin/DestinationCheckboxes";
import LocaleTabs from "@/components/admin/LocaleTabs";
import StickySaveBar, {
  useUnsavedChangesWarning,
} from "@/components/admin/StickySaveBar";
import ImageUploadForProduct from "@/components/productimage";
import type { ExcursionContent } from "@/data/excursion-content";
import type { TourDestination } from "@/data/tour-destinations";
import { routing, type AppLocale } from "@/i18n/routing";
import {
  excursionDurationLabels,
  excursionGradeOptions,
} from "@/lib/admin-form-options";
import {
  excursionDurationKeys,
  type StoredExcursionRecord,
} from "@/lib/admin-types";
import { slugFromTitles } from "@/lib/slug";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

type LocaleExcursionForm = {
  title: string;
  highlights: string;
  includes: string;
  optionalNote: string;
};

const emptyLocaleForm = (): LocaleExcursionForm => ({
  title: "",
  highlights: "",
  includes: "",
  optionalNote: "",
});

function listToLines(items: string[] | undefined): string {
  return (items ?? []).join("\n");
}

function localeFormFromContent(content: ExcursionContent): LocaleExcursionForm {
  return {
    title: content.title,
    highlights: listToLines(content.highlights),
    includes: listToLines(content.includes),
    optionalNote: content.optionalNote ?? "",
  };
}

function buildLocaleContent(form: LocaleExcursionForm): ExcursionContent {
  return {
    title: form.title.trim(),
    highlights: linesToList(form.highlights),
    includes: linesToList(form.includes),
    optionalNote: form.optionalNote.trim() || undefined,
  };
}

export default function ExcursionForm({
  initialExcursion,
}: {
  initialExcursion?: StoredExcursionRecord;
}) {
  const router = useRouter();
  const { toast } = useAdminToast();
  const isEditing = Boolean(initialExcursion);
  const recordId = initialExcursion?.id;
  const [locale, setLocale] = useState<AppLocale>("ka");
  const [destinations, setDestinations] = useState<TourDestination[]>(
    initialExcursion?.destinations ?? [],
  );
  const [durationKey, setDurationKey] = useState(
    initialExcursion?.meta.durationKey ?? excursionDurationKeys[0],
  );
  const [priceFrom, setPriceFrom] = useState(
    String(initialExcursion?.meta.priceFrom ?? 0),
  );
  const [grades, setGrades] = useState(
    initialExcursion?.meta.grades ?? "V–VIII",
  );
  const [popular, setPopular] = useState(
    initialExcursion?.meta.popular ?? false,
  );
  const [images, setImages] = useState<string[]>(initialExcursion?.images ?? []);
  const [localeForms, setLocaleForms] = useState<
    Record<AppLocale, LocaleExcursionForm>
  >(() =>
    Object.fromEntries(
      routing.locales.map((loc) => [
        loc,
        initialExcursion
          ? localeFormFromContent(initialExcursion.content[loc])
          : emptyLocaleForm(),
      ]),
    ) as Record<AppLocale, LocaleExcursionForm>,
  );
  const [isDirty, setIsDirty] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useUnsavedChangesWarning(isDirty && !saving);

  const form = localeForms[locale];
  const filledLocales = useMemo(
    () =>
      Object.fromEntries(
        routing.locales.map((loc) => [
          loc,
          localeForms[loc].title.trim().length > 0,
        ]),
      ) as Record<AppLocale, boolean>,
    [localeForms],
  );

  const generatedSlug = useMemo(
    () =>
      slugFromTitles(
        routing.locales
          .map((loc) => localeForms[loc].title.trim())
          .filter(Boolean),
      ),
    [localeForms],
  );
  const gradeOptions = excursionGradeOptions.includes(
    grades as (typeof excursionGradeOptions)[number],
  )
    ? excursionGradeOptions
    : [
        grades as (typeof excursionGradeOptions)[number],
        ...excursionGradeOptions,
      ];

  function updateLocaleField<K extends keyof LocaleExcursionForm>(
    key: K,
    value: LocaleExcursionForm[K],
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

    const hasAnyTitle = routing.locales.some(
      (loc) => localeForms[loc].title.trim().length > 0,
    );
    if (!hasAnyTitle) {
      setError("ექსკურსიის სათაური ერთ ენაზე მაინც შეავსეთ.");
      return;
    }

    setSaving(true);

    const content = Object.fromEntries(
      routing.locales.map((loc) => [loc, buildLocaleContent(localeForms[loc])]),
    ) as Record<AppLocale, ExcursionContent>;

    const payload = {
      ...(isEditing && recordId ? { id: recordId } : {}),
      destinations,
      meta: {
        durationKey,
        priceFrom: Number(priceFrom) || 0,
        grades: grades.trim(),
        popular,
      },
      images,
      content,
    };

    try {
      const response = await fetch(
        isEditing && recordId
          ? `/api/admin/excursions/${encodeURIComponent(recordId)}`
          : "/api/admin/excursions",
        {
          method: isEditing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error ?? "ექსკურსიის შენახვა ვერ მოხერხდა.");
      }

      setIsDirty(false);
      toast.success(
        isEditing ? "ექსკურსია განახლდა." : "ექსკურსია შეიქმნა.",
      );
      router.push("/admin/excursions");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "ექსკურსიის შენახვა ვერ მოხერხდა.",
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
        <h2 className="font-afacad text-xl font-semibold">
          ექსკურსიის პარამეტრები
        </h2>
        {isEditing && recordId ? (
          <p className="text-[14px] text-black/60">
            ID: <span className="font-medium text-black/85">{recordId}</span>
          </p>
        ) : null}
        <DestinationCheckboxes
          value={destinations}
          onChange={(val) => {
            setIsDirty(true);
            setDestinations(val);
          }}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <AdminSelect
            label="ხანგრძლივობა"
            value={durationKey}
            onChange={(e) => {
              setIsDirty(true);
              setDurationKey(
                e.target.value as (typeof excursionDurationKeys)[number],
              );
            }}
            options={excursionDurationKeys.map((key) => ({
              value: key,
              label: excursionDurationLabels[key],
            }))}
          />
          <AdminInput
            label="ფასი (₾ სტუდენტზე)"
            type="number"
            min={0}
            value={priceFrom}
            onChange={(e) => {
              setIsDirty(true);
              setPriceFrom(e.target.value);
            }}
          />
          <AdminSelect
            label="კლასი"
            value={grades}
            onChange={(e) => {
              setIsDirty(true);
              setGrades(e.target.value);
            }}
            options={gradeOptions.map((grade) => ({
              value: grade,
              label: grade,
            }))}
          />
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-[15px] font-medium">
          <input
            type="checkbox"
            checked={popular}
            onChange={(e) => {
              setIsDirty(true);
              setPopular(e.target.checked);
            }}
            className="size-4 rounded border-black/20 accent-[#DC2626]"
          />
          პოპულარული (ტოპ ბეიჯი)
        </label>
        <ImageUploadForProduct
          compact
          value={images}
          onChange={(urls) => {
            setIsDirty(true);
            setImages(urls);
          }}
        />
      </section>

      <section className="space-y-4 rounded-2xl border border-black/10 bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-afacad text-xl font-semibold">
            კონტენტი ენების მიხედვით
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <LocaleTabs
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
          placeholder="მაგ: „მაჭახელას ხეობის მემკვიდრეობა ისტორია და ტრადიცია“"
        />
        {!isEditing && generatedSlug ? (
          <p className="text-[13px] text-black/60">
            ავტომატური ID:{" "}
            <span className="font-medium text-black/85">{generatedSlug}</span>
          </p>
        ) : null}
        <AdminTextarea
          label="ექსკურსიის განმავლობაში ნახავთ (თითო ხაზზე ერთი)"
          hint="ბარათზე გარეთ და შიგნით ჩანს მთავარი ღირსშესანიშნაობები"
          value={form.highlights}
          onChange={(e) => updateLocaleField("highlights", e.target.value)}
        />
        <AdminTextarea
          label="ღირებულებაში შედის (თითო ხაზზე ერთი)"
          value={form.includes}
          onChange={(e) => updateLocaleField("includes", e.target.value)}
        />
        <AdminInput
          label="დამატებითი შენიშვნა"
          value={form.optionalNote}
          onChange={(e) => updateLocaleField("optionalNote", e.target.value)}
          placeholder="მაგ: ტანსაცმლის რეკომენდაცია ან საჭირო დოკუმენტები"
        />
      </section>

      <StickySaveBar
        saving={saving}
        isDirty={isDirty}
        submitLabel={
          saving
            ? "ინახება…"
            : isEditing
              ? "ექსკურსიის განახლება"
              : "ექსკურსიის შექმნა"
        }
        cancelHref="/admin/excursions"
        error={error}
      />
    </form>
  );
}
