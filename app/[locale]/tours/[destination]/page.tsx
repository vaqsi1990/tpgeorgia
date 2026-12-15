import TourDetailPage from "@/components/TourDetailPage";
import ToursPage from "@/components/ToursPage";
import JsonLd from "@/components/seo/JsonLd";
import {
  isTourDestination,
  tourDestinationIds,
} from "@/data/tour-destinations";
import type { AppLocale } from "@/i18n/routing";
import { getTourById, listTours } from "@/lib/catalog-db";
import { listPublishedReviewsForItem } from "@/lib/review-db";
import {
  buildPageMetadata,
  collectionPageJsonLd,
  tourJsonLd,
} from "@/lib/seo";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ locale: string; destination: string }>;
};

export function generateStaticParams() {
  return tourDestinationIds.map((destination) => ({ destination }));
}

export async function generateMetadata({ params }: Props) {
  const { locale, destination } = await params;
  const appLocale = locale as AppLocale;

  if (isTourDestination(destination)) {
    const t = await getTranslations({ locale: appLocale, namespace: "Tours" });

    return buildPageMetadata({
      locale: appLocale,
      pathname: `/tours/${destination}`,
      title: t(`destinations.${destination}.seoTitle`),
      description: t(`destinations.${destination}.seoDescription`),
    });
  }

  const tour = await getTourById(destination);
  if (!tour) {
    return {};
  }

  const content = tour.content[appLocale] ?? tour.content.ka;
  const coverImage = tour.images.find((url) => url && url.trim() !== "");

  return buildPageMetadata({
    locale: appLocale,
    pathname: `/tours/${destination}`,
    title: content.title,
    description:
      content.subtitle ||
      content.outline.filter(Boolean).slice(0, 2).join(" • ") ||
      content.routeLabel ||
      content.title,
    ogImage: coverImage,
  });
}

export default async function TourSlugPage({ params }: Props) {
  const { locale, destination } = await params;
  const appLocale = locale as AppLocale;
  setRequestLocale(appLocale);

  if (isTourDestination(destination)) {
    const [t, tours] = await Promise.all([
      getTranslations({ locale: appLocale, namespace: "Tours" }),
      listTours(),
    ]);
    const matchingTours = tours.filter((tour) =>
      tour.destinations.includes(destination),
    );

    return (
      <>
        <JsonLd
          data={collectionPageJsonLd(appLocale, {
            pathname: `/tours/${destination}`,
            name: t(`destinations.${destination}.title`),
            description: t(`destinations.${destination}.seoDescription`),
            items: matchingTours.map((tour) => ({
              name: (tour.content[appLocale] ?? tour.content.ka).title,
              path: `/tours/${tour.id}`,
            })),
          })}
        />
        <ToursPage destination={destination} />
      </>
    );
  }

  const tour = await getTourById(destination);
  if (!tour) {
    notFound();
  }

  const reviews = await listPublishedReviewsForItem("tour", tour.id);

  return (
    <>
      <JsonLd data={tourJsonLd(appLocale, tour, reviews)} />
      <TourDetailPage tour={tour} locale={appLocale} reviews={reviews} />
    </>
  );
}
