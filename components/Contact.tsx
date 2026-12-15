import ContactForm, { type ContactCatalogOption } from "@/components/ContactForm";
import ParallaxSection from "@/components/ParallaxSection";
import SectionHeader from "@/components/SectionHeader";
import { transferRoutes } from "@/data/transfers";
import type { AppLocale } from "@/i18n/routing";
import type { StoredExcursionRecord, StoredTourRecord } from "@/lib/admin-types";
import { business } from "@/lib/site";
import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";

function mapCatalogOptions(
  records: { id: string; content: Record<AppLocale, { title: string }> }[],
  locale: AppLocale,
): ContactCatalogOption[] {
  return records
    .map((record) => ({
      id: record.id,
      title:
        record.content[locale]?.title?.trim() ||
        record.content.ka?.title?.trim() ||
        record.id,
    }))
    .sort((a, b) => a.title.localeCompare(b.title, locale));
}

type ContactProps = {
  tours: StoredTourRecord[];
  excursions: StoredExcursionRecord[];
};

export default async function Contact({ tours, excursions }: ContactProps) {
  const locale = (await getLocale()) as AppLocale;
  const [t, tTransfers, tFooter] = await Promise.all([
    getTranslations("Contact"),
    getTranslations("Transfers"),
    getTranslations("Footer"),
  ]);

  const transferOptions: ContactCatalogOption[] = transferRoutes
    .map((route) => ({
      id: route.id,
      title: tTransfers(`routes.${route.routeKey}`),
    }))
    .sort((a, b) => a.title.localeCompare(b.title, locale));

  return (
    <ParallaxSection
      id="contact"
      tone="mint"
      className="bg-white px-4 pb-14 pt-4 text-black sm:px-6 sm:pt-5 sm:pb-16 lg:px-10"
    >
      <div className="mx-auto w-full max-w-7xl">
        <SectionHeader
          title={t("title")}
          description={t("description")}
          className="mb-4 sm:mb-6"
        />

        <div className="grid gap-10 lg:grid-cols-[minmax(240px,300px)_1fr] lg:items-start lg:gap-12">
          <aside className="space-y-6 rounded-2xl border border-black/10 bg-brand/[0.03] p-5 sm:p-6">
            <h3 className="text-lg font-semibold text-black">{t("methodsTitle")}</h3>
            <ul className="space-y-4 text-[15px] text-black/80">
              <li>
                <span className="font-medium text-black">{tFooter("location")}</span>
              </li>
              <li>
                <span className="block text-[16px] font-medium uppercase tracking-wide text-black">
                  {t("phoneLabel")}
                </span>
                <a
                  href={`tel:${business.phone}`}
                  className="font-medium text-brand hover:underline"
                >
                  {business.phoneDisplay}
                </a>
              </li>
              <li>
                <span className="block text-[16px] font-medium uppercase tracking-wide text-black">
                  {t("emailLabel")}
                </span>
                <a
                  href={`mailto:${business.email}`}
                  className="font-medium text-brand hover:underline"
                >
                  {business.email}
                </a>
              </li>
              <li>
                <a
                  href={business.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-brand hover:underline"
                >
                  {t("whatsappCta")}
                </a>
              </li>
              <li>
                <a
                  href={business.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-brand hover:underline"
                >
                  {t("facebookCta")}
                </a>
              </li>
            </ul>
          </aside>

          <div className="rounded-2xl border border-black/10 bg-brand/[0.02] p-5 sm:p-6 lg:p-8">
            <Suspense fallback={<div className="h-[420px]" aria-hidden />}>
              <ContactForm
                tours={mapCatalogOptions(tours, locale)}
                excursions={mapCatalogOptions(excursions, locale)}
                transfers={transferOptions}
              />
            </Suspense>
          </div>
        </div>
      </div>
    </ParallaxSection>
  );
}
