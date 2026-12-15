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
import TourProgramEditor, {
  createDefaultSections,
  sectionsFromContent,
  type TourSectionForm,
} from "@/components/admin/TourProgramEditor";
import ImageUploadForProduct from "@/components/productimage";
import type { TourContent } from "@/data/tour-content";
import type { TourDestination } from "@/data/tour-destinations";
import { routing, type AppLocale } from "@/i18n/routing";
import { tourDurationLabels } from "@/lib/admin-form-options";
import { tourDurationKeys, type StoredTourRecord } from "@/lib/admin-types";
import { slugFromTitles } from "@/lib/slug";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

type TourStep = "basic" | "content" | "program";

type LocaleTourForm = {
  title: string;
  routeLabel: string;
  subtitle: string;
  outline: string;
  sections: TourSectionForm[];
  includes: string;
  highlights: string;
  clothingNote: string;
};

const emptyLocaleForm = (): LocaleTourForm => ({
  title: "",
  routeLabel: "",
  subtitle: "",
  outline: "",
  sections: createDefaultSections(),
  includes: "",
  highlights: "",
  clothingNote: "",
});

function listToLines(items: string[] | undefined): string {
  return (items ?? []).join("\n");
}

function localeFormFromContent(content: TourContent): LocaleTourForm {
  return {
    title: content.title,
    routeLabel: content.routeLabel,
    subtitle: content.subtitle ?? "",
    outline: listToLines(content.outline),
    sections: sectionsFromContent(content.sections),
    includes: listToLines(content.includes),
    highlights: listToLines(content.highlights),
    clothingNote: content.clothingNote ?? "",
  };
}

function buildLocaleContent(form: LocaleTourForm): TourContent {
  const sections = form.sections
    .map((section) => ({
      title: section.title.trim() || "პროგრამა",
      days: section.days
        .map((day) => ({
          label: day.label.trim(),
          description: day.description.trim(),
          ...(day.images.length > 0 ? { images: day.images } : {}),
        }))
        .filter((day) => day.label || day.description || day.images?.length),
    }))
    .filter((section) => section.title || section.days.length > 0);

  return {
    title: form.title.trim(),
    routeLabel: form.routeLabel.trim(),
    subtitle: form.subtitle.trim() || undefined,
    outline: linesToList(form.outline),
    sections,
    includes: linesToList(form.includes),
    highlights: linesToList(form.highlights),
    clothingNote: form.clothingNote.trim() || undefined,
  };
}

