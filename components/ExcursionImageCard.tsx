"use client";

import CatalogCardHeroImage from "@/components/CatalogCardHeroImage";
import FormattedPrice from "@/components/FormattedPrice";
import TripSaveButton from "@/components/TripSaveButton";
import type { ItemReviewStats } from "@/lib/review-stats-types";
import type { ExcursionContent } from "@/data/excursion-content/ka";
import type { ExcursionMeta } from "@/data/excursions";
import StarRating from "@/components/StarRating";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

type ExcursionImageCardProps = {
  excursion: ExcursionMeta;
  content: ExcursionContent;
  images: string[];
  index: number;
  stretchCard: boolean;
  href: string;
  reviewStats?: ItemReviewStats;
  showTopBadge?: boolean;
  headingLevel?: "h2" | "h3";
};

export default function ExcursionImageCard({
  excursion,
  content,
  images,
  index,
  stretchCard,
  href,
  reviewStats,
  showTopBadge = excursion.popular,
  headingLevel = "h3",
}: ExcursionImageCardProps) {
  const t = useTranslations("Excursions");
  const Heading = headingLevel;
  const SubHeading = headingLevel === "h2" ? "h3" : "h4";

  const priceLabel =
    excursion.priceFrom > 0
      ? t("priceFrom", { price: excursion.priceFrom })
      : t("priceOnRequest");

  const durationLabel = t(`durations.${excursion.durationKey}` as const);
  const highlights = content.highlights
    .filter((item) => item.trim().length > 0)
    .slice(0, 4);

  return (
    <article
      className={`group relative flex w-full flex-col overflow-hidden rounded-2xl border border-black/10 bg-white shadow-[0_4px_24px_rgba(15,79,79,0.06)] transition-[box-shadow] hover:shadow-[0_8px_32px_rgba(15,79,79,0.12)] ${
        stretchCard ? "h-full" : ""
      }`}
    >
      {showTopBadge ? (
        <span
          className="absolute right-3 top-3 z-10 flex size-10 items-center justify-center rounded-full bg-amber-400 text-center text-[9px] font-bold uppercase leading-none tracking-wide text-black shadow-[0_2px_8px_rgba(245,158,11,0.4)]  sm:size-11 sm:text-[10px]"
          aria-label={t("popularBadge")}
        >
          {t("popularBadge")}
        </span>
      ) : null}

      <Link
        href={href}
        aria-label={`${content.title} — ${t("showMore")}`}
        className="relative block aspect-square shrink-0 overflow-hidden"
      >
        <CatalogCardHeroImage images={images} alt={content.title} index={index} />
        <div
          className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/15"
          aria-hidden
        />
        <div className="absolute inset-0 flex flex-col justify-end p-4 sm:p-5">
          <span className="mb-2 w-fit rounded-full bg-white/20 px-3 py-1 text-[14px] font-medium text-white backdrop-blur-sm md:text-[15px]">
            {durationLabel}
          </span>
          <Heading className="line-clamp-3 font-afacad text-xl font-semibold leading-snug text-white sm:text-2xl">
            {content.title}
          </Heading>
        </div>
      </Link>

      <div
        className={`flex flex-col px-4 py-4 sm:px-5 sm:py-5 ${stretchCard ? "flex-1" : ""}`}
      >
        {reviewStats && reviewStats.reviewCount > 0 ? (
          <div className="mb-3">
            <StarRating
              value={reviewStats.averageRating}
              size="sm"
              showValue
              reviewCount={reviewStats.reviewCount}
            />
          </div>
        ) : null}

        <div className="mb-4 flex items-center justify-between gap-3 border-b border-black/10 pb-3 text-[16px] md:text-[18px]">
          <span className="min-w-0 text-black/70">
            {excursion.grades} {t("grade")} · {t("cultural")}
          </span>
          <span className="shrink-0 whitespace-nowrap text-right font-semibold text-black">
            <FormattedPrice
              amount={excursion.priceFrom}
              baseCurrency="GEL"
              nativeText={priceLabel}
            />
          </span>
        </div>

        {highlights.length > 0 ? (
          <div className="mb-4">
            <SubHeading className="mb-2 text-[16px] md:text-[18px] font-semibold text-black">
              {t("highlightsTitle")}
            </SubHeading>
            <ul className="space-y-1.5">
              {highlights.map((item, i) => (
                <li
                  key={`${excursion.id}-highlight-${i}`}
                  className="flex items-start gap-2 text-[16px] text-black/80 md:text-[18px]"
                >
                  <span
                    className="mt-2 size-2 shrink-0 rounded-full bg-[#DC2626] ring-[3px] ring-[#DC2626]/25"
                    aria-hidden
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className={`space-y-2 ${stretchCard ? "mt-auto" : ""}`}>
          <TripSaveButton
            compact
            className="w-full"
            item={{
              id: excursion.id,
              type: "excursion",
              title: content.title,
              href,
              priceFrom: excursion.priceFrom,
              baseCurrency: "GEL",
              meta: durationLabel,
            }}
          />
          <Link
            href={href}
            aria-label={`${content.title} — ${t("showMore")}`}
            className="block w-full rounded-xl border border-[#991B1B] bg-[#DC2626] py-2.5 text-center text-[16px] font-medium text-white transition-colors hover:bg-[#B91C1C] md:text-[18px]"
          >
            {t("showMore")}
          </Link>
        </div>
      </div>
    </article>
  );
}
