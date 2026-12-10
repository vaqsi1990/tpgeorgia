"use client";

import { AdminInput, AdminTextarea } from "@/components/admin/AdminField";
import { useAdminToast } from "@/components/admin/AdminToast";
import StickySaveBar, {
  useUnsavedChangesWarning,
} from "@/components/admin/StickySaveBar";
import ImageUploadForProduct from "@/components/productimage";
import { localeLabels } from "@/i18n/routing";
import {
  emptyAttractionContentMap,
  emptyPlaceContentMap,
  placeLocales,
  type AttractionLocaleContentMap,
  type PlaceContent,
  type PlaceLocale,
  type PlaceLocaleContentMap,
  type StoredPlaceRecord,
} from "@/lib/place-types";
import { slugFromTitles } from "@/lib/slug";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

type PlaceStep = "basic" | "content" | "attractions";

type PlaceLocaleEditorContent = {
  name: string;
  imageAlt: string;
  lead: string;
  body: string;
  attractionsTitle: string;
};

type AttractionForm = {
  id: string;
  slug: string;
  image: string;
  parentId: string;
  mapUrl: string;
  mapLat: string;
  mapLng: string;
  coordsAutoExtracted?: boolean;
  content: AttractionLocaleContentMap;
};

function combineParagraphs(content: PlaceContent): string {
  return [content.p1, content.p2, content.p3]
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
    .join("\n\n");
}

function splitParagraphs(body: string): { p1: string; p2: string; p3: string } {
  const paragraphs = body
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return {
    p1: paragraphs[0] ?? "",
    p2: paragraphs[1] ?? "",
    p3: paragraphs.slice(2).join("\n\n"),
  };
}

function editorContentFromPlace(
  contentMap: PlaceLocaleContentMap,
): Record<PlaceLocale, PlaceLocaleEditorContent> {
  return Object.fromEntries(
    placeLocales.map((loc) => {
      const entry = contentMap[loc];
      return [
        loc,
        {
          name: entry.name,
          imageAlt: entry.imageAlt,
          lead: entry.lead,
          body: combineParagraphs(entry),
          attractionsTitle: entry.attractionsTitle,
        },
      ];
    }),
  ) as Record<PlaceLocale, PlaceLocaleEditorContent>;
}

function placeContentFromEditor(
  editorMap: Record<PlaceLocale, PlaceLocaleEditorContent>,
): PlaceLocaleContentMap {
  const result = emptyPlaceContentMap();
  for (const loc of placeLocales) {
    const entry = editorMap[loc];
    const { p1, p2, p3 } = splitParagraphs(entry.body);
    result[loc] = {
      name: entry.name,
      imageAlt: entry.imageAlt,
      lead: entry.lead,
      p1,
      p2,
      p3,
      attractionsTitle: entry.attractionsTitle,
    };
  }
  return result;
}

function extractCoordsFromMapUrl(
  url: string,
): { lat: string; lng: string } | null {
  const patterns = [
    /@(-?\d+\.\d+),(-?\d+\.\d+)/,
    /[?&]q=(-?\d+\.\d+),(-?\d+\.\d+)/,
    /!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/,
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) {
      return { lat: match[1], lng: match[2] };
    }
  }
  return null;
}

function newAttraction(): AttractionForm {
  return {
    id: crypto.randomUUID(),
    slug: "",
    image: "",
    parentId: "",
    mapUrl: "",
    mapLat: "",
    mapLng: "",
    content: emptyAttractionContentMap(),
  };
}

function attractionFromRecord(
  attraction: StoredPlaceRecord["attractions"][number],
): AttractionForm {
  return {
    id: attraction.id,
    slug: attraction.slug,
    image: attraction.image,
    parentId: attraction.parentId ?? "",
    mapUrl: attraction.mapUrl ?? "",
    mapLat: attraction.mapLat === null ? "" : String(attraction.mapLat),
    mapLng: attraction.mapLng === null ? "" : String(attraction.mapLng),
    content: attraction.content,
  };
}

