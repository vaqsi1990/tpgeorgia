"use client";

import { staggerContainer, staggerItem } from "@/components/motionPresets";
import TourImageCard from "@/components/TourImageCard";
import {
  defaultTourFilters,
  matchesStoredTourFilters,
  matchesTourQuery,
  sortToursByOption,
  type TourFilters,
} from "@/data/tour-filters";
import type { TourMeta } from "@/data/tours";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import type { StoredTourRecord } from "@/lib/admin-types";
import {
  getItemReviewStats,
  isAutoTopRated,
  type ReviewStatsRecord,
} from "@/lib/review-stats-types";
import { motion } from "framer-motion";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

type ToursListProps = {
  initialTours?: StoredTourRecord[];
  limit?: number;
  showAllLink?: boolean;
  filters?: TourFilters;
  staggerCards?: boolean;
  reviewStats?: ReviewStatsRecord;
  experienceHighlights?: Record<string, string>;
  headingLevel?: "h2" | "h3";
};

export default function ToursList({
  initialTours = [],
  limit,
  showAllLink = false,
  filters = defaultTourFilters,
  staggerCards = false,
  reviewStats,
  experienceHighlights,
  headingLevel = "h3",
}: ToursListProps = {}) {
  const t = useTranslations("Tours");
  const locale = useLocale();
  const isReady = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const items = useMemo(() => {
    const appLocale = locale as AppLocale;

    const filtered = initialTours.filter((stored) => {
      if (!matchesStoredTourFilters(stored, filters)) return false;
      const content = stored.content[appLocale] ?? stored.content.ka;
      return matchesTourQuery(content, filters.query);
    });

    return sortToursByOption(filtered, filters.sort, reviewStats).map(
      (stored) => ({
        tour: { id: stored.id, ...stored.meta } as TourMeta,
        content: stored.content[appLocale] ?? stored.content.ka,
        images: stored.images,
        destinations: stored.destinations,
      }),
    );
  }, [filters, locale, initialTours, reviewStats]);

  const visibleItems = limit !== undefined ? items.slice(0, limit) : items;
  const hiddenCount =
    limit !== undefined ? Math.max(0, items.length - limit) : 0;

  const gridClassName = `grid items-stretch gap-6 sm:grid-cols-2 xl:grid-cols-3 ${
    visibleItems.length === 0 ? "hidden" : ""
  }`;

  const cards = visibleItems.map((item, index) => {
    const stats = getItemReviewStats(reviewStats, "tour", item.tour.id);
    const showTopBadge =
      item.tour.popular || isAutoTopRated(stats);

    return (
      <TourImageCard
        key={item.tour.id}
        tour={item.tour}
        content={item.content}
        images={item.images}
        destinations={item.destinations}
        index={index}
        stretchCard={isReady}
        href={`/tours/${item.tour.id}`}
        reviewStats={stats}
        showTopBadge={showTopBadge}
        experienceHighlight={experienceHighlights?.[item.tour.id]}
        headingLevel={headingLevel}
      />
    );
  });

  return (
    <>
      {visibleItems.length === 0 ? (
        <p className="rounded-2xl border border-black/10 bg-white px-6 py-10 text-center text-[16px] text-black/70 md:text-[18px]">
          {t("noResults")}
        </p>
      ) : null}

      {staggerCards ? (
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.08 }}
          className={gridClassName}
        >
          {visibleItems.map((item, index) => {
            const stats = getItemReviewStats(reviewStats, "tour", item.tour.id);
            const showTopBadge =
              item.tour.popular || isAutoTopRated(stats);

            return (
              <motion.div key={item.tour.id} variants={staggerItem}>
                <TourImageCard
                  tour={item.tour}
                  content={item.content}
                  images={item.images}
                  destinations={item.destinations}
                  index={index}
                  stretchCard={isReady}
                  href={`/tours/${item.tour.id}`}
                  reviewStats={stats}
                  showTopBadge={showTopBadge}
                  experienceHighlight={experienceHighlights?.[item.tour.id]}
                  headingLevel={headingLevel}
                />
              </motion.div>
            );
          })}
        </motion.div>
      ) : (
        <div className={gridClassName}>{cards}</div>
      )}

      {hiddenCount > 0 && showAllLink && (
        <motion.div
          className="mt-6 flex justify-center"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <Link
            href="/tours"
            className="rounded-xl border border-black/20 bg-white px-8 py-3 text-[15px] font-medium text-black shadow-[0_4px_24px_rgba(15,79,79,0.06)] transition-colors hover:bg-brand/5 md:text-[20px]"
          >
            {t("showAll")}
          </Link>
        </motion.div>
      )}
    </>
  );
}
