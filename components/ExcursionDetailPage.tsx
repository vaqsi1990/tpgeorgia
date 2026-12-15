import CatalogDetailPage from "@/components/CatalogDetailPage";
import ExcursionDetailPanel from "@/components/ExcursionDetailPanel";
import FormattedPrice from "@/components/FormattedPrice";
import ParallaxSection from "@/components/ParallaxSection";
import ReviewsSection from "@/components/ReviewsSection";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import type { AppLocale } from "@/i18n/routing";
import type { StoredExcursionRecord } from "@/lib/admin-types";
import { listPublishedReviewsForItem } from "@/lib/review-db";
import type { ReviewRecord } from "@/lib/review-types";
import { getTranslations } from "next-intl/server";

type ExcursionDetailPageProps = {
  excursion: StoredExcursionRecord;
  locale: AppLocale;
  reviews?: ReviewRecord[];
};

export default async function ExcursionDetailPage({
  excursion,
  locale,
  reviews: initialReviews,
}: ExcursionDetailPageProps) {
  const [t, tBooking, tBreadcrumbs, reviews] = await Promise.all([
    getTranslations("Excursions"),
    getTranslations("Booking"),
    getTranslations("Breadcrumbs"),
    initialReviews
      ? Promise.resolve(initialReviews)
      : listPublishedReviewsForItem("excursion", excursion.id),
  ]);

  const content = excursion.content[locale] ?? excursion.content.ka;
  const meta = { id: excursion.id, ...excursion.meta };

  const durationLabel = t(`durations.${meta.durationKey}` as const);
  const nativePriceLabel =
    meta.priceFrom > 0
      ? t("priceFrom", { price: meta.priceFrom })
      : t("priceOnRequest");

  const priceNode = (
    <FormattedPrice
      amount={meta.priceFrom}
      baseCurrency="GEL"
      nativeText={nativePriceLabel}
    />
  );

  const detailMeta = [
    { label: t("duration"), value: durationLabel },
    {
      label: t("type"),
      value: `${meta.grades} ${t("grade")} · ${t("cultural")}`,
    },
    { label: t("price"), value: priceNode, isPrice: true },
  ];

  return (
    <ParallaxSection
      as="main"
      tone="warm"
      disableContentParallax
      className="bg-[#fafcfb] px-4 pb-20 pt-28 text-black sm:px-6 sm:pb-24 sm:pt-32 lg:px-10 lg:pb-28 lg:pt-36"
    >
      <div className="mx-auto mb-4 w-full max-w-7xl">
        <Breadcrumbs
          locale={locale}
          items={[
            { name: tBreadcrumbs("home"), path: "" },
            { name: t("title"), path: "/excursions" },
            { name: content.title, path: `/excursions/${excursion.id}` },
          ]}
        />
      </div>

      <CatalogDetailPage
        itemId={excursion.id}
        itemHref={`/excursions/${excursion.id}`}
        backHref="/excursions"
        backLabel={t("backToCatalog")}
        title={content.title}
        subtitle={content.highlights[0]}
        popularLabel={t("popularBadge")}
        isPopular={meta.popular}
        priceLabel={priceNode}
        priceFrom={meta.priceFrom}
        baseCurrency="GEL"
        meta={detailMeta}
        images={excursion.images}
        imageAlt={content.title}
        bookLabel={tBooking("bookButton")}
        bookHref={`/excursions/${excursion.id}/book`}
        bookingType="excursion"
      >
        <ExcursionDetailPanel content={content} excursionId={excursion.id} />
        <ReviewsSection reviews={reviews} locale={locale} />
      </CatalogDetailPage>
    </ParallaxSection>
  );
}
