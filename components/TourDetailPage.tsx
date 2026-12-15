import CatalogDetailPage from "@/components/CatalogDetailPage";
import FormattedPrice from "@/components/FormattedPrice";
import ParallaxSection from "@/components/ParallaxSection";
import ReviewsSection from "@/components/ReviewsSection";
import TourDetailPanel from "@/components/TourDetailPanel";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import { isEurTour } from "@/data/tours";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import type { StoredTourRecord } from "@/lib/admin-types";
import { listPublishedReviewsForItem } from "@/lib/review-db";
import type { ReviewRecord } from "@/lib/review-types";
import { getTranslations } from "next-intl/server";

type TourDetailPageProps = {
  tour: StoredTourRecord;
  locale: AppLocale;
  reviews?: ReviewRecord[];
};

export default async function TourDetailPage({
  tour,
  locale,
  reviews: initialReviews,
}: TourDetailPageProps) {
  const [t, tBooking, tBreadcrumbs, reviews] = await Promise.all([
    getTranslations("Tours"),
    getTranslations("Booking"),
    getTranslations("Breadcrumbs"),
    initialReviews
      ? Promise.resolve(initialReviews)
      : listPublishedReviewsForItem("tour", tour.id),
  ]);

  const content = tour.content[locale] ?? tour.content.ka;
  const meta = { id: tour.id, ...tour.meta };

  const durationLabel =
    meta.durationKey === "11nights12days"
      ? t("durationDays", { days: 12, nights: 11 })
      : t(`durations.${meta.durationKey}` as const);

  const nativePriceLabel =
    meta.priceFrom > 0
      ? t(isEurTour(tour.id) ? "priceFromEur" : "priceFrom", {
          price: meta.priceFrom,
        })
      : t("priceOnRequest");

  const priceNode = (
    <FormattedPrice
      amount={meta.priceFrom}
      baseCurrency={isEurTour(tour.id) ? "EUR" : "GEL"}
      nativeText={nativePriceLabel}
    />
  );

  const detailMeta = [
    ...(meta.startTime
      ? [{ label: t("startTime"), value: meta.startTime }]
      : []),
    { label: t("duration"), value: durationLabel },
    { label: t("price"), value: priceNode, isPrice: true },
    ...(meta.minPeople > 0
      ? [
          {
            label: t("minPeople"),
            value: t("minPeopleValue", { count: meta.minPeople }),
          },
        ]
      : []),
  ];

  return (
    <ParallaxSection
      as="main"
      tone="mint"
      disableContentParallax
      className="bg-[#fafcfb] px-4 pb-20 pt-28 text-black sm:px-6 sm:pb-24 sm:pt-32 lg:px-10 lg:pb-28 lg:pt-36"
    >
      <div className="mx-auto mb-4 w-full max-w-7xl">
        <Breadcrumbs
          locale={locale}
          items={[
            { name: tBreadcrumbs("home"), path: "" },
            { name: t("title"), path: "/tours" },
            { name: content.title, path: `/tours/${tour.id}` },
          ]}
        />
      </div>

      <CatalogDetailPage
        itemId={tour.id}
        itemHref={`/tours/${tour.id}`}
        backHref="/tours"
        backLabel={t("backToCatalog")}
        title={content.title}
        subtitle={content.routeLabel}
        popularLabel={t("popularBadge")}
        isPopular={meta.popular}
        exclusiveLabel={t("exclusiveBadge")}
        isExclusive={meta.exclusive}
        priceLabel={priceNode}
        priceFrom={meta.priceFrom}
        baseCurrency={isEurTour(tour.id) ? "EUR" : "GEL"}
        minPeople={meta.minPeople}
        meta={detailMeta}
        images={tour.images}
        imageAlt={content.title}
        bookLabel={tBooking("bookButton")}
        bookHref={`/tours/${tour.id}/book`}
        bookingType="tour"
      >
        {tour.destinations.length > 0 ? (
          <nav
            aria-label={t("filterCity")}
            className="mb-5 flex flex-wrap gap-2"
          >
            {tour.destinations.map((dest) => (
              <Link
                key={dest}
                href={`/tours/${dest}`}
                className="rounded-full border border-black/10 bg-[#fafcfb] px-3.5 py-1 text-[13px] font-medium text-[#0f4f4f] transition-colors hover:border-[#DC2626]/40 hover:text-[#DC2626]"
              >
                {t(`destinations.${dest}.title`)}
              </Link>
            ))}
          </nav>
        ) : null}
        <TourDetailPanel content={content} tourId={tour.id} />
        <ReviewsSection reviews={reviews} locale={locale} />
      </CatalogDetailPage>
    </ParallaxSection>
  );
}
