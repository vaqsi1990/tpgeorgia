import ExperiencesOverviewPage from "@/components/ExperiencesOverviewPage";
import type { AppLocale } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/seo";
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
    title: t("title"),
    description: t("description"),
  });
}

export default async function ExperiencesRoute({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <ExperiencesOverviewPage />;
}
