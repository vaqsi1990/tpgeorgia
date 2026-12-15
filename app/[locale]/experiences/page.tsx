import ExperiencesOverviewPage from "@/components/ExperiencesOverviewPage";
import JsonLd from "@/components/seo/JsonLd";
import { tourExperienceIds } from "@/data/tour-experiences";
import type { AppLocale } from "@/i18n/routing";
import { buildPageMetadata, collectionPageJsonLd } from "@/lib/seo";
import { getTranslations, setRequestLocale } from "next-intl/server";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Experiences" });

  return buildPageMetadata({
    locale: locale as AppLocale,
    pathname: "/experiences",
    title: t("metadata.title"),
    description: t("metadata.description"),
  });
}

export default async function ExperiencesRoute({ params }: Props) {
  const { locale } = await params;
  const appLocale = locale as AppLocale;
  setRequestLocale(appLocale);

  const t = await getTranslations({ locale: appLocale, namespace: "Experiences" });

  return (
    <>
      <JsonLd
        data={collectionPageJsonLd(appLocale, {
          pathname: "/experiences",
          name: t("title"),
          description: t("metadata.description"),
          items: tourExperienceIds.map((slug) => ({
            name: t(`items.${slug}.title`),
            path: `/experiences/${slug}`,
          })),
        })}
      />
      <ExperiencesOverviewPage />
    </>
  );
}
