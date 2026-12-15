import ToursPage from "@/components/ToursPage";
import JsonLd from "@/components/seo/JsonLd";
import type { AppLocale } from "@/i18n/routing";
import { listTours } from "@/lib/catalog-db";
import { buildPageMetadata, collectionPageJsonLd } from "@/lib/seo";
import { getTranslations, setRequestLocale } from "next-intl/server";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Tours" });

  return buildPageMetadata({
    locale: locale as AppLocale,
    pathname: "/tours",
    title: t("metadata.title"),
    description: t("metadata.description"),
  });
}

export default async function Tours({ params }: Props) {
  const { locale } = await params;
  const appLocale = locale as AppLocale;
  setRequestLocale(appLocale);

  const [t, tours] = await Promise.all([
    getTranslations({ locale: appLocale, namespace: "Tours" }),
    listTours(),
  ]);

  return (
    <>
      <JsonLd
        data={collectionPageJsonLd(appLocale, {
          pathname: "/tours",
          name: t("title"),
          description: t("metadata.description"),
          items: tours.map((tour) => ({
            name: (tour.content[appLocale] ?? tour.content.ka).title,
            path: `/tours/${tour.id}`,
          })),
        })}
      />
      <ToursPage />
    </>
  );
}