export default function TourForm({
  initialTour,
}: {
  initialTour?: StoredTourRecord;
}) {
  const router = useRouter();
  const { toast } = useAdminToast();
  const isEditing = Boolean(initialTour);
  const recordId = initialTour?.id;

  const [step, setStep] = useState<TourStep>("basic");
  const [locale, setLocale] = useState<AppLocale>("ka");
  const [destinations, setDestinations] = useState<TourDestination[]>(
    initialTour?.destinations ?? ["batumi"],
  );
  const [durationKey, setDurationKey] = useState(
    initialTour?.meta.durationKey ?? "4hours",
  );
  const [priceFrom, setPriceFrom] = useState(
    String(initialTour?.meta.priceFrom ?? 0),
  );
  const [minPeople, setMinPeople] = useState(
    String(initialTour?.meta.minPeople ?? 4),
  );
  const [startTime, setStartTime] = useState(initialTour?.meta.startTime ?? "");
  const [popular, setPopular] = useState(initialTour?.meta.popular ?? false);
  const [exclusive, setExclusive] = useState(
    initialTour?.meta.exclusive ?? false,
  );
  const [images, setImages] = useState<string[]>(initialTour?.images ?? []);
  const [localeForms, setLocaleForms] = useState<
    Record<AppLocale, LocaleTourForm>
  >(() =>
    Object.fromEntries(
      routing.locales.map((loc) => [
        loc,
        initialTour
          ? localeFormFromContent(initialTour.content[loc])
          : emptyLocaleForm(),
      ]),
    ) as Record<AppLocale, LocaleTourForm>,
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

  function updateLocaleField<K extends keyof LocaleTourForm>(
    key: K,
    value: LocaleTourForm[K],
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
      [locale]: {
        title: source.title,
        routeLabel: source.routeLabel,
        subtitle: source.subtitle,
        outline: source.outline,
        includes: source.includes,
        highlights: source.highlights,
        clothingNote: source.clothingNote,
        sections: source.sections.map((section) => ({
          title: section.title,
          days: section.days.map((day) => ({
            label: day.label,
            description: day.description,
            images: [...day.images],
          })),
        })),
      },
    }));
    toast.info("ქართული ტექსტი დაკოპირდა - შეგიძლიათ თარგმნოთ.");
  }

  /** Keep section/day structure and day photos synced across all locales. */
  function updateProgramSections(sections: TourSectionForm[]) {
    setIsDirty(true);
    setLocaleForms((prev) => {
      const next = {
        ...prev,
        [locale]: { ...prev[locale], sections },
      };

      for (const loc of routing.locales) {
        if (loc === locale) continue;
        const existingSections = next[loc].sections;
        next[loc] = {
          ...next[loc],
          sections: sections.map((section, sectionIndex) => {
            const existingSection = existingSections[sectionIndex];
            return {
              title: existingSection?.title || section.title || "პროგრამა",
              days: section.days.map((day, dayIndex) => {
                const existingDay = existingSection?.days[dayIndex];
                return {
                  label: existingDay?.label ?? "",
                  description: existingDay?.description ?? "",
                  images: [...day.images],
                };
              }),
            };
          }),
        };
      }

      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const hasAnyTitle = routing.locales.some(
      (loc) => localeForms[loc].title.trim().length > 0,
    );
    if (!hasAnyTitle) {
      setError("ტურის სათაური ერთ ენაზე მაინც შეავსეთ.");
      setStep("content");
      return;
    }

    setSaving(true);

    const content = Object.fromEntries(
      routing.locales.map((loc) => [loc, buildLocaleContent(localeForms[loc])]),
    ) as Record<AppLocale, TourContent>;

    const payload = {
      ...(isEditing && recordId ? { id: recordId } : {}),
      destinations,
      meta: {
        durationKey,
        priceFrom: Number(priceFrom) || 0,
        minPeople: Number(minPeople) || 0,
        startTime: startTime.trim() || undefined,
        popular,
        exclusive,
      },
      images,
      content,
    };

    try {
      const response = await fetch(
        isEditing && recordId
          ? `/api/admin/tours/${encodeURIComponent(recordId)}`
          : "/api/admin/tours",
        {
          method: isEditing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error ?? "ტურის შენახვა ვერ მოხერხდა.");
      }

      setIsDirty(false);
      toast.success(isEditing ? "ტური განახლდა." : "ტური შეიქმნა.");
      router.push("/admin/tours");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "ტურის შენახვა ვერ მოხერხდა.",
      );
    } finally {
      setSaving(false);
    }
  }

  const steps: { id: TourStep; label: string }[] = [
    { id: "basic", label: "1. ძირითადი და სურათები" },
    { id: "content", label: "2. აღწერა და სიები" },
    { id: "program", label: "3. დღეების პროგრამა" },
  ];

  const showCopyButton =
    locale !== "ka" &&
    !form.title.trim() &&
    localeForms.ka.title.trim().length > 0;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap gap-2 rounded-2xl border border-black/10 bg-white p-3">
        {steps.map((item) => {
          const active = step === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setStep(item.id)}
              className={`rounded-xl px-4 py-2 text-[14px] font-semibold transition-colors md:text-[15px] ${
                active
                  ? "bg-[#DC2626] text-white"
                  : "border border-black/10 bg-white text-black/80 hover:bg-black/5"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {step === "basic" ? (
        <section className="space-y-5 rounded-2xl border border-black/10 bg-white p-5 sm:p-6">
          <h2 className="font-afacad text-xl font-semibold">
            ტურის პარამეტრები და სურათები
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
                  e.target.value as (typeof tourDurationKeys)[number],
                );
              }}
              options={tourDurationKeys.map((key) => ({
                value: key,
                label: tourDurationLabels[key],
              }))}
            />
            <AdminInput
              label="ფასი (₾-დან)"
              type="number"
              min={0}
              value={priceFrom}
              onChange={(e) => {
                setIsDirty(true);
                setPriceFrom(e.target.value);
              }}
            />
            <AdminInput
              label="მინ. ადამიანი"
              type="number"
              min={0}
              value={minPeople}
              onChange={(e) => {
                setIsDirty(true);
                setMinPeople(e.target.value);
              }}
            />
            <AdminInput
              label="დაწყების დრო"
              placeholder="10:00"
              value={startTime}
              onChange={(e) => {
                setIsDirty(true);
                setStartTime(e.target.value);
              }}
            />
          </div>

          <div className="flex flex-wrap gap-5">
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
            <label className="flex cursor-pointer items-center gap-2 text-[15px] font-medium">
              <input
                type="checkbox"
                checked={exclusive}
                onChange={(e) => {
                  setIsDirty(true);
                  setExclusive(e.target.checked);
                }}
                className="size-4 rounded border-black/20 accent-[#DC2626]"
              />
              ექსკლუზივი (exclusive ბეიჯი)
            </label>
          </div>

          <div>
            <p className="mb-1.5 text-[15px] font-medium text-black/85 md:text-[16px]">
              მთავარი გალერეა
            </p>
            <ImageUploadForProduct
              compact
              value={images}
              onChange={(urls) => {
                setIsDirty(true);
                setImages(urls);
              }}
            />
          </div>
        </section>
      ) : null}

      {step === "content" ? (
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

          <div className="grid gap-4 sm:grid-cols-2">
            <AdminInput
              label="სათაური"
              value={form.title}
              onChange={(e) => updateLocaleField("title", e.target.value)}
            />
            <AdminInput
              label="მარშრუტი"
              value={form.routeLabel}
              onChange={(e) => updateLocaleField("routeLabel", e.target.value)}
            />
          </div>

          {!isEditing && generatedSlug ? (
            <p className="text-[13px] text-black/60">
              ავტომატური ID:{" "}
              <span className="font-medium text-black/85">{generatedSlug}</span>
            </p>
          ) : null}

          <AdminInput
            label="ქვესათაური"
            value={form.subtitle}
            onChange={(e) => updateLocaleField("subtitle", e.target.value)}
            placeholder="მაგ: კულტურა • ღვინო • მთები"
          />
          <AdminTextarea
            label="მოკლე მონახაზი (თითო ხაზზე ერთი ეტაპი)"
            hint="ბარათზე გარეთ ჩანს მარშრუტის მთავარი პუნქტები"
            value={form.outline}
            onChange={(e) => updateLocaleField("outline", e.target.value)}
          />
          <AdminTextarea
            label="ღირებულებაში შედის (თითო ხაზზე ერთი)"
            value={form.includes}
            onChange={(e) => updateLocaleField("includes", e.target.value)}
          />
          <AdminTextarea
            label="ღირსშესანიშნაობები (თითო ხაზზე ერთი)"
            value={form.highlights}
            onChange={(e) => updateLocaleField("highlights", e.target.value)}
          />
          <AdminInput
            label="შენიშვნა"
            value={form.clothingNote}
            onChange={(e) => updateLocaleField("clothingNote", e.target.value)}
          />
        </section>
      ) : null}

      {step === "program" ? (
        <section className="space-y-4 rounded-2xl border border-black/10 bg-white p-5 sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-afacad text-xl font-semibold">
                დეტალური პროგრამა
              </h2>
              <p className="mt-0.5 text-[14px] text-black/60">
                სექციები და დღეები ბარათის გახსნისას ჩანს. ფოტოები ყველა ენაზე საერთოა.
              </p>
            </div>
            <LocaleTabs
              active={locale}
              onChange={setLocale}
              filledLocales={filledLocales}
            />
          </div>

          <TourProgramEditor
            sections={form.sections}
            onChange={updateProgramSections}
          />
        </section>
      ) : null}

      <StickySaveBar
        saving={saving}
        isDirty={isDirty}
        submitLabel={
          saving
            ? "ინახება…"
            : isEditing
              ? "ტურის განახლება"
              : "ტურის შექმნა"
        }
        cancelHref="/admin/tours"
        error={error}
      />
    </form>
  );
}