function parseCoord(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const number = Number(trimmed);
  return Number.isFinite(number) ? number : null;
}

function PlaceLocaleButtons({
  active,
  onChange,
  filledLocales,
}: {
  active: PlaceLocale;
  onChange: (locale: PlaceLocale) => void;
  filledLocales: Record<PlaceLocale, boolean>;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {placeLocales.map((item) => {
        const isActive = active === item;
        const isFilled = filledLocales[item];
        return (
          <button
            key={item}
            type="button"
            onClick={() => onChange(item)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[15px] font-medium transition-colors md:text-[16px] ${
              isActive
                ? "bg-[#DC2626] text-white"
                : "border border-black/15 bg-white text-black hover:bg-black/5"
            }`}
          >
            <span>{localeLabels[item]}</span>
            {isFilled ? (
              <span
                className={`text-[13px] font-bold ${
                  isActive ? "text-white" : "text-green-700"
                }`}
              >
                ✓
              </span>
            ) : (
              <span
                className={`size-1.5 rounded-full ${
                  isActive ? "bg-white/60" : "bg-black/25"
                }`}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}

export default function PlaceForm({
  initialPlace,
}: {
  initialPlace?: StoredPlaceRecord;
}) {
  const router = useRouter();
  const { toast } = useAdminToast();
  const isEditing = Boolean(initialPlace);

  const [step, setStep] = useState<PlaceStep>("basic");
  const [locale, setLocale] = useState<PlaceLocale>("ka");
  const [image, setImage] = useState(initialPlace?.image ?? "");
  const [published, setPublished] = useState(initialPlace?.published ?? true);
  const [sortOrder, setSortOrder] = useState(
    String(initialPlace?.sortOrder ?? 0),
  );
  const [editorContent, setEditorContent] = useState<
    Record<PlaceLocale, PlaceLocaleEditorContent>
  >(() =>
    editorContentFromPlace(initialPlace?.content ?? emptyPlaceContentMap()),
  );
  const [attractions, setAttractions] = useState<AttractionForm[]>(
    initialPlace?.attractions.map(attractionFromRecord) ?? [],
  );
  const [isDirty, setIsDirty] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useUnsavedChangesWarning(isDirty && !saving);

  const placeText = editorContent[locale];

  const filledPlaceLocales = useMemo(
    () =>
      Object.fromEntries(
        placeLocales.map((loc) => [
          loc,
          editorContent[loc].name.trim().length > 0,
        ]),
      ) as Record<PlaceLocale, boolean>,
    [editorContent],
  );

  const generatedSlug = useMemo(
    () =>
      slugFromTitles(
        placeLocales
          .map((item) => editorContent[item].name.trim())
          .filter(Boolean),
      ),
    [editorContent],
  );

  function updatePlaceField<K extends keyof PlaceLocaleEditorContent>(
    key: K,
    value: string,
  ) {
    setIsDirty(true);
    setEditorContent((prev) => ({
      ...prev,
      [locale]: { ...prev[locale], [key]: value },
    }));
  }

  function updateAttraction(id: string, patch: Partial<AttractionForm>) {
    setIsDirty(true);
    setAttractions((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  }

  function handleAttractionMapUrlChange(id: string, url: string) {
    const coords = extractCoordsFromMapUrl(url);
    if (coords) {
      updateAttraction(id, {
        mapUrl: url,
        mapLat: coords.lat,
        mapLng: coords.lng,
        coordsAutoExtracted: true,
      });
    } else {
      updateAttraction(id, {
        mapUrl: url,
        coordsAutoExtracted: false,
      });
    }
  }

  function updateAttractionText(
    id: string,
    key: keyof AttractionLocaleContentMap["ka"],
    value: string,
  ) {
    setIsDirty(true);
    setAttractions((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              content: {
                ...item.content,
                [locale]: { ...item.content[locale], [key]: value },
              },
            }
          : item,
      ),
    );
  }

  function moveAttraction(index: number, direction: -1 | 1) {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= attractions.length) return;
    setIsDirty(true);
    setAttractions((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(nextIndex, 0, item);
      return copy;
    });
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");

    if (!placeLocales.some((item) => editorContent[item].name.trim())) {
      setError("ადგილის სახელი ერთ ენაზე მაინც შეავსეთ.");
      setStep("content");
      return;
    }

    const missingAttraction = attractions.find(
      (attraction) =>
        !attraction.image.trim() ||
        !placeLocales.some((item) => attraction.content[item].name.trim()),
    );
    if (missingAttraction) {
      setError(
        "ყველა ღირსშესანიშნაობას სჭირდება სურათი და სახელი ერთ ენაზე მაინც.",
      );
      setStep("attractions");
      return;
    }

    setSaving(true);

    const payload = {
      ...(isEditing && initialPlace ? { id: initialPlace.id } : {}),
      image: image.trim(),
      published,
      sortOrder: Number(sortOrder) || 0,
      content: placeContentFromEditor(editorContent),
      attractions: attractions.map((attraction) => ({
        id: attraction.id,
        slug: attraction.slug.trim(),
        image: attraction.image.trim(),
        parentId: attraction.parentId || null,
        mapUrl: attraction.mapUrl.trim() || null,
        mapLat: parseCoord(attraction.mapLat),
        mapLng: parseCoord(attraction.mapLng),
        content: attraction.content,
      })),
    };

    try {
      const response = await fetch(
        isEditing && initialPlace
          ? `/api/admin/places/${encodeURIComponent(initialPlace.id)}`
          : "/api/admin/places",
        {
          method: isEditing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error ?? "ადგილის შენახვა ვერ მოხერხდა.");
      }

      setIsDirty(false);
      toast.success(isEditing ? "ადგილი განახლდა." : "ადგილი შეიქმნა.");
      router.push("/admin/places");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "ადგილის შენახვა ვერ მოხერხდა.",
      );
    } finally {
      setSaving(false);
    }
  }

  const steps: { id: PlaceStep; label: string }[] = [
    { id: "basic", label: "1. ძირითადი და სურათი" },
    { id: "content", label: "2. ტექსტები (4 ენა)" },
    {
      id: "attractions",
      label: `3. ღირსშესანიშნაობები (${attractions.length})`,
    },
  ];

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
          <h2 className="font-afacad text-xl font-semibold">პარამეტრები</h2>
          {isEditing && initialPlace ? (
            <p className="text-[14px] text-black/60">
              მისამართი:{" "}
              <span className="font-medium text-black/85">
                /places/{initialPlace.id}
              </span>
            </p>
          ) : null}

          <label className="flex cursor-pointer items-center gap-2 text-[15px] font-medium">
            <input
              type="checkbox"
              checked={published}
              onChange={(event) => {
                setIsDirty(true);
                setPublished(event.target.checked);
              }}
              className="size-4 rounded border-black/20 accent-[#DC2626]"
            />
            გამოქვეყნებული (საიტზე ჩანს)
          </label>

          <AdminInput
            label="რიგითობა"
            type="number"
            value={sortOrder}
            onChange={(event) => {
              setIsDirty(true);
              setSortOrder(event.target.value);
            }}
            hint="მცირე რიცხვი სიაში უფრო წინ ჩანს"
          />

          <div>
            <p className="mb-1.5 block text-[15px] font-medium text-black/85 md:text-[16px]">
              მთავარი სურათი
            </p>
            <ImageUploadForProduct
              maxImages={1}
              compact
              value={image ? [image] : []}
              onChange={(urls) => {
                setIsDirty(true);
                setImage(urls.slice(0, 1)[0]?.trim() ?? "");
              }}
            />
          </div>
        </section>
      ) : null}

      {step === "content" ? (
        <section className="space-y-4 rounded-2xl border border-black/10 bg-white p-5 sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-afacad text-xl font-semibold">
              ტექსტი ენების მიხედვით
            </h2>
            <PlaceLocaleButtons
              active={locale}
              onChange={setLocale}
              filledLocales={filledPlaceLocales}
            />
          </div>

          <AdminInput
            label="სახელი"
            value={placeText.name}
            onChange={(event) => updatePlaceField("name", event.target.value)}
          />
          {!isEditing && generatedSlug ? (
            <p className="text-[13px] text-black/60">
              ავტომატური მისამართი:{" "}
              <span className="font-medium text-black/85">
                /places/{generatedSlug}
              </span>
            </p>
          ) : null}

          <AdminTextarea
            label="შესავალი"
            value={placeText.lead}
            onChange={(event) => updatePlaceField("lead", event.target.value)}
            className="min-h-24"
          />

          <AdminTextarea
            label="მთავარი ტექსტი"
            value={placeText.body}
            onChange={(event) => updatePlaceField("body", event.target.value)}
            className="min-h-56"
            hint="ახალი აბზაცისთვის დატოვეთ ცარიელი ხაზი"
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <AdminInput
              label="სურათის აღწერა"
              value={placeText.imageAlt}
              onChange={(event) =>
                updatePlaceField("imageAlt", event.target.value)
              }
            />
            <AdminInput
              label="ღირსშესანიშნაობების სათაური"
              value={placeText.attractionsTitle}
              onChange={(event) =>
                updatePlaceField("attractionsTitle", event.target.value)
              }
            />
          </div>
        </section>
      ) : null}

      {step === "attractions" ? (
        <section className="space-y-4 rounded-2xl border border-black/10 bg-white p-5 sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-afacad text-xl font-semibold">
              ღირსშესანიშნაობები
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <PlaceLocaleButtons
                active={locale}
                onChange={setLocale}
                filledLocales={filledPlaceLocales}
              />
              <button
                type="button"
                onClick={() => {
                  setIsDirty(true);
                  setAttractions((prev) => [...prev, newAttraction()]);
                }}
                className="rounded-xl bg-[#DC2626] px-4 py-2 text-[14px] font-medium text-white hover:opacity-90"
              >
                + დამატება
              </button>
            </div>
          </div>

          {attractions.length === 0 ? (
            <p className="text-[15px] text-black/60">
              ღირსშესანიშნაობა ჯერ არ არის დამატებული.
            </p>
          ) : (
            <div className="space-y-4">
              {attractions.map((attraction, index) => {
                const text = attraction.content[locale];
                const title =
                  text.name ||
                  attraction.content.ka.name ||
                  `ღირსშესანიშნაობა ${index + 1}`;
                return (
                  <details
                    key={attraction.id}
                    className="rounded-xl border border-black/10 p-4"
                  >
                    <summary className="cursor-pointer text-[16px] font-semibold md:text-[17px]">
                      {title}
                    </summary>
                    <div className="mt-4 space-y-4">
                      <AdminInput
                        label="სახელი"
                        value={text.name}
                        onChange={(event) =>
                          updateAttractionText(
                            attraction.id,
                            "name",
                            event.target.value,
                          )
                        }
                      />

                      <div>
                        <p className="mb-1.5 block text-[15px] font-medium text-black/85 md:text-[16px]">
                          სურათი
                        </p>
                        <ImageUploadForProduct
                          maxImages={1}
                          compact
                          value={attraction.image ? [attraction.image] : []}
                          onChange={(urls) =>
                            updateAttraction(attraction.id, {
                              image: urls.slice(0, 1)[0]?.trim() ?? "",
                            })
                          }
                        />
                      </div>

                      <AdminTextarea
                        label="აღწერა"
                        value={text.description}
                        onChange={(event) =>
                          updateAttractionText(
                            attraction.id,
                            "description",
                            event.target.value,
                          )
                        }
                        className="min-h-36"
                      />

                      <div>
                        <AdminInput
                          label="რუკის ბმული"
                          value={attraction.mapUrl}
                          onChange={(event) =>
                            handleAttractionMapUrlChange(
                              attraction.id,
                              event.target.value,
                            )
                          }
                          placeholder="ჩასვით Google Maps ბმული"
                        />
                        {attraction.coordsAutoExtracted ? (
                          <p className="mt-1 text-[13px] font-medium text-green-700">
                            კოორდინატები ავტომატურად შეივსო ({attraction.mapLat},{" "}
                            {attraction.mapLng})
                          </p>
                        ) : null}
                      </div>

                      <details className="rounded-xl border border-black/10 bg-black/[0.02] p-3.5">
                        <summary className="cursor-pointer text-[14px] font-medium text-black/80">
                          დამატებითი პარამეტრები (ბმული, კოორდინატები, ქვეჯგუფი)
                        </summary>
                        <div className="mt-4 space-y-4">
                          <AdminInput
                            label="ბმულის ნაწილი"
                            value={attraction.slug}
                            onChange={(event) =>
                              updateAttraction(attraction.id, {
                                slug: event.target.value,
                              })
                            }
                            placeholder="მაგ: batumi"
                            hint="ცარიელი რომ დატოვოთ, სახელიდან შეივსება"
                          />
                          <label className="block">
                            <span className="mb-1.5 block text-[15px] font-medium text-black/85 md:text-[16px]">
                              მშობელი ღირსშესანიშნაობა
                            </span>
                            <select
                              value={attraction.parentId}
                              onChange={(event) =>
                                updateAttraction(attraction.id, {
                                  parentId: event.target.value,
                                })
                              }
                              className="w-full rounded-xl border border-black/15 bg-white px-3.5 py-2.5 text-[15px] text-black outline-none focus:border-[#DC2626]"
                            >
                              <option value="">
                                არ აქვს - მთავარ სიაში ჩანს
                              </option>
                              {attractions
                                .filter((item) => item.id !== attraction.id)
                                .map((item) => (
                                  <option key={item.id} value={item.id}>
                                    {item.content[locale].name ||
                                      item.content.ka.name ||
                                      item.slug ||
                                      item.id}
                                  </option>
                                ))}
                            </select>
                          </label>
                          <AdminInput
                            label="ქვესიის სათაური"
                            value={text.groupTitle}
                            onChange={(event) =>
                              updateAttractionText(
                                attraction.id,
                                "groupTitle",
                                event.target.value,
                              )
                            }
                            hint="ჩანს, თუ ამ ღირსშესანიშნაობას ქვეპუნქტები აქვს. მაგალითად: მარანები"
                          />
                          <div className="grid gap-4 sm:grid-cols-2">
                            <AdminInput
                              label="განედი"
                              value={attraction.mapLat}
                              onChange={(event) =>
                                updateAttraction(attraction.id, {
                                  mapLat: event.target.value,
                                })
                              }
                              placeholder="41.6168"
                            />
                            <AdminInput
                              label="გრძედი"
                              value={attraction.mapLng}
                              onChange={(event) =>
                                updateAttraction(attraction.id, {
                                  mapLng: event.target.value,
                                })
                              }
                              placeholder="41.6367"
                            />
                          </div>
                        </div>
                      </details>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => moveAttraction(index, -1)}
                          className="rounded-lg border border-black/15 px-3 py-1.5 text-[14px] font-medium hover:bg-black/5"
                        >
                          ზემოთ
                        </button>
                        <button
                          type="button"
                          onClick={() => moveAttraction(index, 1)}
                          className="rounded-lg border border-black/15 px-3 py-1.5 text-[14px] font-medium hover:bg-black/5"
                        >
                          ქვემოთ
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setIsDirty(true);
                            setAttractions((prev) =>
                              prev.filter((item) => item.id !== attraction.id),
                            );
                          }}
                          className="rounded-lg border border-red-200 px-3 py-1.5 text-[14px] font-medium text-red-700 hover:bg-red-50"
                        >
                          წაშლა
                        </button>
                      </div>
                    </div>
                  </details>
                );
              })}
            </div>
          )}
        </section>
      ) : null}

      <StickySaveBar
        saving={saving}
        isDirty={isDirty}
        submitLabel={saving ? "ინახება…" : "შენახვა"}
        cancelHref="/admin/places"
        error={error}
      />
    </form>
  );
}
