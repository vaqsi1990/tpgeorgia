"use client";

import { AdminInput, AdminTextarea } from "@/components/admin/AdminField";
import ImageUploadForProduct from "@/components/productimage";
import { ArrowDown, ArrowUp, ChevronDown, Trash2 } from "lucide-react";
import { useState } from "react";

export type TourDayForm = {
  label: string;
  description: string;
  images: string[];
};

export type TourSectionForm = {
  title: string;
  days: TourDayForm[];
};

type TourProgramEditorProps = {
  sections: TourSectionForm[];
  onChange: (sections: TourSectionForm[]) => void;
};

const emptyDay = (): TourDayForm => ({
  label: "",
  description: "",
  images: [],
});

const emptySection = (): TourSectionForm => ({
  title: "ტურის პროგრამა",
  days: [emptyDay()],
});

export function createDefaultSections(): TourSectionForm[] {
  return [emptySection()];
}

export function sectionsFromContent(
  sections: {
    title: string;
    days: { label: string; description: string; images?: string[] }[];
  }[],
): TourSectionForm[] {
  if (sections.length === 0) return createDefaultSections();
  return sections.map((section) => ({
    title: section.title,
    days:
      section.days.length > 0
        ? section.days.map((day) => ({
            label: day.label,
            description: day.description,
            images: day.images ?? [],
          }))
        : [emptyDay()],
  }));
}

function dayKey(sectionIndex: number, dayIndex: number) {
  return `${sectionIndex}-${dayIndex}`;
}

