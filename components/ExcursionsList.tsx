"use client";

import ExcursionImageCard from "@/components/ExcursionImageCard";
import { staggerContainer, staggerItem } from "@/components/motionPresets";
import {
  defaultExcursionFilters,
  matchesExcursionQuery,
  matchesStoredExcursionFilters,
  sortExcursionsByOption,
  type ExcursionFilters,
} from "@/data/excursion-filters";
import type { ExcursionMeta } from "@/data/excursions";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import type { StoredExcursionRecord } from "@/lib/admin-types";
import {
  getItemReviewStats,
  isAutoTopRated,
  type ReviewStatsRecord,
} from "@/lib/review-stats-types";
import { motion } from "framer-motion";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

type ExcursionsListProps = {
  initialExcursions?: StoredExcursionRecord[];
  limit?: number;
  showAllLink?: boolean;
  staggerCards?: boolean;
  filters?: ExcursionFilters;
  reviewStats?: ReviewStatsRecord;
  headingLevel?: "h2" | "h3";
};

export default function ExcursionsList({
  initialExcursions = [],
  limit,
  showAllLink = false,
  staggerCards = false,
  filters = defaultExcursionFilters,
  reviewStats,
  headingLevel = "h3",
}: ExcursionsListProps = {}) {
  const t = useTranslations("Excursions");
  const locale = useLocale();
  const isReady = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const items = useMemo(() => {
    const appLocale = locale as AppLocale;

    const filtered = initialExcursions.filter((stored) => {
      if (!matchesStoredExcursionFilters(stored, filters)) return false;
      const content = stored.content[appLocale] ?? stored.content.ka;
      return matchesExcursionQuery(content, filters.query);
    });

    return sortExcursionsByOption(filtered, filters.sort, reviewStats).map(
      (stored) => ({
        excursion: { id: stored.id, ...stored.meta } as ExcursionMeta,
        content: stored.content[appLocale] ?? stored.content.ka,
        images: stored.images,
      }),
    );
  }, [filters, locale, initialExcursions, reviewStats]);

  const visibleItems = limit !== undefined ? items.slice(0, limit) : items;
  const hiddenCount =
    limit !== undefined ? Math.max(0, items.length - limit) : 0;

  const gridClassName = `grid items-stretch gap-6 sm:grid-cols-2 xl:grid-cols-3 ${
    visibleItems.length === 0 ? "hidden" : ""
  }`;

  const cards = visibleItems.map((item, index) => {
    const stats = getItemReviewStats(reviewStats, "excursion", item.excursion.id);
    const showTopBadge =
      item.excursion.popular || isAutoTopRated(stats);

    return (
      <ExcursionImageCard
        key={item.excursion.id}
        excursion={item.excursion}
        content={item.content}
        images={item.images}
        index={index}
        stretchCard={isReady}
        href={`/excursions/${item.excursion.id}`}
        reviewStats={stats}
        showTopBadge={showTopBadge}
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
            const stats = getItemReviewStats(
              reviewStats,
              "excursion",
              item.excursion.id,
            );
            const showTopBadge =
              item.excursion.popular || isAutoTopRated(stats);

            return (
              <motion.div key={item.excursion.id} variants={staggerItem}>
                <ExcursionImageCard
                  excursion={item.excursion}
                  content={item.content}
                  images={item.images}
                  index={index}
                  stretchCard={isReady}
                  href={`/excursions/${item.excursion.id}`}
                  reviewStats={stats}
                  showTopBadge={showTopBadge}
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
            href="/excursions"
            className="rounded-xl border border-black/20 bg-white px-8 py-3 text-[15px] font-medium text-black shadow-[0_4px_24px_rgba(15,79,79,0.06)] transition-colors hover:bg-brand/5 md:text-[20px]"
          >
            {t("showMoreCatalog")}
          </Link>
        </motion.div>
      )}
    </>
  );
}
