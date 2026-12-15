import ExperienceDetailPage from "@/components/ExperienceDetailPage";
import {
  isTourExperience,
  tourExperienceIds,
} from "@/data/tour-experiences";
import type { AppLocale } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/seo";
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
  });
}

export default async function ExperienceCategoryRoute({ params }: Props) {
  const { locale, experience } = await params;
  setRequestLocale(locale);

  if (!isTourExperience(experience)) {
    notFound();
  }

  return <ExperienceDetailPage experience={experience} />;
}
