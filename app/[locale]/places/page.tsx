import PlacesOverviewPage from "@/components/PlacesOverviewPage";
import JsonLd from "@/components/seo/JsonLd";
import type { AppLocale } from "@/i18n/routing";
import { listPublishedPlaces } from "@/lib/places-db";
import { buildPageMetadata, collectionPageJsonLd } from "@/lib/seo";
import { getTranslations, setRequestLocale } from "next-intl/server";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Destinations" });

  return buildPageMetadata({
    locale: locale as AppLocale,
    pathname: "/places",
    title: t("metadata.title"),
    description: t("metadata.description"),
  });
}

export default async function PlacesRoute({ params }: Props) {
  const { locale } = await params;
  const appLocale = locale as AppLocale;
  setRequestLocale(appLocale);

  const [t, places] = await Promise.all([
    getTranslations({ locale: appLocale, namespace: "Destinations" }),
    listPublishedPlaces(appLocale),
  ]);

  return (
    <>
      <JsonLd
        data={collectionPageJsonLd(appLocale, {
          pathname: "/places",
          name: t("title"),
          description: t("metadata.description"),
          items: places.map((place) => ({
            name: place.name,
            path: `/places/${place.id}`,
          })),
        })}
      />
      <PlacesOverviewPage locale={appLocale} />
    </>
  );
}
