"use client";

import {
  georgiaMapRegions,
  type GeorgiaMapRegionId,
} from "@/data/georgia-map";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { FaCalendarAlt, FaCompass, FaRoute } from "react-icons/fa";
import { MdDirectionsCar } from "react-icons/md";

const GeorgiaLeafletMap = dynamic(
  () => import("@/components/GeorgiaLeafletMap"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[340px] w-full animate-pulse items-center justify-center rounded-2xl border border-[#0f4f4f]/15 bg-[#e6f2ef]/70 text-[14px] font-medium text-[#0f4f4f] sm:h-[420px]" />
    ),
  },
);

type GeorgiaMapProps = {
  className?: string;
};

export default function GeorgiaMap({ className = "" }: GeorgiaMapProps) {
  const t = useTranslations("GeorgiaMap");
  const [selectedId, setSelectedId] = useState<GeorgiaMapRegionId>("adjara");

  const activeRegion =
    georgiaMapRegions.find((region) => region.id === selectedId) ??
    georgiaMapRegions[0];

  const labels = useMemo(() => {
    const map = {} as Record<GeorgiaMapRegionId, string>;
    for (const region of georgiaMapRegions) {
      map[region.id] = t(`regions.${region.id}.name`);
    }
    return map;
  }, [t]);

  const highlights = t.raw(`regions.${activeRegion.id}.highlights`) as string[];

  return (
    <section
      id="georgia-map"
      aria-label={t("title")}
      className={`rounded-[1.75rem] border border-black/10 bg-gradient-to-br from-[#f8fcfa] via-white to-[#0f4f4f]/[0.04] p-4 shadow-[0_12px_42px_rgba(15,79,79,0.08)] sm:p-7 ${className}`}
    >
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#38ab8a]/30 bg-[#38ab8a]/10 px-3 py-1 text-[12px] font-semibold uppercase tracking-wide text-[#0f4f4f]">
            <FaCompass className="size-3.5" aria-hidden />
            {t("badge")}
          </span>
          <h2 className="mt-2 font-afacad text-2xl font-semibold tracking-tight text-black sm:text-3xl">
            {t("title")}
          </h2>
          <p className="mt-1 max-w-2xl text-[15px] text-black/75 sm:text-[16px]">
            {t("subtitle")}
          </p>
        </div>
        <Link
          href="/#suggest-destination"
          className="text-[13px] font-semibold text-[#DC2626] hover:underline sm:text-[14px]"
        >
          {t("suggestMissingCta")}
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.28fr_1fr] lg:items-stretch">
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#0f4f4f]/15 bg-[#eff8f5]/70 p-3 sm:p-4">
          <GeorgiaLeafletMap
            selectedId={activeRegion.id}
            labels={labels}
            onSelect={setSelectedId}
          />

          <div className="flex flex-wrap gap-1.5">
            {georgiaMapRegions.map((region) => {
              const isSelected = region.id === activeRegion.id;
              return (
                <button
                  key={region.id}
                  type="button"
                  onClick={() => setSelectedId(region.id)}
                  aria-pressed={isSelected}
                  className={`rounded-full border px-3 py-1.5 text-[12px] font-semibold transition-colors sm:text-[13px] ${
                    isSelected
                      ? "border-[#991B1B] bg-[#DC2626] text-white"
                      : "border-black/10 bg-white text-black/80 hover:border-[#0f4f4f]/40 hover:text-[#0f4f4f]"
                  }`}
                >
                  {t(`regions.${region.id}.name`).split(/[&—(]/)[0].trim()}
                </button>
              );
            })}
          </div>
        </div>

        <article className="flex flex-col justify-between rounded-2xl border border-black/10 bg-white p-5 shadow-[0_8px_28px_rgba(15,79,79,0.08)] sm:p-6">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-afacad text-2xl font-semibold text-black sm:text-[28px]">
                {t(`regions.${activeRegion.id}.name`)}
              </h3>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#38ab8a]/12 px-3 py-1 text-[12px] font-semibold text-[#0f4f4f]">
                <FaCalendarAlt className="size-3" aria-hidden />
                {t(`regions.${activeRegion.id}.bestSeason`)}
              </span>
            </div>

            <p className="mt-1 text-[14px] font-medium text-[#DC2626]">
              {t(`regions.${activeRegion.id}.tagline`)}
            </p>

            <p className="mt-3 text-[15px] leading-relaxed text-black/80">
              {t(`regions.${activeRegion.id}.summary`)}
            </p>

            <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-black/8 bg-[#fafcfb] p-3">
              <div>
                <p className="flex items-center gap-1 text-[11px] font-semibold uppercase text-black/55">
                  <MdDirectionsCar className="size-3.5 text-[#0f4f4f]" aria-hidden />
                  {t("fromBatumi")}
                </p>
                <p className="mt-0.5 text-[14px] font-bold text-black">
                  {activeRegion.fromBatumi}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase text-black/55">
                  {t("fromKutaisi")}
                </p>
                <p className="mt-0.5 text-[14px] font-bold text-black">
                  {activeRegion.fromKutaisi}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase text-black/55">
                  {t("fromTbilisi")}
                </p>
                <p className="mt-0.5 text-[14px] font-bold text-black">
                  {activeRegion.fromTbilisi}
                </p>
              </div>
            </div>

            {Array.isArray(highlights) && highlights.length > 0 ? (
              <ul className="mt-4 space-y-2">
                {highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-[14px] text-black/85 sm:text-[15px]"
                  >
                    <span
                      className="mt-2 size-2 shrink-0 rounded-full bg-[#DC2626] ring-[3px] ring-[#DC2626]/20"
                      aria-hidden
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <div className="mt-6 flex flex-col gap-2.5 border-t border-black/8 pt-4 sm:flex-row sm:flex-wrap">
            <Link
              href={activeRegion.toursHref}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#DC2626] px-4 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#B91C1C]"
            >
              <FaRoute className="size-3.5" aria-hidden />
              <span>{t("viewTours")}</span>
            </Link>
            {activeRegion.placeHref ? (
              <Link
                href={activeRegion.placeHref}
                className="flex flex-1 items-center justify-center rounded-xl border border-[#0f4f4f]/30 bg-white px-4 py-2.5 text-[14px] font-semibold text-[#0f4f4f] transition-colors hover:bg-[#0f4f4f]/5"
              >
                {t("explorePlace")}
              </Link>
            ) : (
              <Link
                href="/#custom-itinerary"
                className="flex flex-1 items-center justify-center rounded-xl border border-[#0f4f4f]/30 bg-white px-4 py-2.5 text-[14px] font-semibold text-[#0f4f4f] transition-colors hover:bg-[#0f4f4f]/5"
              >
                {t("planCustom")}
              </Link>
            )}
          </div>
        </article>
      </div>
    </section>
  );
}
