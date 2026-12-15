"use client";

import { useTripBuilder } from "@/components/TripBuilderProvider";
import {
  defaultExcursionFilters,
  matchesExcursionFilters,
  type ExcursionDurationFilter,
} from "@/data/excursion-filters";
import type { ExcursionMeta } from "@/data/excursions";
import type { TourDestination } from "@/data/tour-destinations";
import {
  defaultTourFilters,
  matchesTourFilters,
  type TourDurationFilter,
} from "@/data/tour-filters";
import type { TourMeta } from "@/data/tours";
import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { FaCompass, FaSearch, FaUsers } from "react-icons/fa";
import { MdAccessTime, MdLocationOn } from "react-icons/md";

export type TripFinderTourSummary = {
  id: string;
  destinations: TourDestination[];
  durationKey: string;
  priceFrom: number;
  minPeople: number;
  popular?: boolean;
  exclusive?: boolean;
};

export type TripFinderExcursionSummary = {
  id: string;
  durationKey: string;
  priceFrom: number;
  grades: string;
  popular?: boolean;
};

type InterestOption = "tours" | "excursions" | "transfers" | "winter";
type CityOption = "all" | TourDestination;
type DurationOption = "all" | TourDurationFilter;

const interestOptions: readonly InterestOption[] = [
  "tours",
  "excursions",
  "transfers",
  "winter",
];

const cityOptions: readonly CityOption[] = ["all", "batumi", "tbilisi", "kutaisi"];
const durationOptions: readonly DurationOption[] = [
  "all",
  "short",
  "longDay",
  "multiDay",
];

type HeroTripFinderProps = {
  tours: TripFinderTourSummary[];
  excursions: TripFinderExcursionSummary[];
};

