"use client";

import ExcursionsFilter from "@/components/ExcursionsFilter";
import ExcursionsList from "@/components/ExcursionsList";
import FadeUp from "@/components/FadeUp";
import {
  defaultExcursionFilters,
  type ExcursionDurationFilter,
  type ExcursionFilters,
  type ExcursionGradeFilter,
  type ExcursionSortOption,
} from "@/data/excursion-filters";
import type { StoredExcursionRecord } from "@/lib/admin-types";
import type { ReviewStatsRecord } from "@/lib/review-stats-types";
import { business } from "@/lib/site";
import { useTranslations } from "next-intl";
import { useCallback, useMemo, useSyncExternalStore, type SetStateAction } from "react";
import { FaFacebook, FaTiktok, FaTripadvisor } from "react-icons/fa";

type ExcursionsPageContentProps = {
  initialExcursions: StoredExcursionRecord[];
  reviewStats?: ReviewStatsRecord;
  headingLevel?: "h2" | "h3";
};

const FILTER_URL_EVENT = "tpgeorgia-excursions-filter-url";
const validDurations = new Set<ExcursionDurationFilter>(["all", "short", "longDay", "multiDay"]);
const validGrades = new Set<ExcursionGradeFilter>(["all", "vToViii", "viToXii", "ixToXii"]);
const validSorts = new Set<ExcursionSortOption>(["default", "priceAsc", "priceDesc"]);

function parsePositiveInt(value: string | null): number | null {
  if (!value || value.trim() === "") return null;
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : null;
}

function parseFiltersFromSearch(search: string): ExcursionFilters {
  if (!search) return defaultExcursionFilters;
  const params = new URLSearchParams(search);
  const durationRaw = params.get("duration") as ExcursionDurationFilter | null;
  const gradeRaw = params.get("grade") as ExcursionGradeFilter | null;
  const sortRaw = params.get("sort") as ExcursionSortOption | null;

  return {
    duration: durationRaw && validDurations.has(durationRaw) ? durationRaw : "all",
    grade: gradeRaw && validGrades.has(gradeRaw) ? gradeRaw : "all",
    priceMin: parsePositiveInt(params.get("min")),
    priceMax: parsePositiveInt(params.get("max")),
    query: params.get("q") ?? "",
    sort: sortRaw && validSorts.has(sortRaw) ? sortRaw : "default",
  };
}

function subscribeUrlSearch(callback: () => void): () => void {
  window.addEventListener("popstate", callback);
  window.addEventListener(FILTER_URL_EVENT, callback);
  return () => {
    window.removeEventListener("popstate", callback);
    window.removeEventListener(FILTER_URL_EVENT, callback);
  };
}

function getSearchSnapshot(): string {
  return window.location.search;
}

function getServerSearchSnapshot(): string {
  return "";
}

export default function ExcursionsPageContent({
  initialExcursions,
  reviewStats,
  headingLevel = "h2",
}: ExcursionsPageContentProps) {
  const t = useTranslations("Excursions");

  const searchString = useSyncExternalStore(
    subscribeUrlSearch,
    getSearchSnapshot,
    getServerSearchSnapshot,
  );

  const filters = useMemo(
    () => parseFiltersFromSearch(searchString),
    [searchString],
  );

  const setFilters = useCallback((updater: SetStateAction<ExcursionFilters>) => {
    const current = parseFiltersFromSearch(window.location.search);
    const next = typeof updater === "function" ? updater(current) : updater;
    const params = new URLSearchParams();

    if (next.query.trim()) params.set("q", next.query);
    if (next.sort !== "default") params.set("sort", next.sort);
    if (next.grade !== "all") params.set("grade", next.grade);
    if (next.duration !== "all") params.set("duration", next.duration);
    if (next.priceMin !== null) params.set("min", String(next.priceMin));
    if (next.priceMax !== null) params.set("max", String(next.priceMax));

    const qs = params.toString();
    const nextUrl = qs
      ? `${window.location.pathname}?${qs}${window.location.hash}`
      : `${window.location.pathname}${window.location.hash}`;
    window.history.replaceState(null, "", nextUrl);
    window.dispatchEvent(new Event(FILTER_URL_EVENT));
  }, []);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(240px,280px)_1fr] lg:items-start lg:gap-8 xl:gap-10">
      <FadeUp trigger="load" className="flex w-full flex-col gap-5">
        <div className="w-full rounded-2xl border border-black/10 bg-brand/[0.02] p-4 text-center sm:p-5">
          <p className="mb-3 text-sm font-semibold text-black sm:text-base">
            {t("findUsOnSocialMedia")}
          </p>
          <div className="flex items-center justify-center gap-3">
            <a
              href={business.facebook}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="inline-flex transition-opacity hover:opacity-80"
            >
              <FaFacebook className="text-3xl text-[#1877F2]" />
            </a>
            <a
              href={business.tiktok}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TikTok"
              className="inline-flex transition-opacity hover:opacity-80"
            >
              <FaTiktok className="text-3xl text-black" />
            </a>
            <a
              href={business.tripadvisor}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Tripadvisor"
              className="inline-flex transition-opacity hover:opacity-80"
            >
              <FaTripadvisor className="text-3xl text-[#00AA6C]" />
            </a>
          </div>
        </div>
        <ExcursionsFilter
          filters={filters}
          onChange={setFilters}
          catalog={initialExcursions}
        />
      </FadeUp>
      <FadeUp trigger="load" delay={60} className="min-w-0">
        <ExcursionsList
          initialExcursions={initialExcursions}
          filters={filters}
          reviewStats={reviewStats}
          headingLevel={headingLevel}
        />
      </FadeUp>
    </div>
  );
}
