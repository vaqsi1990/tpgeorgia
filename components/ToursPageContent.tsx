"use client";

import FadeUp from "@/components/FadeUp";
import ToursFilter from "@/components/ToursFilter";
import ToursList from "@/components/ToursList";
import { isTourDestination, type TourDestination } from "@/data/tour-destinations";
import {
  defaultTourFilters,
  type TourDurationFilter,
  type TourFilters,
  type TourSortOption,
} from "@/data/tour-filters";
import type { StoredTourRecord } from "@/lib/admin-types";
import type { ReviewStatsRecord } from "@/lib/review-stats-types";
import Image from "next/image";
import { useCallback, useMemo, useSyncExternalStore, type SetStateAction } from "react";

type ToursPageContentProps = {
  initialDestination?: TourDestination;
  initialTours: StoredTourRecord[];
  reviewStats?: ReviewStatsRecord;
  cityFilterMode?: "link" | "state";
  experienceHighlights?: Record<string, string>;
  headingLevel?: "h2" | "h3";
};

const FILTER_URL_EVENT = "tpgeorgia-tours-filter-url";
const validDurations = new Set<TourDurationFilter>(["all", "short", "longDay", "multiDay"]);
const validSorts = new Set<TourSortOption>(["default", "popular", "priceAsc", "priceDesc"]);

function parsePositiveInt(value: string | null): number | null {
  if (!value || value.trim() === "") return null;
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : null;
}

function parseFiltersFromSearch(
  search: string,
  baseline: TourFilters,
  cityFilterMode: "link" | "state",
): TourFilters {
  if (!search) return baseline;
  const params = new URLSearchParams(search);
  const durationRaw = params.get("duration") as TourDurationFilter | null;
  const sortRaw = params.get("sort") as TourSortOption | null;
  const cityRaw = params.get("city");

  return {
    destination:
      cityFilterMode === "state" && cityRaw && isTourDestination(cityRaw)
        ? cityRaw
        : baseline.destination,
    duration: durationRaw && validDurations.has(durationRaw) ? durationRaw : baseline.duration,
    priceMin: parsePositiveInt(params.get("min")),
    priceMax: parsePositiveInt(params.get("max")),
    query: params.get("q") ?? "",
    sort: sortRaw && validSorts.has(sortRaw) ? sortRaw : baseline.sort,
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

export default function ToursPageContent({
  initialDestination,
  initialTours,
  reviewStats,
  cityFilterMode = "link",
  experienceHighlights,
  headingLevel = "h2",
}: ToursPageContentProps) {
  const baselineFilters = useMemo<TourFilters>(
    () => ({
      ...defaultTourFilters,
      destination: initialDestination ?? "all",
    }),
    [initialDestination],
  );

  const searchString = useSyncExternalStore(
    subscribeUrlSearch,
    getSearchSnapshot,
    getServerSearchSnapshot,
  );

  const filters = useMemo(
    () => parseFiltersFromSearch(searchString, baselineFilters, cityFilterMode),
    [searchString, baselineFilters, cityFilterMode],
  );

  const setFilters = useCallback(
    (updater: SetStateAction<TourFilters>) => {
      const current = parseFiltersFromSearch(
        window.location.search,
        baselineFilters,
        cityFilterMode,
      );
      const next = typeof updater === "function" ? updater(current) : updater;
      const params = new URLSearchParams();

      if (next.query.trim()) params.set("q", next.query);
      if (next.sort !== baselineFilters.sort) params.set("sort", next.sort);
      if (next.duration !== baselineFilters.duration) {
        params.set("duration", next.duration);
      }
      if (next.priceMin !== null) params.set("min", String(next.priceMin));
      if (next.priceMax !== null) params.set("max", String(next.priceMax));
      if (
        cityFilterMode === "state" &&
        next.destination !== baselineFilters.destination
      ) {
        params.set("city", next.destination);
      }

      const qs = params.toString();
      const nextUrl = qs
        ? `${window.location.pathname}?${qs}${window.location.hash}`
        : `${window.location.pathname}${window.location.hash}`;
      window.history.replaceState(null, "", nextUrl);
      window.dispatchEvent(new Event(FILTER_URL_EVENT));
    },
    [baselineFilters, cityFilterMode],
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(240px,280px)_1fr] lg:items-start lg:gap-8 xl:gap-10">
      <FadeUp trigger="load">
        <div className="space-y-6">
          <ToursFilter
            filters={filters}
            onChange={setFilters}
            catalog={initialTours}
            baselineFilters={baselineFilters}
            cityFilterMode={cityFilterMode}
          />
          <Image
            src="/bgimages/church.png"
            alt=""
            width={420}
            height={420}
            aria-hidden
            className="pointer-events-none mx-auto w-44 mix-blend-multiply opacity-70 sm:w-52 lg:mx-0 lg:w-56"
          />
        </div>
      </FadeUp>
      <FadeUp trigger="load" delay={60} className="min-w-0">
        <ToursList
          initialTours={initialTours}
          filters={filters}
          reviewStats={reviewStats}
          experienceHighlights={experienceHighlights}
          headingLevel={headingLevel}
        />
      </FadeUp>
    </div>
  );
}