export default function TourProgramEditor({
  sections,
  onChange,
}: TourProgramEditorProps) {
  const [expandedDays, setExpandedDays] = useState<Record<string, boolean>>(() => {
    const totalDays = sections.reduce((sum, sec) => sum + sec.days.length, 0);
    if (totalDays > 2) return {};
    const initial: Record<string, boolean> = {};
    sections.forEach((sec, sIdx) => {
      sec.days.forEach((_, dIdx) => {
        initial[dayKey(sIdx, dIdx)] = true;
      });
    });
    return initial;
  });

  function toggleDay(sIdx: number, dIdx: number) {
    const key = dayKey(sIdx, dIdx);
    setExpandedDays((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function updateSection(sectionIndex: number, patch: Partial<TourSectionForm>) {
    onChange(
      sections.map((section, index) =>
        index === sectionIndex ? { ...section, ...patch } : section,
      ),
    );
  }

  function moveSection(sectionIndex: number, direction: -1 | 1) {
    const targetIndex = sectionIndex + direction;
    if (targetIndex < 0 || targetIndex >= sections.length) return;
    const copy = [...sections];
    const [moved] = copy.splice(sectionIndex, 1);
    copy.splice(targetIndex, 0, moved);
    onChange(copy);
  }

  function updateDay(
    sectionIndex: number,
    dayIndex: number,
    patch: Partial<TourDayForm>,
  ) {
    onChange(
      sections.map((section, sIndex) => {
        if (sIndex !== sectionIndex) return section;
        return {
          ...section,
          days: section.days.map((day, dIndex) =>
            dIndex === dayIndex ? { ...day, ...patch } : day,
          ),
        };
      }),
    );
  }

  function moveDay(sectionIndex: number, dayIndex: number, direction: -1 | 1) {
    const days = sections[sectionIndex]?.days ?? [];
    const targetIndex = dayIndex + direction;
    if (targetIndex < 0 || targetIndex >= days.length) return;

    onChange(
      sections.map((section, sIndex) => {
        if (sIndex !== sectionIndex) return section;
        const copy = [...section.days];
        const [moved] = copy.splice(dayIndex, 1);
        copy.splice(targetIndex, 0, moved);
        return { ...section, days: copy };
      }),
    );
  }

  function addSection() {
    const nextIndex = sections.length;
    onChange([...sections, emptySection()]);
    setExpandedDays((prev) => ({
      ...prev,
      [dayKey(nextIndex, 0)]: true,
    }));
  }

  function removeSection(sectionIndex: number) {
    if (sections.length === 1) {
      onChange([emptySection()]);
      setExpandedDays({ [dayKey(0, 0)]: true });
      return;
    }
    onChange(sections.filter((_, index) => index !== sectionIndex));
  }

  function addDay(sectionIndex: number) {
    const nextDayIndex = sections[sectionIndex]?.days.length ?? 0;
    onChange(
      sections.map((section, index) =>
        index === sectionIndex
          ? { ...section, days: [...section.days, emptyDay()] }
          : section,
      ),
    );
    setExpandedDays((prev) => ({
      ...prev,
      [dayKey(sectionIndex, nextDayIndex)]: true,
    }));
  }

  function removeDay(sectionIndex: number, dayIndex: number) {
    onChange(
      sections.map((section, sIndex) => {
        if (sIndex !== sectionIndex) return section;
        const nextDays =
          section.days.length === 1
            ? [emptyDay()]
            : section.days.filter((_, dIndex) => dIndex !== dayIndex);
        return { ...section, days: nextDays };
      }),
    );
  }

  return (
    <div className="space-y-5">
      {sections.map((section, sectionIndex) => (
        <div
          key={sectionIndex}
          className="space-y-4 rounded-2xl border border-black/10 bg-[#f9fcfb] p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[16px] font-semibold text-black md:text-[18px]">
              სექცია {sectionIndex + 1}
            </p>
            <div className="flex items-center gap-1.5">
              {sections.length > 1 ? (
                <>
                  <button
                    type="button"
                    disabled={sectionIndex === 0}
                    onClick={() => moveSection(sectionIndex, -1)}
                    aria-label="სექციის ზემოთ ატანა"
                    className="rounded-lg border border-black/15 bg-white p-1.5 text-black/70 hover:bg-black/5 disabled:opacity-40"
                  >
                    <ArrowUp className="size-4" />
                  </button>
                  <button
                    type="button"
                    disabled={sectionIndex === sections.length - 1}
                    onClick={() => moveSection(sectionIndex, 1)}
                    aria-label="სექციის ქვემოთ ჩატანა"
                    className="rounded-lg border border-black/15 bg-white p-1.5 text-black/70 hover:bg-black/5 disabled:opacity-40"
                  >
                    <ArrowDown className="size-4" />
                  </button>
                </>
              ) : null}
              <button
                type="button"
                onClick={() => removeSection(sectionIndex)}
                className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-[14px] font-medium text-red-700 hover:bg-red-50"
              >
                <Trash2 className="size-3.5" aria-hidden />
                წაშლა
              </button>
            </div>
          </div>

          <AdminInput
            label="სექციის სათაური"
            value={section.title}
            onChange={(e) => updateSection(sectionIndex, { title: e.target.value })}
            placeholder="მაგ: დღეები 1–2: თბილისი და მცხეთა"
          />

          <div className="space-y-3">
            {section.days.map((day, dayIndex) => {
              const isExpanded = Boolean(
                expandedDays[dayKey(sectionIndex, dayIndex)],
              );

              return (
                <div
                  key={dayIndex}
                  className="overflow-hidden rounded-xl border border-black/10 bg-white"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-black/[0.02] px-3.5 py-2.5">
                    <button
                      type="button"
                      onClick={() => toggleDay(sectionIndex, dayIndex)}
                      aria-expanded={isExpanded}
                      className="flex min-w-0 flex-1 items-center gap-2 text-left"
                    >
                      <ChevronDown
                        className={`size-4 shrink-0 text-black/60 transition-transform ${
                          isExpanded ? "rotate-180" : ""
                        }`}
                        aria-hidden
                      />
                      <span className="shrink-0 text-[15px] font-semibold text-black">
                        დღე {dayIndex + 1}
                      </span>
                      {day.label ? (
                        <span className="truncate text-[14px] text-black/65">
                          — {day.label}
                        </span>
                      ) : null}
                      {day.images.length > 0 ? (
                        <span className="shrink-0 rounded-full bg-black/8 px-2 py-0.5 text-[12px] font-medium text-black/70">
                          {day.images.length} ფოტო
                        </span>
                      ) : null}
                    </button>

                    <div className="flex shrink-0 items-center gap-1">
                      {section.days.length > 1 ? (
                        <>
                          <button
                            type="button"
                            disabled={dayIndex === 0}
                            onClick={() => moveDay(sectionIndex, dayIndex, -1)}
                            aria-label="დღის ზემოთ ატანა"
                            className="rounded-lg border border-black/10 bg-white p-1.5 text-black/70 hover:bg-black/5 disabled:opacity-40"
                          >
                            <ArrowUp className="size-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={dayIndex === section.days.length - 1}
                            onClick={() => moveDay(sectionIndex, dayIndex, 1)}
                            aria-label="დღის ქვემოთ ჩატანა"
                            className="rounded-lg border border-black/10 bg-white p-1.5 text-black/70 hover:bg-black/5 disabled:opacity-40"
                          >
                            <ArrowDown className="size-3.5" />
                          </button>
                        </>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => removeDay(sectionIndex, dayIndex)}
                        aria-label="დღის წაშლა"
                        className="rounded-lg border border-red-200 bg-white p-1.5 text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </div>

                  {isExpanded ? (
                    <div className="space-y-3 border-t border-black/8 p-3.5">
                      <AdminInput
                        label="დღის სათაური"
                        value={day.label}
                        onChange={(e) =>
                          updateDay(sectionIndex, dayIndex, {
                            label: e.target.value,
                          })
                        }
                        placeholder="მაგ: დღე 1: ჩასვლა თბილისში"
                      />
                      <AdminTextarea
                        label="დღის აღწერა"
                        value={day.description}
                        onChange={(e) =>
                          updateDay(sectionIndex, dayIndex, {
                            description: e.target.value,
                          })
                        }
                      />
                      <div>
                        <p className="mb-1 text-[15px] font-medium text-black/85">
                          დღის სურათები
                        </p>
                        <p className="mb-2 text-[13px] text-black/55">
                          ამ დღისთვის ცალკე სურათები — ყველა ენაზე ერთნაირად გამოჩნდება.
                        </p>
                        <ImageUploadForProduct
                          compact
                          value={day.images}
                          onChange={(images) =>
                            updateDay(sectionIndex, dayIndex, { images })
                          }
                        />
                      </div>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => addDay(sectionIndex)}
            className="cursor-pointer rounded-xl border border-dashed border-[#DC2626]/40 px-4 py-2 text-[15px] font-medium text-[#DC2626] transition-colors hover:bg-[#DC2626]/5"
          >
            + დღის დამატება
          </button>
        </div>
      ))}

      <button
        type="button"
        onClick={addSection}
        className="w-full cursor-pointer rounded-xl border border-dashed border-[#DC2626]/40 px-4 py-3 text-[15px] font-medium text-[#DC2626] transition-colors hover:bg-[#DC2626]/5"
      >
        + სექციის დამატება
      </button>
    </div>
  );
}
