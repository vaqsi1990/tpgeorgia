import Blog from "@/components/Blog";
import Contact from "@/components/Contact";
import CustomItineraryBanner from "@/components/CustomItineraryBanner";
import Excursions from "@/components/Excursions";
import GalleryPreview from "@/components/GalleryPreview";
import GoogleReviews from "@/components/GoogleReviews";
import Hero from "@/components/Hero";
import HeroTripFinder from "@/components/HeroTripFinder";
import SuggestDestinationSection from "@/components/SuggestDestinationSection";
import Tours from "@/components/Tours";
import Transfers from "@/components/Transfers";
import WhyUs from "@/components/WhyUs";
import type { AppLocale } from "@/i18n/routing";
import { listPublishedBlogPosts } from "@/lib/blog-db";
import { listExcursions, listTours } from "@/lib/catalog-db";
import { getPublishedReviewStatsRecord } from "@/lib/review-db";
import { listPublicSuggestions } from "@/lib/suggestion-db";
import { buildPageMetadata } from "@/lib/seo";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Destinations from "@/components/Destinations";
import WinterSpecial from "@/components/WinterSpecial";
export const revalidate = 3600;

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata" });

  return buildPageMetadata({
    locale: locale as AppLocale,
    pathname: "",
    title: t("title"),
    description: t("description"),
  });
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [tours, excursions, blogPosts, reviewStats, suggestions] = await Promise.all([
    listTours(),
    listExcursions(),
    listPublishedBlogPosts(locale as AppLocale),
    getPublishedReviewStatsRecord(),
    listPublicSuggestions(),
  ]);

  const tourSummaries = tours.map((tour) => ({
    id: tour.id,
    destinations: tour.destinations,
    durationKey: tour.meta.durationKey,
    priceFrom: tour.meta.priceFrom,
    minPeople: tour.meta.minPeople,
    popular: Boolean(tour.meta.popular),
    exclusive: Boolean(tour.meta.exclusive),
  }));

  const excursionSummaries = excursions.map((excursion) => ({
    id: excursion.id,
    durationKey: excursion.meta.durationKey,
    priceFrom: excursion.meta.priceFrom,
    grades: excursion.meta.grades,
    popular: Boolean(excursion.meta.popular),
  }));

  return (
    <main>
      <Hero />
      <HeroTripFinder tours={tourSummaries} excursions={excursionSummaries} />
      <WhyUs />
      <WinterSpecial />
      <Destinations />
      <Tours tours={tours} reviewStats={reviewStats} />
      <Excursions excursions={excursions} reviewStats={reviewStats} />
      <SuggestDestinationSection initialSuggestions={suggestions} />
      <CustomItineraryBanner className="my-2" />
      <Transfers />
      <GoogleReviews locale={locale as AppLocale} />
      <GalleryPreview />
      <Blog posts={blogPosts} />
      <Contact tours={tours} excursions={excursions} />
    </main>
  );
}
