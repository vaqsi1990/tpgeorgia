import {
  tourDestinationIds,
  toursByDestination,
  tourMatchesDestination,
  type TourDestination,
} from "@/data/tour-destinations";
import {
  tourIds,
  tourMeta,
  type TourDurationKey,
  type TourId,
  type TourMeta,
} from "@/data/tours";
import {
  getItemReviewStats,
  isAutoTopRated,
  type ReviewStatsRecord,
} from "@/lib/review-stats-types";

export type TourDestinationFilter = TourDestination | "all";
export type TourDurationFilter = "all" | "short" | "longDay" | "multiDay";
export type TourSortOption = "default" | "popular" | "priceAsc" | "priceDesc";

export type TourFilters = {
  destination: TourDestinationFilter;
  duration: TourDurationFilter;
  priceMin: number | null;
  priceMax: number | null;
  query: string;
  sort: TourSortOption;
};

export const defaultTourFilters: TourFilters = {
  destination: "all",
  duration: "all",
  priceMin: null,
  priceMax: null,
  query: "",
  sort: "default",
};

const pricedTours = tourMeta.filter((tour) => tour.priceFrom > 0);

export const tourPriceBounds = {
  min: pricedTours.length
    ? Math.min(...pricedTours.map((tour) => tour.priceFrom))
    : 0,
  max: pricedTours.length
    ? Math.max(...pricedTours.map((tour) => tour.priceFrom))
    : 0,
};

const shortDurations = new Set<TourDurationKey>([
  "1hour",
  "2hours",
  "3hours",
  "4hours",
  "6hours",
  "7hours",
]);

const longDayDurations = new Set<TourDurationKey>([
  "10hours",
  "12hours",
  "fullDay",
]);

const multiDayDurations = new Set<TourDurationKey>([
  "2nights3days",
  "6nights7days",
  "5nights6days",
  "11nights12days",
]);

const cityTourIds = new Set<TourId>(["eveningCity"]);

const tourCatalogOrder = new Map<TourId, number>(
  tourIds.map((id, index) => [id, index]),
);

type TourDisplaySortable = {
  id: string;
  meta: { durationKey: TourDurationKey | string };
  createdAt?: string;
};

function getTourDisplayGroup(tour: TourDisplaySortable): number {
  if (cityTourIds.has(tour.id as TourId)) {
    return 0;
  }

  if (multiDayDurations.has(tour.meta.durationKey as TourDurationKey)) {
    return 2;
  }

  return 1;
}

export function compareToursForDisplay(
  a: TourDisplaySortable,
  b: TourDisplaySortable,
): number {
  const groupDiff = getTourDisplayGroup(a) - getTourDisplayGroup(b);
  if (groupDiff !== 0) {
    return groupDiff;
  }

  const orderA = tourCatalogOrder.get(a.id as TourId) ?? Number.MAX_SAFE_INTEGER;
  const orderB = tourCatalogOrder.get(b.id as TourId) ?? Number.MAX_SAFE_INTEGER;
  if (orderA !== orderB) {
    return orderA - orderB;
  }

  if (a.createdAt && b.createdAt) {
    return b.createdAt.localeCompare(a.createdAt);
  }

  return 0;
}

export function sortToursForDisplay<T extends TourDisplaySortable>(
  tours: T[],
): T[] {
  return [...tours].sort(compareToursForDisplay);
}

const tourDestinationsById = new Map<TourId, TourDestination[]>();

for (const destination of tourDestinationIds) {
  for (const id of toursByDestination[destination]) {
    const existing = tourDestinationsById.get(id) ?? [];
    if (!existing.includes(destination)) {
      existing.push(destination);
    }
    tourDestinationsById.set(id, existing);
  }
}

export function getTourDestinations(id: TourId): TourDestination[] {
  return tourDestinationsById.get(id) ?? [];
}

/** @deprecated Use getTourDestinations */
export function getTourDestination(id: TourId): TourDestination | null {
  return getTourDestinations(id)[0] ?? null;
}

