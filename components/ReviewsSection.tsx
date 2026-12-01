import StarRating from "@/components/StarRating";
import type { ReviewRecord } from "@/lib/review-types";
import { summarizeRatings } from "@/lib/review-stats-types";
import { business } from "@/lib/site";
import type { AppLocale } from "@/i18n/routing";
import { getTranslations } from "next-intl/server";

type ReviewsSectionProps = {
  reviews: ReviewRecord[];
  locale: AppLocale;
};

function resolveLocaleTag(locale: AppLocale): string {
  if (locale === "ka") return "ka-GE";
  if (locale === "ru") return "ru-RU";
  if (locale === "zh") return "zh-CN";
  return "en-GB";
}

function formatReviewDate(iso: string, locale: AppLocale): string {
  return new Intl.DateTimeFormat(resolveLocaleTag(locale), {
    dateStyle: "medium",
    timeZone: "Asia/Tbilisi",
  }).format(new Date(iso));
}

export default async function ReviewsSection({
  reviews,
  locale,
}: ReviewsSectionProps) {
  const t = await getTranslations("Reviews");

  if (reviews.length === 0) {
    return null;
  }

  const summary = summarizeRatings(reviews.map((review) => review.rating));

  return (
    <section className="mt-10 border-t border-black/10 pt-10">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <h2 className="font-afacad text-2xl font-semibold tracking-tight sm:text-3xl">
          {t("sectionTitle")}
        </h2>
        {summary ? (
          <StarRating
            value={summary.averageRating}
            showValue
            reviewCount={summary.reviewCount}
          />
        ) : null}
      </div>
      <ul className="space-y-4">
        {reviews.map((review) => (
          <li
            key={review.id}
            className="rounded-2xl border border-black/10 bg-white/80 p-5 sm:p-6"
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-3">
                <p className="font-medium text-black">{review.authorName}</p>
                <StarRating value={review.rating} size="sm" />
              </div>
              <time
                dateTime={review.createdAt}
                className="text-[14px] text-black/50 md:text-[15px]"
              >
                {formatReviewDate(review.createdAt, locale)}
              </time>
            </div>
            <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-black/85 md:text-[16px]">
              {review.text}
            </p>
          </li>
        ))}
      </ul>
      <p className="mt-6">
        <a
          href={business.tripadvisorReview}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-[16px] font-medium text-[#00AA6C] transition-opacity hover:opacity-70 md:text-[18px]"
        >
          {t("writeOnTripadvisor")}
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden>
            <path d="M12.006 4.295c-2.67 0-5.338.784-7.645 2.353H0l1.963 2.135a5.997 5.997 0 0 0 4.04 10.43 5.976 5.976 0 0 0 4.075-1.6L12 19.705l1.922-2.09a5.972 5.972 0 0 0 4.072 1.598 6 6 0 0 0 6-5.998 5.982 5.982 0 0 0-1.957-4.432L24 6.648h-4.35a13.573 13.573 0 0 0-7.644-2.353zM12 6.255c1.531 0 3.063.303 4.504.903C13.943 8.138 12 10.43 12 13.1c0-2.671-1.942-4.962-4.504-5.942A11.72 11.72 0 0 1 12 6.255zM6.002 9.157a4.059 4.059 0 1 1 0 8.118 4.059 4.059 0 0 1 0-8.118zm11.992.002a4.057 4.057 0 1 1 .003 8.115 4.057 4.057 0 0 1-.003-8.115zm-11.992 1.93a2.128 2.128 0 0 0 0 4.256 2.128 2.128 0 0 0 0-4.256zm11.992 0a2.126 2.126 0 1 0-.001 4.252 2.126 2.126 0 0 0 .001-4.252z" />
          </svg>
        </a>
      </p>
    </section>
  );
}
