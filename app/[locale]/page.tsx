import Blog from "@/components/Blog";
import Contact from "@/components/Contact";
import Excursions from "@/components/Excursions";
import GalleryPreview from "@/components/GalleryPreview";
import GoogleReviews from "@/components/GoogleReviews";
import Hero from "@/components/Hero";
import Tours from "@/components/Tours";
import Transfers from "@/components/Transfers";
import WhyUs from "@/components/WhyUs";
import type { AppLocale } from "@/i18n/routing";
import { listPublishedBlogPosts } from "@/lib/blog-db";
import { listExcursions, listTours } from "@/lib/catalog-db";
import { getPublishedReviewStatsRecord } from "@/lib/review-db";
import { buildPageMetadata } from "@/lib/seo";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Destinations from "@/components/Destinations";
import WinterSpecial from "@/components/WinterSpecial";
export const dynamic = "force-dynamic";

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

  const [tours, excursions, blogPosts, reviewStats] = await Promise.all([
    listTours(),
    listExcursions(),
    listPublishedBlogPosts(locale as AppLocale),
    getPublishedReviewStatsRecord(),
  ]);

  return (
    <>
      <Hero />
      <WhyUs />
      <WinterSpecial />
      <Destinations />    
      <Tours tours={tours} reviewStats={reviewStats} />
      <Excursions excursions={excursions} reviewStats={reviewStats} />
      <Transfers />
      <GoogleReviews locale={locale as AppLocale} />
      <GalleryPreview />
      <Blog posts={blogPosts} />
      <Contact tours={tours} excursions={excursions} />
      
    </>
  );
}
