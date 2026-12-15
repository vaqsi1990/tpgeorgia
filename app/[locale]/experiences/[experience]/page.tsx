import ExperienceDetailPage from "@/components/ExperienceDetailPage";
import JsonLd from "@/components/seo/JsonLd";
import {
  experienceFallbackImages,
  filterToursByExperience,
  isTourExperience,
  tourExperienceIds,
} from "@/data/tour-experiences";
import type { AppLocale } from "@/i18n/routing";
import { listTours } from "@/lib/catalog-db";
import { buildPageMetadata, collectionPageJsonLd } from "@/lib/seo";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ locale: string; experience: string }>;
};

export function generateStaticParams() {
  return tourExperienceIds.map((experience) => ({ experience }));
}

export async function generateMetadata({ params }: Props) {
  const { locale, experience } = await params;
  if (!isTourExperience(experience)) {
    return {};
  }

  const t = await getTranslations({ locale, namespace: "Experiences" });

  return buildPageMetadata({
    locale: locale as AppLocale,
    pathname: `/experiences/${experience}`,
    title: t(`items.${experience}.title`),
    description: t(`items.${experience}.description`),
    ogImage: experienceFallbackImages[experience],
  });
}

export default async function ExperienceCategoryRoute({ params }: Props) {
  const { locale, experience } = await params;
  const appLocale = locale as AppLocale;
  setRequestLocale(appLocale);

  if (!isTourExperience(experience)) {
    notFound();
  }

  const [t, tours] = await Promise.all([
    getTranslations({ locale: appLocale, namespace: "Experiences" }),
    listTours(),
  ]);
  const matchingTours = filterToursByExperience(tours, experience);

  return (
    <>
      <JsonLd
        data={collectionPageJsonLd(appLocale, {
          pathname: `/experiences/${experience}`,
          name: t(`items.${experience}.title`),
          description: t(`items.${experience}.description`),
          items: matchingTours.map((tour) => ({
            name: (tour.content[appLocale] ?? tour.content.ka).title,
            path: `/tours/${tour.id}`,
          })),
        })}
      />
      <ExperienceDetailPage experience={experience} />
    </>
  );
}
