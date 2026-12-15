import ExcursionsPage from "@/components/ExcursionsPage";
import JsonLd from "@/components/seo/JsonLd";
import type { AppLocale } from "@/i18n/routing";
import { listExcursions } from "@/lib/catalog-db";
import { buildPageMetadata, collectionPageJsonLd } from "@/lib/seo";
import { getTranslations, setRequestLocale } from "next-intl/server";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Excursions" });

  return buildPageMetadata({
    locale: locale as AppLocale,
    pathname: "/excursions",
    title: t("metadata.title"),
    description: t("metadata.description"),
  });
}

export default async function Excursions({ params }: Props) {
  const { locale } = await params;
  const appLocale = locale as AppLocale;
  setRequestLocale(appLocale);

  const [t, excursions] = await Promise.all([
    getTranslations({ locale: appLocale, namespace: "Excursions" }),
    listExcursions(),
  ]);

  return (
    <>
      <JsonLd
        data={collectionPageJsonLd(appLocale, {
          pathname: "/excursions",
          name: t("title"),
          description: t("metadata.description"),
          items: excursions.map((excursion) => ({
            name: (excursion.content[appLocale] ?? excursion.content.ka).title,
            path: `/excursions/${excursion.id}`,
          })),
        })}
      />
      <ExcursionsPage />
    </>
  );
}
