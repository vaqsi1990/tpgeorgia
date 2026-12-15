import WinterPage from "@/components/WinterPage";
import JsonLd from "@/components/seo/JsonLd";
import { winterTour } from "@/data/winter-tour";
import type { AppLocale } from "@/i18n/routing";
import { buildPageMetadata, winterTourJsonLd } from "@/lib/seo";
import { setRequestLocale } from "next-intl/server";

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const copy = winterTour[locale as AppLocale] ?? winterTour.ka;

  return buildPageMetadata({
    locale: locale as AppLocale,
    pathname: "/winter",
    title: copy.title,
    description: copy.intro.join(" "),
    ogImage: "/winter2.png",
  });
}

export default async function Winter({ params }: Props) {
  const { locale } = await params;
  const appLocale = locale as AppLocale;
  setRequestLocale(appLocale);

  const copy = winterTour[appLocale] ?? winterTour.ka;

  return (
    <>
      <JsonLd data={winterTourJsonLd(appLocale, copy)} />
      <WinterPage />
    </>
  );
}
