import ContactForm, { type ContactCatalogOption } from "@/components/ContactForm";
import ParallaxSection from "@/components/ParallaxSection";
import SectionHeader from "@/components/SectionHeader";
import TransferCalculator from "@/components/TransferCalculator";
import TransfersList from "@/components/TransfersList";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import { transferRoutes } from "@/data/transfers";
import type { AppLocale } from "@/i18n/routing";
import { listExcursions, listTours } from "@/lib/catalog-db";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

const featureKeys = ["fixedPrice", "onTime", "comfort", "support"] as const;

export default async function TransfersPage({ locale }: { locale: AppLocale }) {
  const [t, tBreadcrumbs, tours, excursions] = await Promise.all([
    getTranslations("Transfers"),
    getTranslations("Breadcrumbs"),
    listTours(),
    listExcursions(),
  ]);

  const tourOptions: ContactCatalogOption[] = tours.map((tour) => ({
    id: tour.id,
    title: tour.content[locale]?.title?.trim() || tour.content.ka?.title?.trim() || tour.id,
  }));
  const excursionOptions: ContactCatalogOption[] = excursions.map((excursion) => ({
    id: excursion.id,
    title:
      excursion.content[locale]?.title?.trim() ||
      excursion.content.ka?.title?.trim() ||
      excursion.id,
  }));
  const transferOptions: ContactCatalogOption[] = transferRoutes.map((route) => ({
    id: route.id,
    title: t(`routes.${route.routeKey}`),
  }));

  return (
    <ParallaxSection
      as="main"
      tone="mint"
      disableContentParallax
      className="bg-white px-4 pb-20 pt-28 text-black sm:px-6 sm:pb-24 sm:pt-32 lg:px-10 lg:pb-28 lg:pt-36"
    >
      <div className="mx-auto w-full max-w-7xl">
        <Breadcrumbs
          locale={locale}
          items={[
            { name: tBreadcrumbs("home"), path: "" },
            { name: t("title"), path: "/transfers" },
          ]}
          className="mb-4 flex justify-center sm:justify-start"
        />

        <SectionHeader
          as="h1"
          trigger="load"
          title={t("title")}
          description={t("description")}
        />

        <ul className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {featureKeys.map((key) => (
            <li
              key={key}
              className="rounded-2xl border border-black/10 bg-brand/[0.03] px-4 py-3 text-center text-[14px] font-semibold text-[#0f4f4f] sm:text-[15px]"
            >
              {t(`features.${key}`)}
            </li>
          ))}
        </ul>

        <TransferCalculator />

        <TransfersList />

        <section
          id="transfer-booking"
          className="mt-12 rounded-[1.75rem] border border-black/10 bg-brand/[0.02] p-5 shadow-[0_8px_40px_rgba(15,79,79,0.06)] sm:p-8"
        >
          <div className="mb-6">
            <h2 className="font-afacad text-2xl font-semibold tracking-tight text-black sm:text-3xl">
              {t("bookingTitle")}
            </h2>
            <p className="mt-1.5 text-[15px] leading-relaxed text-black/75 md:text-[17px]">
              {t("bookingSubtitle")}
            </p>
          </div>
          <Suspense fallback={<div className="h-[420px]" aria-hidden />}>
            <ContactForm
              tours={tourOptions}
              excursions={excursionOptions}
              transfers={transferOptions}
              initialInquiryType="transfer"
              initialItemId={transferRoutes[0]?.id}
            />
          </Suspense>
        </section>
      </div>
    </ParallaxSection>
  );
}
