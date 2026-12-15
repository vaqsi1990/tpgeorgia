import AboutPage from "@/components/AboutPage";
import JsonLd from "@/components/seo/JsonLd";
import type { AppLocale } from "@/i18n/routing";
import { aboutPageJsonLd, buildPageMetadata } from "@/lib/seo";
import { getTranslations, setRequestLocale } from "next-intl/server";

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "About" });

  return buildPageMetadata({
    locale: locale as AppLocale,
    pathname: "/about",
    title: t("metadata.title"),
    description: t("metadata.description"),
  });
}

export default async function About({ params }: Props) {
  const { locale } = await params;
  const appLocale = locale as AppLocale;
  setRequestLocale(appLocale);

  const t = await getTranslations({ locale: appLocale, namespace: "About" });

  return (
    <>
      <JsonLd
        data={aboutPageJsonLd(appLocale, {
          name: t("intro.sectionTitle"),
          description: t("metadata.description"),
        })}
      />
      <AboutPage locale={appLocale} />
    </>
  );
}
