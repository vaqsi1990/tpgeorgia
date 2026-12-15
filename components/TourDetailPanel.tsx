"use client";

import CollapsibleDetailSection from "@/components/CollapsibleDetailSection";
import { GalleryLightbox } from "@/components/GalleryLightbox";
import type { TourContent } from "@/data/tour-content";
import { isNextOptimizableImage } from "@/lib/catalog-images";
import { useTranslations } from "next-intl";
import Image from "next/image";

type TourDetailPanelProps = {
  content: TourContent;
  tourId: string;
};

function DayImages({
  images,
  altPrefix,
}: {
  images: string[];
  altPrefix: string;
}) {
  const tGallery = useTranslations("Gallery");
  const lightboxImages = images.map((src, index) => ({
    id: index,
    src,
    alt: `${altPrefix} ${index + 1}`,
  }));

  return (
    <GalleryLightbox
      images={lightboxImages}
      closeLabel={tGallery("lightbox.close")}
      prevLabel={tGallery("lightbox.prev")}
      nextLabel={tGallery("lightbox.next")}
      counterLabel={(current, total) =>
        tGallery("lightbox.counter", { current, total })
      }
    >
      {(open) => (
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {images.map((src, index) => (
            <button
              key={`${src}-${index}`}
              type="button"
              onClick={() => open(index)}
              className="group relative aspect-[4/3] overflow-hidden rounded-xl bg-[#f3f4f4]"
              aria-label={`${altPrefix} ${index + 1}`}
            >
              {isNextOptimizableImage(src) ? (
                <Image
                  src={src}
                  alt={`${altPrefix} ${index + 1}`}
                  fill
                  sizes="(max-width: 640px) 50vw, 240px"
                  loading="lazy"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              ) : (
                <img
                  src={src}
                  alt={`${altPrefix} ${index + 1}`}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              )}
            </button>
          ))}
        </div>
      )}
    </GalleryLightbox>
  );
}

export default function TourDetailPanel({ content, tourId }: TourDetailPanelProps) {
  const t = useTranslations("Tours");

  return (
    <div className="space-y-4 sm:space-y-5">
      {content.subtitle ? (
        <p className="whitespace-pre-line rounded-2xl border border-[#38ab8a]/20 bg-gradient-to-r from-[#38ab8a]/[0.07] to-transparent px-5 py-4 text-[16px] leading-[1.75] text-black md:text-[18px]">
          {content.subtitle}
        </p>
      ) : null}

      {content.outline.some((item) => item.trim().length > 0) ? (
        <CollapsibleDetailSection
          title={t("outlineTitle")}
          expandLabel={t("showMore")}
          collapseLabel={t("showLess")}
        >
          <ol className="space-y-3">
            {content.outline.map((item, index) => (
              <li
                key={`${tourId}-outline-${index}`}
                className="flex items-start gap-4 rounded-2xl border border-black/6 bg-[#fafcfb] px-4 py-3.5 sm:px-5"
              >
                <span className="font-afacad flex size-8 shrink-0 items-center justify-center rounded-full bg-[#DC2626] text-sm font-semibold text-white">
                  {index + 1}
                </span>
                <span className="pt-1 text-[16px] leading-relaxed text-black md:text-[18px]">
                  {item}
                </span>
              </li>
            ))}
          </ol>
        </CollapsibleDetailSection>
      ) : null}

      {content.sections.length > 0 ? (
        <CollapsibleDetailSection
          title={t("programTitle")}
          expandLabel={t("showMore")}
          collapseLabel={t("showLess")}
          defaultOpen
        >
          <div className="space-y-6">
            {content.sections.map((section, sectionIndex) => (
              <div key={`${tourId}-section-${sectionIndex}`}>
                {content.sections.length > 1 && section.title ? (
                  <h3 className="font-afacad mb-3 text-[17px] font-semibold text-[#0f4f4f] sm:text-lg">
                    {section.title}
                  </h3>
                ) : null}
                <div className="space-y-3">
                  {section.days.map((day, dayIndex) => (
                    <div
                      key={`${tourId}-day-${sectionIndex}-${dayIndex}`}
                      className="relative overflow-hidden rounded-2xl border border-black/8 bg-[#fafcfb] py-4 pl-5 pr-4 sm:pl-6 sm:pr-5"
                    >
                      <span
                        className="absolute inset-y-3 left-0 w-1 rounded-full bg-[#DC2626]"
                        aria-hidden
                      />
                      {day.label ? (
                        <p className="mb-2 text-[16px] font-semibold text-[#0f4f4f] md:text-[18px]">
                          {day.label}
                        </p>
                      ) : null}
                      {day.description ? (
                        <p className="whitespace-pre-line text-[16px] leading-[1.8] text-black/80 md:text-[18px]">
                          {day.description}
                        </p>
                      ) : null}
                      {day.images && day.images.length > 0 ? (
                        <DayImages
                          images={day.images}
                          altPrefix={day.label || t("programTitle")}
                        />
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CollapsibleDetailSection>
      ) : null}

      {content.includes.some((item) => item.trim().length > 0) ? (
        <CollapsibleDetailSection
          title={t("includesTitle")}
          expandLabel={t("showMore")}
          collapseLabel={t("showLess")}
        >
          <ul className="grid gap-3 sm:grid-cols-2">
            {content.includes.map((item, index) => (
              <li
                key={`${tourId}-include-${index}`}
                className="flex items-start gap-3 rounded-2xl border border-[#991B1B] bg-[#DC2626] px-4 py-3 text-[15px] text-white md:text-[18px]"
              >
                <span
                  className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-[#DC2626] text-[11px] text-white"
                  aria-hidden
                >
                  ✓
                </span>
                {item}
              </li>
            ))}
          </ul>
        </CollapsibleDetailSection>
      ) : null}

      {content.highlights && content.highlights.length > 0 ? (
        <CollapsibleDetailSection
          title={t("highlightsTitle")}
          expandLabel={t("showMore")}
          collapseLabel={t("showLess")}
        >
          <ul className="grid gap-3 sm:grid-cols-2">
            {content.highlights.map((item, index) => (
              <li
                key={`${tourId}-highlight-${index}`}
                className="flex items-start gap-3 rounded-2xl border border-[#991B1B] bg-[#DC2626] px-4 py-3 text-[15px] md:text-[18px] text-white"
              >
                <span
                  className="mt-2 size-2 shrink-0 rounded-full bg-[#DC2626]"
                  aria-hidden
                />
                {item}
              </li>
            ))}
          </ul>
        </CollapsibleDetailSection>
      ) : null}

      {content.clothingNote ? (
          <p className="rounded-2xl border border-dashed border-[#991B1B] bg-[#DC2626] px-5 py-4 text-xl sm:text-[22px] italic leading-relaxed text-white">
          {t("clothingNote", { note: content.clothingNote })}
        </p>
      ) : null}
    </div>
  );
}
