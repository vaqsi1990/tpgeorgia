import GalleryPage from "@/components/GalleryPage";
import JsonLd from "@/components/seo/JsonLd";
import type { AppLocale } from "@/i18n/routing";
import { buildPageMetadata, collectionPageJsonLd } from "@/lib/seo";
import { getTranslations, setRequestLocale } from "next-intl/server";

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Gallery" });

  return buildPageMetadata({
    locale: locale as AppLocale,
    pathname: "/gallery",
    title: t("metadata.title"),
    description: t("metadata.description"),
  });
}

export default async function Gallery({ params }: Props) {
  const { locale } = await params;
  const appLocale = locale as AppLocale;
  setRequestLocale(appLocale);

  const t = await getTranslations({ locale: appLocale, namespace: "Gallery" });

  return (
    <>
      <JsonLd
        data={collectionPageJsonLd(appLocale, {
          pathname: "/gallery",
          name: t("hero.title"),
          description: t("metadata.description"),
          schemaType: "ImageGallery",
        })}
      />
      <GalleryPage locale={appLocale} />
    </>
  );
}