function matchesPriceRange(
  tour: TourMeta,
  priceMin: number | null,
  priceMax: number | null,
): boolean {
  if (priceMin === null && priceMax === null) {
    return true;
  }

  if (tour.priceFrom === 0) {
    return false;
  }

  if (priceMin !== null && tour.priceFrom < priceMin) {
    return false;
  }

  if (priceMax !== null && tour.priceFrom > priceMax) {
    return false;
  }

  return true;
}

export function matchesTourFilters(
  tour: TourMeta,
  filters: TourFilters,
  destinationsOverride?: TourDestination[] | null,
): boolean {
  if (filters.destination !== "all") {
    const destinations = destinationsOverride ?? getTourDestinations(tour.id);
    if (!tourMatchesDestination(destinations, filters.destination)) {
      return false;
    }
  }

  if (filters.duration !== "all") {
    const durationSets: Record<
      Exclude<TourDurationFilter, "all">,
      Set<TourDurationKey>
    > = {
      short: shortDurations,
      longDay: longDayDurations,
      multiDay: multiDayDurations,
    };
    if (!durationSets[filters.duration].has(tour.durationKey)) {
      return false;
    }
  }

  if (!matchesPriceRange(tour, filters.priceMin, filters.priceMax)) {
    return false;
  }

  return true;
}

export function getTourPriceBoundsFromCatalog(
  tours: Array<{ meta: { priceFrom: number } }>,
): { min: number; max: number } {
  const priced = tours.filter((tour) => tour.meta.priceFrom > 0);
  if (!priced.length) {
    return tourPriceBounds;
  }

  return {
    min: Math.min(...priced.map((tour) => tour.meta.priceFrom)),
    max: Math.max(...priced.map((tour) => tour.meta.priceFrom)),
  };
}

export function matchesStoredTourFilters(
  stored: {
    id: string;
    destinations: TourDestination[];
    meta: { durationKey: TourDurationKey | string; priceFrom: number };
  },
  filters: TourFilters,
): boolean {
  return matchesTourFilters(
    { id: stored.id as TourId, ...stored.meta } as TourMeta,
    filters,
    stored.destinations,
  );
}

export function hasActiveFilters(
  filters: TourFilters,
  baseline: TourFilters = defaultTourFilters,
): boolean {
  return (
    filters.destination !== baseline.destination ||
    filters.duration !== baseline.duration ||
    filters.priceMin !== baseline.priceMin ||
    filters.priceMax !== baseline.priceMax ||
    filters.query.trim() !== baseline.query.trim() ||
    filters.sort !== baseline.sort
  );
}

export function matchesTourQuery(
  content: { title: string; routeLabel?: string; subtitle?: string },
  query: string,
): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return (
    content.title.toLowerCase().includes(q) ||
    (content.routeLabel?.toLowerCase().includes(q) ?? false) ||
    (content.subtitle?.toLowerCase().includes(q) ?? false)
  );
}

export function sortToursByOption<
  T extends TourDisplaySortable & {
    meta: { priceFrom: number; popular?: boolean };
  },
>(tours: T[], sort: TourSortOption, reviewStats?: ReviewStatsRecord): T[] {
  if (sort === "default") {
    return sortToursForDisplay(tours);
  }

  return [...tours].sort((a, b) => {
    if (sort === "popular") {
      const topA =
        Boolean(a.meta.popular) ||
        isAutoTopRated(getItemReviewStats(reviewStats, "tour", a.id));
      const topB =
        Boolean(b.meta.popular) ||
        isAutoTopRated(getItemReviewStats(reviewStats, "tour", b.id));
      const diff = Number(topB) - Number(topA);
      if (diff !== 0) return diff;
      return compareToursForDisplay(a, b);
    }

    const priceA = a.meta.priceFrom > 0 ? a.meta.priceFrom : Number.MAX_SAFE_INTEGER;
    const priceB = b.meta.priceFrom > 0 ? b.meta.priceFrom : Number.MAX_SAFE_INTEGER;
    if (sort === "priceAsc") {
      if (priceA !== priceB) return priceA - priceB;
      return compareToursForDisplay(a, b);
    }

    const descA = a.meta.priceFrom > 0 ? a.meta.priceFrom : -1;
    const descB = b.meta.priceFrom > 0 ? b.meta.priceFrom : -1;
    if (descA !== descB) return descB - descA;
    return compareToursForDisplay(a, b);
  });
}
