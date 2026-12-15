import ExcursionDetailPage from "@/components/ExcursionDetailPage";
import JsonLd from "@/components/seo/JsonLd";
import type { AppLocale } from "@/i18n/routing";
import { getExcursionById } from "@/lib/catalog-db";
import { listPublishedReviewsForItem } from "@/lib/review-db";
import { buildPageMetadata, excursionJsonLd } from "@/lib/seo";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ locale: string; id: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale, id } = await params;
  const appLocale = locale as AppLocale;
  const excursion = await getExcursionById(id);

  if (!excursion) {
    return {};
  }

  const content = excursion.content[appLocale] ?? excursion.content.ka;
  const coverImage = excursion.images.find((url) => url && url.trim() !== "");

  return buildPageMetadata({
    locale: appLocale,
    pathname: `/excursions/${id}`,
    title: content.title,
    description:
      content.highlights.filter(Boolean).slice(0, 2).join(" • ") || content.title,
    ogImage: coverImage,
  });
}

export default async function ExcursionDetailRoute({ params }: Props) {
  const { locale, id } = await params;
  const appLocale = locale as AppLocale;
  setRequestLocale(appLocale);

  const excursion = await getExcursionById(id);
  if (!excursion) {
    notFound();
  }

  const reviews = await listPublishedReviewsForItem("excursion", excursion.id);

  return (
    <>
      <JsonLd data={excursionJsonLd(appLocale, excursion, reviews)} />
      <ExcursionDetailPage
        excursion={excursion}
        locale={appLocale}
        reviews={reviews}
      />
    </>
  );
}