export default function HeroTripFinder({
  tours,
  excursions,
}: HeroTripFinderProps) {
  const t = useTranslations("TripFinder");
  const router = useRouter();
  const { travelers, setTravelers } = useTripBuilder();

  const [interest, setInterest] = useState<InterestOption>("tours");
  const [city, setCity] = useState<CityOption>("all");
  const [duration, setDuration] = useState<DurationOption>("all");

  const matchCount = useMemo(() => {
    if (interest === "tours") {
      return tours.filter((tour) =>
        matchesTourFilters(
          {
            id: tour.id as TourMeta["id"],
            durationKey: tour.durationKey as TourMeta["durationKey"],
            priceFrom: tour.priceFrom,
            minPeople: tour.minPeople,
            popular: tour.popular,
            exclusive: tour.exclusive,
          } as TourMeta,
          {
            ...defaultTourFilters,
            destination: city,
            duration,
          },
          tour.destinations,
        ),
      ).length;
    }

    if (interest === "excursions") {
      return excursions.filter((excursion) =>
        matchesExcursionFilters(
          {
            id: excursion.id as ExcursionMeta["id"],
            durationKey: excursion.durationKey as ExcursionMeta["durationKey"],
            priceFrom: excursion.priceFrom,
            grades: excursion.grades,
            popular: excursion.popular,
          } as ExcursionMeta,
          {
            ...defaultExcursionFilters,
            duration: duration as ExcursionDurationFilter,
          },
        ),
      ).length;
    }

    if (interest === "transfers") return 7;
    return 1;
  }, [interest, city, duration, tours, excursions]);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    if (interest === "transfers") {
      router.push("/transfers");
      return;
    }

    if (interest === "winter") {
      router.push("/winter");
      return;
    }

    if (interest === "excursions") {
      const params = new URLSearchParams();
      if (duration !== "all") params.set("duration", duration);
      const qs = params.toString();
      router.push(qs ? `/excursions?${qs}` : "/excursions");
      return;
    }

    const basePath = city === "all" ? "/tours" : `/tours/${city}`;
    const params = new URLSearchParams();
    if (duration !== "all") params.set("duration", duration);
    const qs = params.toString();
    router.push(qs ? `${basePath}?${qs}` : basePath);
  }

  const ctaLabel =
    interest === "transfers"
      ? t("openTransfersCta")
      : interest === "winter"
        ? t("openWinterCta")
        : t("submitCta");

  const summaryBadge =
    interest === "transfers"
      ? t("transferHint")
      : interest === "winter"
        ? t("winterHint")
        : t("matchesCount", { count: matchCount });

  return (
    <section
      aria-label={t("title")}
      className="relative z-20 mx-auto -mt-8 w-full max-w-6xl px-4 sm:-mt-12 sm:px-6 lg:px-10"
    >
      <form
        onSubmit={handleSubmit}
        className="rounded-[1.5rem] border border-black/10 bg-white/95 p-4 shadow-[0_18px_50px_rgba(15,79,79,0.14)] backdrop-blur-md sm:p-6"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-full bg-[#DC2626]/10 text-[#DC2626]">
              <FaCompass className="size-4" aria-hidden />
            </span>
            <p className="font-afacad text-lg font-semibold text-black sm:text-xl">
              {t("title")}
            </p>
          </div>
          <span className="inline-flex items-center rounded-full border border-[#38ab8a]/30 bg-[#38ab8a]/10 px-3 py-1 text-[13px] font-semibold text-[#0f4f4f]">
            {summaryBadge}
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr_0.9fr_auto] lg:items-end">
          <div>
            <label
              htmlFor="finder-interest"
              className="mb-1.5 flex items-center gap-1.5 text-[13px] font-semibold uppercase tracking-wide text-black/60"
            >
              {t("interestLabel")}
            </label>
            <select
              id="finder-interest"
              value={interest}
              onChange={(e) => setInterest(e.target.value as InterestOption)}
              className="w-full rounded-xl border border-black/15 bg-[#fafcfb] px-3.5 py-2.5 text-[15px] font-medium text-black outline-none transition-colors focus:border-[#DC2626] focus:bg-white"
            >
              {interestOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {t(`interests.${opt}`)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="finder-city"
              className="mb-1.5 flex items-center gap-1.5 text-[13px] font-semibold uppercase tracking-wide text-black/60"
            >
              <MdLocationOn className="size-4 text-[#0f4f4f]" aria-hidden />
              {t("cityLabel")}
            </label>
            <select
              id="finder-city"
              value={interest === "tours" ? city : "all"}
              disabled={interest !== "tours"}
              onChange={(e) => setCity(e.target.value as CityOption)}
              className="w-full rounded-xl border border-black/15 bg-[#fafcfb] px-3.5 py-2.5 text-[15px] font-medium text-black outline-none transition-colors focus:border-[#DC2626] focus:bg-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              {cityOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt === "all" ? t("allCities") : t(`cities.${opt}`)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="finder-duration"
              className="mb-1.5 flex items-center gap-1.5 text-[13px] font-semibold uppercase tracking-wide text-black/60"
            >
              <MdAccessTime className="size-4 text-[#0f4f4f]" aria-hidden />
              {t("durationLabel")}
            </label>
            <select
              id="finder-duration"
              value={
                interest === "tours" || interest === "excursions"
                  ? duration
                  : "all"
              }
              disabled={interest !== "tours" && interest !== "excursions"}
              onChange={(e) => setDuration(e.target.value as DurationOption)}
              className="w-full rounded-xl border border-black/15 bg-[#fafcfb] px-3.5 py-2.5 text-[15px] font-medium text-black outline-none transition-colors focus:border-[#DC2626] focus:bg-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              {durationOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt === "all" ? t("allDurations") : t(`durations.${opt}`)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="mb-1.5 flex items-center gap-1.5 text-[13px] font-semibold uppercase tracking-wide text-black/60">
              <FaUsers className="size-3.5 text-[#0f4f4f]" aria-hidden />
              {t("travelersLabel")}
            </span>
            <div className="flex h-[44px] items-center justify-between rounded-xl border border-black/15 bg-[#fafcfb] px-2">
              <button
                type="button"
                onClick={() => setTravelers(travelers - 1)}
                aria-label="-"
                className="flex size-8 items-center justify-center rounded-lg text-lg font-semibold text-black/75 transition-colors hover:bg-black/5"
              >
                −
              </button>
              <span className="min-w-[2ch] text-center text-[15px] font-semibold text-black tabular-nums">
                {travelers}
              </span>
              <button
                type="button"
                onClick={() => setTravelers(travelers + 1)}
                aria-label="+"
                className="flex size-8 items-center justify-center rounded-lg text-lg font-semibold text-black/75 transition-colors hover:bg-black/5"
              >
                +
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex h-[44px] items-center justify-center gap-2 rounded-xl bg-[#DC2626] px-6 text-[15px] font-semibold text-white shadow-[0_4px_16px_rgba(220,38,38,0.28)] transition-colors hover:bg-[#B91C1C] sm:col-span-2 lg:col-span-1"
          >
            <FaSearch className="size-3.5 shrink-0" aria-hidden />
            <span>{ctaLabel}</span>
          </button>
        </div>
      </form>
    </section>
  );
}
