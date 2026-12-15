import TransfersPage from "@/components/TransfersPage";
import JsonLd from "@/components/seo/JsonLd";
import { transferRoutes, transferVehicles } from "@/data/transfers";
import type { AppLocale } from "@/i18n/routing";
import { buildPageMetadata, transfersServiceJsonLd } from "@/lib/seo";
import { getTranslations, setRequestLocale } from "next-intl/server";

export const revalidate = 3600;

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Transfers" });

  return buildPageMetadata({
    locale: locale as AppLocale,
    pathname: "/transfers",
    title: t("metadata.title"),
    description: t("metadata.description"),
  });
}

export default async function TransfersRoute({ params }: Props) {
  const { locale } = await params;
  const appLocale = locale as AppLocale;
  setRequestLocale(appLocale);

  const t = await getTranslations({ locale: appLocale, namespace: "Transfers" });

  return (
    <>
      <JsonLd
        data={transfersServiceJsonLd(appLocale, {
          name: t("title"),
          description: t("metadata.description"),
          routes: transferRoutes.map((route) => ({
            name: t(`routes.${route.routeKey}`),
            minPriceGel: Math.min(...transferVehicles.map((v) => route.prices[v])),
          })),
        })}
      />
      <TransfersPage locale={appLocale} />
    </>
  );
}
